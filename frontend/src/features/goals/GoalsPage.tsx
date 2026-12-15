import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useMemo, useState } from 'react';
import {
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Progress,
  Select,
  Space,
  Switch,
} from 'antd';
import { EyeOutlined, PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import CompetencyFields, { COMPETENCY_FIELD_DEFAULTS } from '@/shared/components/CompetencyFields';
import CompetencyCell from '@/shared/components/CompetencyCell';
import { COMPETENCY_TYPE_META, defaultCompetencyType } from '@/shared/utils/competency';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { GoalDto, GoalStatus, MentorAssignmentDto, PagedResult } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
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

  const defaults = useMemo(() => ({ status: '', overdue: 'false', page: '1' }), []);
  const [listState, setListState] = useListQueryState('/goals', defaults);
  const statusFilter = (listState.status || undefined) as GoalStatus | undefined;
  const overdueOnly = listState.overdue === 'true';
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

  const filteredGoals = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return (data?.items ?? []).filter((g) => {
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
  }, [data?.items, searchText, compTypeFilter, targetLevelFilter]);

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

  return (
    <div className="th-list-page">
      <WorkspacePageHeader
        title="Mục tiêu phát triển"
        subtitle="Thiết lập, cập nhật tiến độ và nghiệm thu các mục tiêu phát triển cá nhân."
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

      <div className="th-filter-bar">
        <Input.Search
          allowClear
          placeholder="Tìm năng lực, hoạt động, nhân sự..."
          style={{ width: 260 }}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <Select
          placeholder="Trạng thái"
          allowClear
          style={{ width: 170 }}
          value={statusFilter}
          onChange={(v) => setListState({ status: v ?? '', page: '1' })}
          options={Object.entries(STATUS_META).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        <Select
          placeholder="Loại năng lực"
          allowClear
          style={{ width: 180 }}
          value={compTypeFilter}
          onChange={(v) => setCompTypeFilter(v)}
          options={Object.entries(COMPETENCY_TYPE_META).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        <Select
          placeholder="Mức mục tiêu"
          allowClear
          style={{ width: 155 }}
          value={targetLevelFilter}
          onChange={(v) => setTargetLevelFilter(v)}
          options={[
            { value: 'Developing', label: 'Đang phát triển' },
            { value: 'Proficient', label: 'Thành thạo' },
            { value: 'Advanced', label: 'Nâng cao' },
            { value: 'Expert', label: 'Chuyên gia' },
          ]}
        />
        <Space>
          <Switch checked={overdueOnly} onChange={(c) => setListState({ overdue: c ? 'true' : 'false', page: '1' })} />
          <span style={{ fontWeight: 500 }}>Chỉ quá hạn</span>
        </Space>
      </div>

      <section className="th-panel th-table-surface">
        <WorkspaceTable<GoalDto>
          rowKey="id"
          size="small"
          loading={isLoading}
          error={error}
          retry={() => refetch()}
          dataSource={filteredGoals}
          scroll={{ x: 900 }}
          pagination={
            hasClientFilter
              ? { pageSize: 20, showTotal: (t) => `Tổng ${t} mục tiêu` }
              : { current: page, pageSize: 20, total: data?.total ?? 0, onChange: (p) => setListState({ page: String(p) }) }
          }
          columns={[
            {
              title: "Năng lực cần phát triển",
              width: 340,
              render: (_, r) => (
                <Link to={`/goals/${r.id}`} style={{ color: "inherit" }}>
                  <CompetencyCell type={r.competencyType} name={r.competency} current={r.currentLevel} target={r.targetLevel} activity={r.title} />
                </Link>
              ),
            },
            { title: 'Nhân sự', render: (_, r) => `${r.employeeCode} — ${r.employeeName}` },
            { title: 'Người tạo', dataIndex: 'createdByName' },
            { title: 'Hạn hoàn thành', dataIndex: 'dueOn', width: 125, render: formatDate },
            {
              title: 'Tiến độ',
              dataIndex: 'progress',
              width: 150,
              render: (p: number) => <Progress percent={p} size="small" strokeColor="#0754f7" />,
            },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              width: 185,
              render: (s: GoalStatus, r) => (
                <Space size={6}>
                  <WorkspaceStatusPill tone={mapAntColorToTone(STATUS_META[s]?.color)}>{STATUS_META[s]?.label || s}</WorkspaceStatusPill>
                  {r.isOverdue && <WorkspaceStatusPill tone="red">Quá hạn</WorkspaceStatusPill>}
                </Space>
              ),
            },
            {
              title: 'Thao tác',
              width: 95,
              render: (_, r) => <WorkspaceActionIcon title="Chi tiết" icon={<EyeOutlined />} to={`/goals/${r.id}`} />,
            },
          ]}
        />
      </section>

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
    </div>
  );
}
