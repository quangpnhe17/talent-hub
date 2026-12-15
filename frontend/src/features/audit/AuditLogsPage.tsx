import { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { DataTable, FilterBar, ListLayout, PageHeader, SearchField, SelectFilter, StatusBadge, useServerSort } from '@/shared/list';
import { useMemo, useState } from 'react';
import { Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import type { AuditLogDto, PagedResult } from '@/shared/types/api';
import { formatDateTime } from '@/shared/utils/format';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  AUTH_LOGIN: { label: 'Đăng nhập', color: 'default' },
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
  const [pageSize, setPageSize] = useState(20);
  const { sort, param: sortParam } = useServerSort(() => setListState({ page: '1' }), { field: 'createdAt', order: 'desc' });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['audit-logs', { search, entityType, page, pageSize, sortParam }],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (search.trim()) qs.set('search', search.trim());
      if (entityType) qs.set('entityType', entityType);
      if (sortParam) qs.set('sort', sortParam);
      return apiRequest<PagedResult<AuditLogDto>>(`/audit-logs?${qs.toString()}`);
    },
  });

  return (
    <ListLayout>
      <PageHeader
        breadcrumbs={[{ label: 'Quản trị hệ thống' }, { label: 'Nhật ký hệ thống' }]}
        title="Nhật ký hệ thống"
        subtitle="Theo dõi thao tác phân quyền, tài khoản và thay đổi nghiệp vụ quan trọng."
      />

      <FilterBar onReset={() => setListState({ search: '', entityType: '', page: '1' })} dirty={Boolean(search || entityType)}>
        <SearchField value={search} onChange={(v) => setListState({ search: v, page: '1' })} placeholder="Tìm theo người thực hiện, lý do..." />
        <SelectFilter
          label="Nhóm đối tượng"
          width={220}
          value={entityType}
          onChange={(v) => setListState({ entityType: v, page: '1' })}
          options={Object.entries(ENTITY_LABELS).map(([value, label]) => ({ value, label }))}
        />
      </FilterBar>

      <DataTable<AuditLogDto>
        sort={sort}
        rowKey="id"
        unit="bản ghi"
        loading={isLoading}
        error={error}
        retry={() => refetch()}
        dataSource={data?.items ?? []}
        emptyMessage="Không có bản ghi nhật ký nào phù hợp."
        emptyHint="Thử đổi từ khóa hoặc nhóm đối tượng."
        pagination={{
          current: page,
          pageSize,
          total: data?.total ?? 0,
          onChange: (p, s) => { setPageSize(s); setListState({ page: String(s !== pageSize ? 1 : p) }); },
          pageSizeOptions: [10, 20, 50, 100],
        }}
        columns={[
          { title: 'Thời gian', sorter: true, dataIndex: 'createdAt', width: 160, align: 'center', render: (v: string) => <span className="th-num">{formatDateTime(v)}</span> },
          { title: 'Người thực hiện', dataIndex: 'actorName', width: 220, render: (name?: string | null) => name ? name.replace(/^[A-Z0-9]+(-[A-Z0-9]+)*\s+[—-]\s+/, '') : <Typography.Text type="secondary">Hệ thống</Typography.Text> },
          {
            title: 'Hành động',
            dataIndex: 'action',
            width: 230,
            align: 'center',
            render: (action: string) => {
              const meta = ACTION_LABELS[action];
              return <StatusBadge tone={mapAntColorToTone(meta?.color)}>{meta?.label ?? action}</StatusBadge>;
            },
          },
          { title: 'Đối tượng', dataIndex: 'entityType', width: 190, render: (et: string) => ENTITY_LABELS[et] ?? et },
          { title: 'Lý do / Ghi chú', dataIndex: 'reason', width: 320, render: (r?: string | null) => r || <Typography.Text type="secondary">—</Typography.Text> },
        ]}
      />
    </ListLayout>
  );
}
