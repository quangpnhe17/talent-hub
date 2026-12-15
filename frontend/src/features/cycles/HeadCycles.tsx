import { useMemo } from 'react';
import { EyeOutlined, MoreOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Dropdown, Input, Progress, Select, Tooltip } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto, CycleStatus, PagedResult } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { CYCLE_STATUS_META } from '@/shared/utils/labels';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

const stage: Record<CycleStatus, number> = {
  Draft: 0,
  Open: 1,
  Reviewing: 2,
  Approved: 4,
  Published: 5,
  Closed: 5,
  Cancelled: -1,
};

function range(start: string, end: string) {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

function percent(value: number, total: number) {
  return total ? Math.round((value / total) * 100) : 0;
}

export default function WorkspaceCycles({
  canCreate,
  onCreate,
}: {
  canCreate: boolean;
  isHead?: boolean;
  onCreate: () => void;
}) {
  const navigate = useNavigate();
  const defaults = useMemo(() => ({ search: '', status: '', page: '1', pageSize: '10' }), []);
  const [listState, setListState] = useListQueryState('/cycles', defaults);
  const search = listState.search;
  const status = (listState.status || undefined) as CycleStatus | undefined;
  const page = Math.max(1, Number(listState.page) || 1);
  const pageSize = Number(listState.pageSize) || 10;

  const list = useQuery({
    queryKey: ['cycles', 'workspace', page, pageSize, status],
    queryFn: () =>
      apiRequest<PagedResult<CycleDto>>(
        `/cycles?page=${page}&pageSize=${pageSize}&includeProgress=true${status ? `&status=${status}` : ''}`,
      ),
  });

  const allItems = list.data?.items ?? [];
  const term = search.trim().toLocaleLowerCase('vi');
  const cycles = term
    ? allItems.filter((c) => c.name.toLocaleLowerCase('vi').includes(term))
    : allItems;
  const total = term ? cycles.length : (list.data?.total ?? 0);
  const start = (page - 1) * pageSize;

  const openCycleDetail = (cycle: CycleDto) => {
    navigate(`/cycles/${cycle.id}${stage[cycle.status] >= 1 ? '/progress' : '/setup'}`);
  };

  return (
    <div className="head-cycles th-list-page">
      <WorkspacePageHeader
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

      <div className="th-filter-bar">
        <Input
          aria-label="Tìm theo tên kỳ đánh giá"
          placeholder="Tìm theo tên kỳ đánh giá..."
          prefix={<SearchOutlined />}
          allowClear
          style={{ width: 280 }}
          value={search}
          onChange={(e) => setListState({ search: e.target.value, page: '1' })}
        />
        <Select
          aria-label="Trạng thái kỳ"
          placeholder="Tất cả trạng thái"
          allowClear
          style={{ width: 210 }}
          value={status}
          options={Object.entries(CYCLE_STATUS_META).map(([value, meta]) => ({ value, label: meta.label }))}
          onChange={(value) => setListState({ status: value ?? '', page: '1' })}
        />
      </div>

      <section className="th-panel th-table-surface" aria-label="Danh sách kỳ đánh giá">
        <WorkspaceTable<CycleDto>
          rowKey="id"
          size="small"
          loading={list.isPending}
          error={list.error}
          retry={() => list.refetch()}
          dataSource={cycles}
          scroll={{ x: 960 }}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50],
            onChange: (nextPage, nextSize) =>
              setListState({ page: String(nextPage), pageSize: String(nextSize) }),
            showTotal: (t) => `Tổng ${t} kỳ đánh giá`,
          }}
          columns={[
            {
              title: '#',
              width: 56,
              align: 'center',
              render: (_, __, index) => start + index + 1,
            },
            {
              title: 'Kỳ đánh giá',
              dataIndex: 'name',
              render: (name: string, cycle) => (
                <button
                  type="button"
                  onClick={() => openCycleDetail(cycle)}
                  style={{
                    background: 'none',
                    border: 0,
                    padding: 0,
                    color: '#0648d0',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: 'inherit',
                  }}
                >
                  {name}
                </button>
              ),
            },
            {
              title: 'Kỳ quan sát',
              width: 210,
              render: (_, cycle) => range(cycle.observationStart, cycle.observationEnd),
            },
            {
              title: 'Thời gian nộp phiếu',
              width: 210,
              render: (_, cycle) => range(cycle.submissionStart, cycle.submissionEnd),
            },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              width: 155,
              render: (s: CycleStatus) => {
                const meta = CYCLE_STATUS_META[s];
                return <WorkspaceStatusPill tone={mapAntColorToTone(meta?.color)}>{meta?.label ?? s}</WorkspaceStatusPill>;
              },
            },
            {
              title: 'Tiến độ',
              width: 165,
              render: (_, cycle) => {
                const value = percent(cycle.submittedRequiredTasks ?? 0, cycle.requiredTasks ?? 0);
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong className="th-num" style={{ minWidth: 38 }}>
                      {cycle.requiredTasks == null ? '—' : `${value}%`}
                    </strong>
                    <Progress
                      percent={value}
                      showInfo={false}
                      strokeColor="#12a556"
                      size={{ height: 10 }}
                      style={{ flex: 1, margin: 0 }}
                    />
                  </div>
                );
              },
            },
            {
              title: 'Nhân sự',
              dataIndex: 'eligibleCount',
              width: 90,
              align: 'center',
              render: (count: number) => <span className="th-num">{count}</span>,
            },
            {
              title: 'Hành động',
              width: 105,
              align: 'center',
              render: (_, cycle) => {
                const scored = stage[cycle.status] >= 2;
                const base = `/cycles/${cycle.id}`;
                return (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Button
                      type="text"
                      aria-label={`Xem chi tiết ${cycle.name}`}
                      icon={<EyeOutlined />}
                      onClick={() => openCycleDetail(cycle)}
                    />
                    <Dropdown
                      trigger={['click']}
                      menu={{
                        items: [
                          { key: 'setup', label: <Link to={`${base}/setup`}>Thiết lập</Link> },
                          ...(stage[cycle.status] >= 1
                            ? [{ key: 'progress', label: <Link to={`${base}/progress?tab=coverage`}>Tiến độ</Link> }]
                            : []),
                          ...(scored
                            ? [
                                { key: 'results', label: <Link to={`${base}/results`}>Tổng hợp kết quả</Link> },
                                { key: 'matrix', label: <Link to={`${base}/nine-box`}>9-Box</Link> },
                              ]
                            : []),
                        ],
                      }}
                    >
                      <Button type="text" aria-label={`Hành động cho ${cycle.name}`} icon={<MoreOutlined />} />
                    </Dropdown>
                  </div>
                );
              },
            },
          ]}
        />
      </section>
    </div>
  );
}
