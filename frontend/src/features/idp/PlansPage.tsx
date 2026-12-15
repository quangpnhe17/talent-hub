import { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, ListLayout, PageHeader, PageTabs, ProgressCell, SearchField, SelectFilter, StatusBadge, sortText, sortDate } from '@/shared/list';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Typography,
} from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CompetencyFields, { COMPETENCY_FIELD_DEFAULTS } from '@/shared/components/CompetencyFields';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { DevelopmentPlanDto, EligibleIdpResultDto, PagedResult } from '@/shared/types/api';
import { getPlanStatusMeta, PLAN_STATUS_META } from '@/shared/utils/labels';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import { useAuth } from '@/app/AuthContext';
import { inPeriod, periodOf } from '@/shared/utils/period';

export default function PlansPage({ embedded = false }: { embedded?: boolean }) {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const qc = useQueryClient();
  const { user } = useAuth();
  const caps = user?.capabilities;
  const managesOthers = Boolean(caps?.isCurrentMentor || caps?.isHrbp || caps?.isHead);
  const defaults = useMemo(() => ({ status: '', year: '', quarter: '0', tab: '' }), []);
  const [listState, setListState] = useListQueryState('/plans', defaults, { syncUrl: !embedded });
  const statusFilter = listState.status || undefined;
  const tab: 'mine' | 'team' = listState.tab === 'mine' || listState.tab === 'team' ? listState.tab : managesOthers ? 'team' : 'mine';
  const [createOpen, setCreateOpen] = useState(false);
  const [form] = Form.useForm();

  const [searchText, setSearchText] = useState('');
  const currentYear = dayjs().year();
  const year = Number(listState.year) || currentYear;
  const quarter = Number(listState.quarter) || 0;
  const [boxFilter, setBoxFilter] = useState('');

  // Bộ lọc kỳ/tab/tìm kiếm áp dụng phía client trên toàn bộ kế hoạch (tối đa 100 bản ghi).
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['plans', { statusFilter }],
    queryFn: () => {
      const qs = new URLSearchParams({ page: '1', pageSize: '100' });
      if (statusFilter) qs.set('status', statusFilter);
      return apiRequest<PagedResult<DevelopmentPlanDto>>(`/development-plans?${qs.toString()}`);
    },
  });

  const periodPlans = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return (data?.items ?? []).filter((p) => {
      if (q) {
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.employeeName.toLowerCase().includes(q) ||
          p.employeeCode.toLowerCase().includes(q) ||
          p.mentorName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (!inPeriod(periodOf(p.cycleName, p.dueOn), year, quarter)) return false;
      if (boxFilter === '__NONE__' && p.finalBox != null) return false;
      if (boxFilter && boxFilter !== '__NONE__' && String(p.finalBox) !== boxFilter) return false;
      return true;
    });
  }, [data?.items, searchText, year, quarter, boxFilter]);

  const isMine = (p: DevelopmentPlanDto) => p.employeeId === user?.employeeId;
  const mineCount = periodPlans.filter(isMine).length;
  const teamCount = periodPlans.length - mineCount;
  const showTabs = !embedded && managesOthers;
  const filteredPlans = useMemo(
    () => (embedded ? periodPlans : periodPlans.filter((p) => isMine(p) === (tab === 'mine'))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [periodPlans, embedded, tab, user?.employeeId],
  );
  const showPerson = embedded || tab === 'team';

  const { data: eligibleResults } = useQuery({
    queryKey: ['idp-eligible-results'],
    queryFn: () => apiRequest<EligibleIdpResultDto[]>('/development-plans/eligible-results'),
  });

  const createMutation = useMutation({
    mutationFn: (vals: {
      resultId: string;
      title: string;
      dueOn: dayjs.Dayjs;
      items: { title: string; successCriteria: string; dueOn: dayjs.Dayjs; competencyType: string; competency: string; currentLevel: string; targetLevel: string }[];
    }) =>
      apiRequest<DevelopmentPlanDto>(`/results/${vals.resultId}/development-plan`, {
        method: 'POST',
        body: {
          title: vals.title,
          dueOn: vals.dueOn.format('YYYY-MM-DD'),
          items: vals.items.map((it) => ({
            competencyType: it.competencyType,
            competency: it.competency,
            currentLevel: it.currentLevel,
            targetLevel: it.targetLevel,
            title: it.title,
            successCriteria: it.successCriteria,
            dueOn: it.dueOn.format('YYYY-MM-DD'),
          })),
        },
      }),
    onSuccess: () => {
      message.success('Đã tạo kế hoạch phát triển (IDP) ở trạng thái Nháp.');
      setCreateOpen(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['plans'] });
      qc.invalidateQueries({ queryKey: ['idp-eligible-results'] });
    },
    onError: (err) => handleApiFormError(err, form),
  });

  const createButton = (eligibleResults?.length ?? 0) > 0 && (
    <Button
      type="primary"
      icon={<PlusOutlined />}
      onClick={() => {
        form.setFieldsValue({
          dueOn: dayjs().add(90, 'day'),
          items: [{ ...COMPETENCY_FIELD_DEFAULTS, title: '', successCriteria: '', dueOn: dayjs().add(60, 'day') }],
        });
        setCreateOpen(true);
      }}
    >
      Tạo IDP từ kết quả đã công bố
    </Button>
  );

  const filterDirty = Boolean(searchText || statusFilter || quarter || listState.year || boxFilter);
  const resetFilters = () => {
    setSearchText('');
    setBoxFilter('');
    setListState({ status: '', year: '', quarter: '0' });
  };

  const avgProgress = (p: DevelopmentPlanDto) => {
    const vals = p.items.map((i) => i.linkedGoalProgress ?? 0);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  };

  const pureMentorTeamView = showPerson && Boolean(caps?.isCurrentMentor && !caps.isHrbp && !caps.isHead);
  const columns: ColumnsType<DevelopmentPlanDto> = [
    ...(showPerson
      ? [{ title: 'Nhân sự', sorter: sortText((r: DevelopmentPlanDto) => r.employeeName), dataIndex: 'employeeName', width: 200, render: (_: unknown, r: DevelopmentPlanDto) => <EmployeeCell name={r.employeeName} to={`/plans/${r.id}`} /> }]
      : []),
    { title: 'Kế hoạch phát triển', sorter: sortText((r) => r.title), dataIndex: 'title', width: 240 },
    ...(pureMentorTeamView ? [] : [{ title: 'Mentor', sorter: sortText((r: DevelopmentPlanDto) => r.mentorName), dataIndex: 'mentorName', width: 160 }]),
    { title: 'Tiến độ', key: 'progress', width: 160, sorter: (a, b) => avgProgress(a) - avgProgress(b), render: (_: unknown, r: DevelopmentPlanDto) => <ProgressCell percent={avgProgress(r)} /> },
    { title: 'Hạn hoàn thành', sorter: sortDate((r) => r.dueOn), dataIndex: 'dueOn', width: 140, align: 'center', render: (v: string) => <DateCell value={v} /> },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 190,
      align: 'center',
      render: (st: string) => <StatusBadge tone={mapAntColorToTone(getPlanStatusMeta(st).color)}>{getPlanStatusMeta(st).label}</StatusBadge>,
    },
    { title: 'Thao tác', key: 'actions', width: 130, render: (_: unknown, r: DevelopmentPlanDto) => <ActionCell name={r.title} primary={{ key: 'view', label: 'Xem chi tiết', to: `/plans/${r.id}` }} /> },
  ];

  const emptyMessage = showPerson ? 'Chưa có kế hoạch phát triển nào của nhân sự bạn phụ trách.' : 'Bạn chưa có kế hoạch phát triển cá nhân nào.';
  const emptyHint = showPerson ? undefined : 'Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố.';

  const list = (
    <>
      {showTabs && (
        <PageTabs
          activeKey={tab}
          onChange={(k) => setListState({ tab: k })}
          items={[
            { key: 'team', label: 'Kế hoạch của nhân sự', count: teamCount },
            { key: 'mine', label: 'Kế hoạch của tôi', count: mineCount },
          ]}
        />
      )}

      <FilterBar
        onReset={resetFilters}
        dirty={filterDirty}
        advanced={
          <SelectFilter
            label="Ô 9-Box"
            value={boxFilter}
            onChange={setBoxFilter}
            options={[
              ...Array.from({ length: 9 }, (_, i) => ({ value: String(i + 1), label: `Ô ${i + 1}` })),
              { value: '__NONE__', label: 'Chưa có ô' },
            ]}
          />
        }
      >
        <SearchField value={searchText} onChange={setSearchText} placeholder="Tìm theo kế hoạch, nhân sự, Mentor..." />
        <SelectFilter
          label="Năm"
          width={120}
          allLabel={String(currentYear)}
          value={listState.year}
          onChange={(v) => setListState({ year: v })}
          options={[currentYear + 1, currentYear - 1].map((y) => ({ value: String(y), label: String(y) }))}
        />
        <SelectFilter
          label="Kỳ đánh giá"
          width={140}
          value={quarter ? String(quarter) : ''}
          onChange={(v) => setListState({ quarter: v || '0' })}
          options={[1, 2, 3, 4].map((q) => ({ value: String(q), label: `Q${q}` }))}
        />
        <SelectFilter
          label="Trạng thái"
          width={210}
          value={statusFilter}
          onChange={(v) => setListState({ status: v })}
          options={Object.entries(PLAN_STATUS_META).map(([k, v]) => ({ value: k, label: v.label }))}
        />
      </FilterBar>

      <DataTable<DevelopmentPlanDto>
        rowKey="id"
        unit="kế hoạch"
        loading={isLoading}
        error={error}
        retry={() => refetch()}
        dataSource={filteredPlans}
        columns={columns}
        emptyMessage={emptyMessage}
        emptyHint={emptyHint}
      />
    </>
  );

  return (
    <>
      {embedded ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>{createButton}</div>
          {list}
        </>
      ) : (
        <ListLayout>
          <PageHeader
            breadcrumbs={[{ label: 'Phát triển năng lực' }, { label: 'Kế hoạch phát triển cá nhân (IDP)' }]}
            title="Kế hoạch phát triển cá nhân (IDP)"
            subtitle="Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box."
            actions={createButton || undefined}
          />
          {list}
        </ListLayout>
      )}

      <Modal
        title="Tạo kế hoạch phát triển (IDP)"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending}
        okText="Tạo kế hoạch"
        cancelText="Hủy"
        width={680}
      >
        <Form form={form} layout="vertical" onFinish={(v) => createMutation.mutate(v)}>
          <Form.Item name="resultId" label="Kết quả đánh giá của Mentee" rules={[{ required: true }]}>
            <Select
              options={(eligibleResults ?? []).map((r) => ({
                value: r.resultId,
                label: `${r.employeeName} (${r.cycleName}${r.finalBox ? ` · Ô ${r.finalBox}` : ' · Thiếu DL'})`,
              }))}
            />
          </Form.Item>
          <Form.Item name="title" label="Tiêu đề kế hoạch IDP" rules={[{ required: true }]}>
            <Input maxLength={200} />
          </Form.Item>
          <Form.Item name="dueOn" label="Hạn hoàn thành tổng thể" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Typography.Text strong>Các năng lực cần phát triển (mỗi mục sinh một mục tiêu khi nhân sự kích hoạt)</Typography.Text>
          <Form.List name="items">
            {(fields, { add, remove }) => (
              <div style={{ marginTop: 8 }}>
                {fields.map(({ key, name, ...rest }) => (
                  <Card key={key} size="small" style={{ marginBottom: 8 }} extra={fields.length > 1 && <MinusCircleOutlined onClick={() => remove(name)} />}>
                    <CompetencyFields prefix={[name]} />
                    <Form.Item {...rest} name={[name, "title"]} label="Hoạt động thực hành" rules={[{ required: true }]}>
                      <Input placeholder="Cách đạt năng lực, VD: tự dựng pipeline CI cho service thanh toán" />
                    </Form.Item>
                    <Form.Item {...rest} name={[name, 'successCriteria']} label="Tiêu chí hoàn thành" rules={[{ required: true }]}>
                      <Input placeholder="Kết quả đo lường được" />
                    </Form.Item>
                    <Form.Item {...rest} name={[name, 'dueOn']} label="Hạn mục tiêu" rules={[{ required: true }]}>
                      <DatePicker format="DD/MM/YYYY" />
                    </Form.Item>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add({ ...COMPETENCY_FIELD_DEFAULTS, dueOn: dayjs().add(60, 'day') })} block icon={<PlusOutlined />}>
                  Thêm hạng mục
                </Button>
              </div>
            )}
          </Form.List>
        </Form>
      </Modal>
    </>
  );
}
