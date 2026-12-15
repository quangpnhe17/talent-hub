import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Typography,
} from 'antd';
import { EyeOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import CompetencyFields, { COMPETENCY_FIELD_DEFAULTS } from '@/shared/components/CompetencyFields';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { DevelopmentPlanDto, DevelopmentPlanStatus, EligibleIdpResultDto, PagedResult } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

const PLAN_STATUS_META: Record<DevelopmentPlanStatus, { label: string; color: string }> = {
  Draft: { label: 'Nháp (Chờ NV xác nhận)', color: 'orange' },
  Active: { label: 'Đang thực hiện', color: 'blue' },
  NeedsAttention: { label: 'Cần chú ý (Có mục tiêu hủy)', color: 'red' },
  Completed: { label: 'Hoàn thành', color: 'green' },
  Cancelled: { label: 'Đã hủy', color: 'default' },
};

export default function PlansPage({ embedded = false }: { embedded?: boolean }) {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const qc = useQueryClient();
  const defaults = useMemo(() => ({ status: '', page: '1' }), []);
  const [listState, setListState] = useListQueryState('/plans', defaults, { syncUrl: !embedded });
  const statusFilter = (listState.status || undefined) as DevelopmentPlanStatus | undefined;
  const page = Math.max(1, Number(listState.page) || 1);
  const [createOpen, setCreateOpen] = useState(false);
  const [form] = Form.useForm();

  const [searchText, setSearchText] = useState('');
  const [cycleFilter, setCycleFilter] = useState<string | undefined>();
  const [boxFilter, setBoxFilter] = useState<string | undefined>();
  const hasClientFilter = Boolean(searchText.trim() || cycleFilter || boxFilter);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['plans', { statusFilter, page, hasClientFilter }],
    queryFn: () => {
      const qs = new URLSearchParams({
        page: hasClientFilter ? '1' : String(page),
        pageSize: hasClientFilter ? '100' : '20',
      });
      if (statusFilter) qs.set('status', statusFilter);
      return apiRequest<PagedResult<DevelopmentPlanDto>>(`/development-plans?${qs.toString()}`);
    },
  });

  const cycleOptions = useMemo(() => {
    const names = Array.from(new Set((data?.items ?? []).map((p) => p.cycleName).filter(Boolean) as string[])).sort();
    return [
      ...names.map((n) => ({ value: n, label: n })),
      { value: '__NONE__', label: 'Chưa gắn kỳ' },
    ];
  }, [data?.items]);

  const filteredPlans = useMemo(() => {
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
      if (cycleFilter === '__NONE__' && p.cycleName) return false;
      if (cycleFilter && cycleFilter !== '__NONE__' && p.cycleName !== cycleFilter) return false;
      if (boxFilter === '__NONE__' && p.finalBox != null) return false;
      if (boxFilter && boxFilter !== '__NONE__' && String(p.finalBox) !== boxFilter) return false;
      return true;
    });
  }, [data?.items, searchText, cycleFilter, boxFilter]);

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

  return (
    <div className={embedded ? undefined : 'th-list-page'}>
      {!embedded && (
        <WorkspacePageHeader
          title="Kế hoạch phát triển cá nhân (IDP)"
          subtitle="Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box."
          actions={createButton}
        />
      )}

      <div className="th-filter-bar" style={{ justifyContent: 'space-between' }}>
        <Space wrap>
          <Input.Search
            allowClear
            placeholder="Tìm tiêu đề IDP, nhân sự, Mentor..."
            style={{ width: 260 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Select
            placeholder="Trạng thái IDP"
            allowClear
            style={{ width: 190 }}
            value={statusFilter}
            onChange={(v) => setListState({ status: v ?? '', page: '1' })}
            options={Object.entries(PLAN_STATUS_META).map(([k, v]) => ({ value: k, label: v.label }))}
          />
          <Select
            placeholder="Kỳ đánh giá"
            allowClear
            style={{ width: 170 }}
            value={cycleFilter}
            onChange={(v) => setCycleFilter(v)}
            options={cycleOptions}
          />
          <Select
            placeholder="Ô 9-Box"
            allowClear
            style={{ width: 135 }}
            value={boxFilter}
            onChange={(v) => setBoxFilter(v)}
            options={[
              ...Array.from({ length: 9 }, (_, i) => ({ value: String(i + 1), label: `Ô ${i + 1}` })),
              { value: '__NONE__', label: 'Chưa có ô' },
            ]}
          />
        </Space>
        {embedded && createButton}
      </div>

      <section className={`th-panel ${embedded ? 'th-embedded-table' : 'th-table-surface'}`}>
        <WorkspaceTable<DevelopmentPlanDto>
          rowKey="id"
          size="small"
          loading={isLoading}
          error={error}
          retry={() => refetch()}
          dataSource={filteredPlans}
          scroll={{ x: 920 }}
          pagination={
            hasClientFilter
              ? { pageSize: 20, showTotal: (t) => `Tổng ${t} kế hoạch` }
              : { current: page, pageSize: 20, total: data?.total ?? 0, onChange: (p) => setListState({ page: String(p) }) }
          }
          columns={[
            {
              title: 'Tiêu đề IDP',
              dataIndex: 'title',
              render: (t, r) => <Link to={`/plans/${r.id}`} style={{ color: '#0648d0', fontWeight: 600 }}>{t}</Link>,
            },
            { title: 'Kỳ đánh giá', dataIndex: 'cycleName', render: (c) => c || '—' },
            { title: 'Nhân sự', render: (_, r) => `${r.employeeCode} — ${r.employeeName}` },
            { title: 'Mentor', dataIndex: 'mentorName' },
            {
              title: 'Ô 9-Box',
              dataIndex: 'finalBox',
              width: 95,
              align: 'center',
              render: (b) => (b ? <WorkspaceStatusPill tone={b >= 8 ? 'green' : b <= 2 || b === 4 ? 'red' : 'amber'}>Ô {b}</WorkspaceStatusPill> : '—'),
            },
            { title: 'Hạn hoàn thành', dataIndex: 'dueOn', width: 125, render: formatDate },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              width: 205,
              render: (s: DevelopmentPlanStatus) => (
                <WorkspaceStatusPill tone={mapAntColorToTone(PLAN_STATUS_META[s]?.color)}>
                  {PLAN_STATUS_META[s]?.label || s}
                </WorkspaceStatusPill>
              ),
            },
            {
              title: 'Thao tác',
              width: 95,
              render: (_, r) => <WorkspaceActionIcon title="Chi tiết" icon={<EyeOutlined />} to={`/plans/${r.id}`} />,
            },
          ]}
        />
      </section>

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
                label: `${r.employeeCode} — ${r.employeeName} (${r.cycleName}${r.finalBox ? ` · Ô ${r.finalBox}` : ' · Thiếu DL'})`,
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
    </div>
  );
}
