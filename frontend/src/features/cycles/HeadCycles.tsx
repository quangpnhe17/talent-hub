import { useMemo } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto, CycleStatus, PagedResult } from '@/shared/types/api';
import { CYCLE_STATUS_META } from '@/shared/utils/labels';
import { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import { ActionCell, DataTable, DateCell, FilterBar, ListLayout, PageHeader, ProgressCell, SearchField, SelectFilter, StatusBadge, useServerSort } from '@/shared/list';

const stage: Record<CycleStatus, number> = {
  Draft: 0,
  Open: 1,
  Reviewing: 2,
  Approved: 4,
  Published: 5,
  Closed: 5,
  Cancelled: -1,
};

const percent = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0);

const DateRange = ({ from, to }: { from: string; to: string }) => (
  <span style={{ whiteSpace: 'nowrap' }}>
    <DateCell value={from} /> – <DateCell value={to} />
  </span>
);

export default function WorkspaceCycles({
  canCreate,
  onCreate,
}: {
  canCreate: boolean;
  isHead?: boolean;
  onCreate: () => void;
}) {
  const defaults = useMemo(() => ({ search: '', status: '', page: '1', pageSize: '10' }), []);
  const [listState, setListState] = useListQueryState('/cycles', defaults);
  const search = listState.search;
  const status = (listState.status || undefined) as CycleStatus | undefined;
  const page = Math.max(1, Number(listState.page) || 1);
  const pageSize = Number(listState.pageSize) || 10;
  const { sort, param: sortParam } = useServerSort(() => setListState({ page: '1' }), { field: 'observationStart', order: 'desc' });

  const list = useQuery({
    queryKey: ['cycles', 'workspace', page, pageSize, status, sortParam],
    queryFn: () =>
      apiRequest<PagedResult<CycleDto>>(
        `/cycles?page=${page}&pageSize=${pageSize}&includeProgress=true${status ? `&status=${status}` : ''}${sortParam ? `&sort=${sortParam}` : ''}`,
      ),
  });

  const allItems = list.data?.items ?? [];
  const term = search.trim().toLocaleLowerCase('vi');
  const cycles = term
    ? allItems.filter((c) => c.name.toLocaleLowerCase('vi').includes(term))
    : allItems;
  const total = term ? cycles.length : (list.data?.total ?? 0);
  const detailPath = (cycle: CycleDto) => `/cycles/${cycle.id}${stage[cycle.status] >= 1 ? '/progress' : '/setup'}`;

  return (
    <ListLayout className="head-cycles">
      <PageHeader
        breadcrumbs={[{ label: 'Đánh giá nhân sự' }, { label: 'Kỳ đánh giá' }]}
        title="Kỳ đánh giá nhân sự"
        subtitle="Quản lý các kỳ đánh giá, theo dõi tiến độ và kết quả đánh giá của toàn BU."
        actions={
          <Tooltip title={canCreate ? undefined : 'Chỉ HRBP có quyền tạo kỳ đánh giá'}>
            <span>
              <Button type="primary" icon={<PlusOutlined />} disabled={!canCreate} onClick={onCreate}>
                Tạo kỳ đánh giá
              </Button>
            </span>
          </Tooltip>
        }
      />

      <FilterBar onReset={() => setListState({ search: '', status: '', page: '1' })} dirty={Boolean(search || status)}>
        <SearchField value={search} onChange={(v) => setListState({ search: v, page: '1' })} placeholder="Tìm theo tên kỳ đánh giá..." />
        <SelectFilter
          label="Trạng thái"
          value={status}
          onChange={(v) => setListState({ status: v, page: '1' })}
          options={Object.entries(CYCLE_STATUS_META).map(([value, meta]) => ({ value, label: meta.label }))}
        />
      </FilterBar>

      <DataTable<CycleDto>
        sort={sort}
        rowKey="id"
        unit="kỳ đánh giá"
        loading={list.isPending}
        error={list.error}
        retry={() => list.refetch()}
        dataSource={cycles}
        emptyMessage={search || status ? 'Không có kỳ đánh giá nào khớp bộ lọc.' : 'Chưa có kỳ đánh giá nào.'}
        emptyHint={search || status ? 'Thử đổi từ khóa hoặc bấm "Đặt lại".' : canCreate ? 'Chọn "Tạo kỳ đánh giá" để bắt đầu kỳ đầu tiên.' : undefined}
        pagination={{
          current: page,
          pageSize,
          total,
          pageSizeOptions: [10, 20, 50, 100],
          onChange: (nextPage, nextSize) => setListState({ page: String(nextPage), pageSize: String(nextSize) }),
        }}
        columns={[
          {
            title: 'Kỳ đánh giá', sorter: true,
            dataIndex: 'name',
            width: 190,
            render: (name: string, cycle) => <Link to={detailPath(cycle)} className="th-emp-name">{name}</Link>,
          },
          { title: 'Kỳ quan sát', key: 'observationStart', width: 175, align: 'center', sorter: true, render: (_, c) => <DateRange from={c.observationStart} to={c.observationEnd} /> },
          { title: 'Thời gian nộp phiếu', key: 'submissionStart', width: 175, align: 'center', sorter: true, render: (_, c) => <DateRange from={c.submissionStart} to={c.submissionEnd} /> },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 135,
            align: 'center',
            render: (s: CycleStatus) => {
              const meta = CYCLE_STATUS_META[s];
              return <StatusBadge tone={mapAntColorToTone(meta?.color)}>{meta?.label ?? s}</StatusBadge>;
            },
          },
          {
            title: 'Tiến độ nộp phiếu',
            width: 150,
            render: (_, cycle) => (cycle.requiredTasks == null ? '—' : <ProgressCell percent={percent(cycle.submittedRequiredTasks ?? 0, cycle.requiredTasks)} />),
          },
          { title: 'Nhân sự', dataIndex: 'eligibleCount', width: 105, align: 'center', render: (count: number) => <span className="th-num">{count}</span> },
          {
            title: 'Thao tác',
            key: 'actions',
            width: 140,
            render: (_, cycle) => {
              const base = `/cycles/${cycle.id}`;
              const scored = stage[cycle.status] >= 2;
              return (
                <ActionCell
                  name={cycle.name}
                  primary={{ key: 'view', label: 'Xem chi tiết', to: detailPath(cycle) }}
                  more={[
                    { key: 'setup', label: 'Thiết lập', to: `${base}/setup` },
                    ...(stage[cycle.status] >= 1 ? [{ key: 'progress', label: 'Tiến độ', to: `${base}/progress?tab=coverage` }] : []),
                    ...(scored
                      ? [
                          { key: 'results', label: 'Tổng hợp kết quả', to: `${base}/results` },
                          { key: 'matrix', label: '9-Box', to: `${base}/nine-box` },
                        ]
                      : []),
                  ]}
                />
              );
            },
          },
        ]}
      />
    </ListLayout>
  );
}
