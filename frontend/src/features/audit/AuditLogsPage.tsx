import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useMemo } from 'react';
import { Input, Select, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import type { AuditLogDto, PagedResult } from '@/shared/types/api';
import { formatDateTime } from '@/shared/utils/format';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  USER_CREATE: { label: 'Cấp tài khoản', color: 'green' },
  USER_ROLES_UPDATE: { label: 'Cập nhật phân quyền', color: 'purple' },
  USER_RESET_PASSWORD: { label: 'Đặt lại mật khẩu', color: 'orange' },
  EMPLOYEE_CREATE: { label: 'Tạo hồ sơ nhân sự', color: 'green' },
  EMPLOYEE_UPDATE: { label: 'Cập nhật nhân sự', color: 'blue' },
  EMPLOYEE_DEACTIVATE: { label: 'Vô hiệu hóa nhân sự', color: 'red' },
  EMPLOYEE_ACTIVATE: { label: 'Kích hoạt nhân sự', color: 'green' },
  CYCLE_OPEN: { label: 'Mở kỳ đánh giá', color: 'blue' },
  CYCLE_START_REVIEW: { label: 'Chuyển rà soát kỳ', color: 'orange' },
  CYCLE_APPROVE: { label: 'Phê duyệt kỳ đánh giá', color: 'purple' },
  CYCLE_PUBLISH: { label: 'Công bố kết quả kỳ', color: 'green' },
  CYCLE_CLOSE: { label: 'Đóng kỳ đánh giá', color: 'default' },
  RESULT_CALIBRATE: { label: 'Hiệu chỉnh điểm 9-Box', color: 'geekblue' },
  RESULT_REVIEW: { label: 'Rà soát kết quả cá nhân', color: 'blue' },
  RESULT_APPROVE: { label: 'Phê duyệt kết quả cá nhân', color: 'green' },
  TASK_SUBMIT: { label: 'Nộp phiếu đánh giá', color: 'cyan' },
  TASK_REPLACE: { label: 'Thay người đánh giá', color: 'orange' },
  TASK_WAIVE: { label: 'Miễn trừ phiếu đánh giá', color: 'orange' },
};

const ENTITY_LABELS: Record<string, string> = {
  User: 'Tài khoản',
  Employee: 'Nhân sự',
  Project: 'Dự án',
  ProjectAssignment: 'Phân công dự án',
  MentorAssignment: 'Hướng dẫn nghề nghiệp',
  Goal: 'Mục tiêu phát triển',
  AssessmentCycle: 'Kỳ đánh giá',
  AssessmentTask: 'Phiếu đánh giá',
  AssessmentResult: 'Kết quả đánh giá',
  DevelopmentPlan: 'Kế hoạch phát triển',
};

export default function AuditLogsPage() {
  const defaults = useMemo(() => ({ search: '', entityType: '', page: '1' }), []);
  const [listState, setListState] = useListQueryState('/audit-logs', defaults);
  const search = listState.search;
  const entityType = listState.entityType || undefined;
  const page = Math.max(1, Number(listState.page) || 1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['audit-logs', { search, entityType, page }],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), pageSize: '20' });
      if (search.trim()) qs.set('search', search.trim());
      if (entityType) qs.set('entityType', entityType);
      return apiRequest<PagedResult<AuditLogDto>>(`/audit-logs?${qs.toString()}`);
    },
  });

  return (
    <div className="th-list-page">
      <WorkspacePageHeader
        title="Nhật ký hệ thống"
        subtitle="Theo dõi toàn bộ thao tác phân quyền, tài khoản và thay đổi nghiệp vụ quan trọng."
      />

      <div className="th-filter-bar">
        <Input
          placeholder="Tìm theo người thực hiện, lý do..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setListState({ search: e.target.value, page: '1' })}
          style={{ width: 320 }}
          allowClear
        />
        <Select
          allowClear
          placeholder="Nhóm đối tượng"
          value={entityType}
          onChange={(v) => setListState({ entityType: v ?? '', page: '1' })}
          style={{ width: 220 }}
          options={Object.entries(ENTITY_LABELS).map(([value, label]) => ({ value, label }))}
        />
      </div>

      <section className="th-panel th-table-surface">
        <WorkspaceTable<AuditLogDto>
          rowKey="id"
          size="small"
          loading={isLoading}
          error={error}
          retry={() => refetch()}
          dataSource={data?.items ?? []}
          pagination={{
            current: page,
            pageSize: 20,
            total: data?.total ?? 0,
            onChange: (p) => setListState({ page: String(p) }),
            showTotal: (t) => `Tổng ${t} bản ghi`,
          }}
          columns={[
            {
              title: 'Thời gian',
              dataIndex: 'createdAt',
              width: 160,
              render: (v: string) => <span className="th-num">{formatDateTime(v)}</span>,
            },
            {
              title: 'Người thực hiện',
              dataIndex: 'actorName',
              width: 210,
              render: (name?: string | null) => name ? <strong>{name}</strong> : <Typography.Text type="secondary">Hệ thống</Typography.Text>,
            },
            {
              title: 'Hành động',
              dataIndex: 'action',
              width: 220,
              render: (action: string) => {
                const meta = ACTION_LABELS[action];
                return <WorkspaceStatusPill tone={mapAntColorToTone(meta?.color)}>{meta?.label ?? action}</WorkspaceStatusPill>;
              },
            },
            {
              title: 'Phân hệ',
              dataIndex: 'entityType',
              width: 180,
              render: (et: string) => ENTITY_LABELS[et] ?? et,
            },
            {
              title: 'Ghi chú / Lý do',
              dataIndex: 'reason',
              render: (r?: string | null) => r || <Typography.Text type="secondary">—</Typography.Text>,
            },
          ]}
        />
      </section>
    </div>
  );
}
