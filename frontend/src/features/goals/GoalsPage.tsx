import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, ListLayout, PageHeader, PageTabs, ProgressCell, SearchField, SelectFilter, StatusBadge, ToggleFilter, sortText, sortDate, sortNumber } from '@/shared/list';
import { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useMemo, useState } from 'react';
import {
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Space,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CompetencyFields, { COMPETENCY_FIELD_DEFAULTS } from '@/shared/components/CompetencyFields';
import { COMPETENCY_TYPE_META, defaultCompetencyType } from '@/shared/utils/competency';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { GoalDto, GoalStatus, MentorAssignmentDto, PagedResult } from '@/shared/types/api';
import { useAuth } from '@/app/AuthContext';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

const STATUS_META: Record<GoalStatus, { label: string; color: string }> = {
  Draft: { label: 'Nháp', color: 'default' },
  Pending: { label: 'Chờ xác nhận', color: 'orange' },
  InProgress: { label: 'Đang thực hiện', color: 'blue' },
  InReview: { label: 'Chờ nghiệm thu', color: 'purple' },
  Completed: { label: 'Hoàn thành', color: 'green' },
  Cancelled: { label: 'Đã hủy', color: 'red' },
};

export default function GoalsPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const qc = useQueryClient();

  const defaults = useMemo(() => ({ status: '', overdue: 'false', page: '1', tab: 'mine' }), []);
  const [listState, setListState] = useListQueryState('/goals', defaults);
  const statusFilter = (listState.status || undefined) as GoalStatus | undefined;
  const overdueOnly = listState.overdue === 'true';
  const tab = listState.tab === 'assigned' ? 'assigned' : 'mine';
  const page = Math.max(1, Number(listState.page) || 1);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm();

  const [searchText, setSearchText] = useState('');
  const [compTypeFilter, setCompTypeFilter] = useState<string | undefined>();
  const [targetLevelFilter, setTargetLevelFilter] = useState<string | undefined>();
  const hasClientFilter = Boolean(searchText.trim() || compTypeFilter || targetLevelFilter);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['goals', { statusFilter, overdueOnly, page, hasClientFilter }],
    queryFn: () => {
      const qs = new URLSearchParams({
        page: hasClientFilter ? '1' : String(page),
        pageSize: hasClientFilter ? '150' : '20',
      });
      if (statusFilter) qs.set('status', statusFilter);
      if (overdueOnly) qs.set('overdueOnly', 'true');
      return apiRequest<PagedResult<GoalDto>>(`/goals?${qs.toString()}`);
    },
  });

  const allGoals = useMemo(() => data?.items ?? [], [data?.items]);
  const mineCount = allGoals.filter((g) => g.employeeId === user?.employeeId).length;
  const assignedCount = allGoals.length - mineCount;
  const filteredGoals = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allGoals.filter((g) => {
      if ((g.employeeId === user?.employeeId) !== (tab === 'mine')) return false;
      if (q) {
        const hit =
          (g.competency || '').toLowerCase().includes(q) ||
          g.title.toLowerCase().includes(q) ||
          g.employeeName.toLowerCase().includes(q) ||
          g.employeeCode.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (compTypeFilter && g.competencyType !== compTypeFilter) return false;
      if (targetLevelFilter && g.targetLevel !== targetLevelFilter) return false;
      return true;
    });
  }, [allGoals, searchText, compTypeFilter, targetLevelFilter, tab, user?.employeeId]);

  const { data: myMentoring } = useQuery({
    queryKey: ['my-mentoring-active', user?.employeeId],
    queryFn: () =>
      apiRequest<PagedResult<MentorAssignmentDto>>(
        `/mentor-assignments?activeOnly=true&mentorId=${user?.employeeId}&pageSize=50`,
      ),
    enabled: Boolean(user?.employeeId) && createOpen,
  });

  const createMutation = useMutation({
    mutationFn: (vals: {
      employeeId: string;
      competencyType: string;
      competency: string;
      currentLevel: string;
      targetLevel: string;
      title: string;
      description: string;
      successCriteria: string;
      startOn: dayjs.Dayjs;
      dueOn: dayjs.Dayjs;
    }) =>
      apiRequest<GoalDto>('/goals', {
        method: 'POST',
        body: {
          employeeId: vals.employeeId,
          competencyType: vals.competencyType,
          competency: vals.competency,
          currentLevel: vals.currentLevel,
          targetLevel: vals.targetLevel,
          title: vals.title,
          description: vals.description,
          successCriteria: vals.successCriteria,
          startOn: vals.startOn.format('YYYY-MM-DD'),
          dueOn: vals.dueOn.format('YYYY-MM-DD'),
        },
      }),
    onSuccess: () => {
      message.success('Tạo mục tiêu nháp thành công.');
      setCreateOpen(false);
      createForm.resetFields();
      qc.invalidateQueries({ queryKey: ['goals'] });
    },
    onError: (err) => handleApiFormError(err, createForm),
  });

  const targetOptions = [
    ...(user ? [{ value: user.employeeId, label: `${user.code} — ${user.fullName} (Bản thân)` }] : []),
    ...(myMentoring?.items ?? []).map((m) => ({
      value: m.menteeId,
      label: `${m.menteeCode} — ${m.menteeName} (Mentee)`,
    })),
  ];

  const isAssignedTab = tab === 'assigned';
  const filterDirty = Boolean(searchText || compTypeFilter || targetLevelFilter || statusFilter || overdueOnly);
  const resetFilters = () => {
    setSearchText('');
    setCompTypeFilter(undefined);
    setTargetLevelFilter(undefined);
    setListState({ status: '', overdue: 'false', page: '1' });
  };

  return (
    <ListLayout>
      <PageHeader
        breadcrumbs={[{ label: 'Phát triển năng lực' }, { label: 'Mục tiêu phát triển' }]}
        title="Mục tiêu phát triển"
        subtitle="Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân."
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              createForm.setFieldsValue({
                ...COMPETENCY_FIELD_DEFAULTS,
                competencyType: defaultCompetencyType(user?.title),
                employeeId: user?.employeeId,
                startOn: dayjs(),
                dueOn: dayjs().add(60, 'day'),
              });
              setCreateOpen(true);
            }}
          >
            Tạo mục tiêu
          </Button>
        }
      />

      <PageTabs
        activeKey={tab}
        onChange={(k) => setListState({ tab: k, page: '1' })}
        items={[
          { key: 'mine', label: 'Mục tiêu của tôi', count: mineCount },
          { key: 'assigned', label: 'Mục tiêu được giao', count: assignedCount },
        ]}
      />

      <FilterBar onReset={resetFilters} dirty={filterDirty}>
        <SearchField value={searchText} onChange={setSearchText} placeholder="Tìm theo tên mục tiêu, năng lực..." />
        <SelectFilter
          label="Trạng thái"
          value={statusFilter}
          onChange={(v) => setListState({ status: v, page: '1' })}
          options={Object.entries(STATUS_META).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        <SelectFilter
          label="Loại năng lực"
          width={200}
          value={compTypeFilter}
          onChange={(v) => setCompTypeFilter(v || undefined)}
          options={Object.entries(COMPETENCY_TYPE_META).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        <SelectFilter
          label="Mức mục tiêu"
          value={targetLevelFilter}
          onChange={(v) => setTargetLevelFilter(v || undefined)}
          options={[
            { value: 'Developing', label: 'Đang phát triển' },
            { value: 'Proficient', label: 'Thành thạo' },
            { value: 'Advanced', label: 'Nâng cao' },
            { value: 'Expert', label: 'Chuyên gia' },
          ]}
        />
        <ToggleFilter label="Chỉ quá hạn" checked={overdueOnly} onChange={(c) => setListState({ overdue: c ? 'true' : 'false', page: '1' })} />
      </FilterBar>

      <DataTable<GoalDto>
        rowKey="id"
        showIndex
        unit="mục tiêu"
        loading={isLoading}
        error={error}
        retry={() => refetch()}
        dataSource={filteredGoals}
        emptyMessage={isAssignedTab ? 'Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách.' : 'Bạn chưa có mục tiêu phát triển nào.'}
        emptyHint={isAssignedTab ? undefined : 'Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên.'}
        columns={[
          ...(isAssignedTab ? [{ title: 'Nhân sự', sorter: sortText((r: GoalDto) => r.employeeName), dataIndex: 'employeeName', width: 200, render: (_: unknown, r: GoalDto) => <EmployeeCell name={r.employeeName} /> }] : []),
          {
            title: 'Mục tiêu phát triển', sorter: sortText((r) => r.title),
            dataIndex: 'title',
            width: 300,
            render: (_: unknown, r: GoalDto) => (
              <div className="th-goal-title">
                <b>{r.title}</b>
                <small>{r.description}</small>
              </div>
            ),
          },
          {
            title: 'Năng lực',
            dataIndex: 'competency',
            width: 230,
            render: (_: unknown, r: GoalDto) => (
              <>
                {r.competency}
                <span className="th-cell-sub">{COMPETENCY_TYPE_META[r.competencyType]?.label}</span>
              </>
            ),
          },
          { title: 'Hạn hoàn thành', sorter: sortDate((r) => r.dueOn), dataIndex: 'dueOn', width: 140, align: 'center', render: (v: string) => <DateCell value={v} /> },
          { title: 'Tiến độ', sorter: sortNumber((r) => r.progress), dataIndex: 'progress', width: 170, render: (p: number, r: GoalDto) => <ProgressCell percent={p} overdue={r.isOverdue && r.status !== 'Completed'} /> },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 190,
            align: 'center',
            render: (s: GoalStatus, r: GoalDto) => (
              <StatusBadge tone={r.isOverdue && s !== 'Completed' ? 'red' : mapAntColorToTone(STATUS_META[s]?.color)}>
                {r.isOverdue && s !== 'Completed' ? 'Quá hạn' : STATUS_META[s]?.label || s}
              </StatusBadge>
            ),
          },
          { title: 'Thao tác', key: 'actions', width: 120, render: (_: unknown, r: GoalDto) => <ActionCell name={r.title} primary={{ key: 'view', label: 'Xem chi tiết', to: `/goals/${r.id}` }} /> },
        ]}
      />

      <Modal
        title="Tạo mục tiêu phát triển (Nháp)"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={() => createForm.submit()}
        confirmLoading={createMutation.isPending}
        okText="Tạo mục tiêu"
        cancelText="Hủy"
        width={600}
      >
        <Form form={createForm} layout="vertical" onFinish={(v) => createMutation.mutate(v)}>
          <Form.Item name="employeeId" label="Nhân sự sở hữu mục tiêu" rules={[{ required: true }]}>
            <Select options={targetOptions} />
          </Form.Item>
          <CompetencyFields />
          <Form.Item
            name="title"
            label="Hoạt động thực hành"
            extra="Cách để đạt năng lực trên, VD: tự viết bộ test E2E cho module thanh toán."
            rules={[{ required: true, message: "Nhập hoạt động thực hành." }]}
          >
            <Input maxLength={200} />
          </Form.Item>
          <Form.Item name="description" label="Mô tả chi tiết" rules={[{ required: true, message: 'Nhập mô tả.' }]}>
            <Input.TextArea rows={3} maxLength={2000} />
          </Form.Item>
          <Form.Item name="successCriteria" label="Tiêu chí hoàn thành" rules={[{ required: true, message: 'Nhập tiêu chí.' }]}>
            <Input.TextArea rows={2} maxLength={2000} />
          </Form.Item>
          <Space style={{ width: '100%' }} size={12}>
            <Form.Item name="startOn" label="Ngày bắt đầu" rules={[{ required: true }]}>
              <DatePicker format="DD/MM/YYYY" />
            </Form.Item>
            <Form.Item name="dueOn" label="Hạn hoàn thành" rules={[{ required: true }]}>
              <DatePicker format="DD/MM/YYYY" />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </ListLayout>
  );
}
