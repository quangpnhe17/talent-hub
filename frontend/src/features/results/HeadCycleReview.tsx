import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState, type ReactNode } from 'react';
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DownloadOutlined,
  FilterOutlined,
  MoreOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Breadcrumb,
  Button,
  Checkbox,
  Empty,
  Input,
  Modal,
  Pagination,
  Popover,
  Select,
  Skeleton,
  Tabs,
  Tooltip,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto, DashboardDto, ResultSummaryDto } from '@/shared/types/api';
import { formatScore } from '@/shared/utils/format';
import { GRADE_OPTIONS } from '@/shared/utils/labels';
import HeadReviewDetail from './HeadReviewDetail';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import { canApprove, refreshReview, reviewTab } from './headReviewUtils';
import './head-cycle-review.css';

type Props = {
  embedded?: boolean;
  cycle: CycleDto;
  results: ResultSummaryDto[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  cycleActions: ReactNode;
  employeeId?: string;
  canReview?: boolean;
};

const categories = [
  { key: 'review', label: 'Danh sách rà soát' },
  { key: 'calibrated', label: 'Đã hiệu chỉnh' },
  { key: 'approved', label: 'Đã phê duyệt' },
];

function resultLabel(result: ResultSummaryDto) {
  if (result.status === 'Approved') return 'Đã phê duyệt';
  if (result.isInsufficientData) return 'Thiếu dữ liệu';
  if (result.hasCalibration) return 'Đã hiệu chỉnh';
  return result.status === 'Reviewed' ? 'Đã rà soát' : 'Cần rà soát';
}

function exportRows(rows: ResultSummaryDto[]) {
  const csvCell = (value: string | number) => {
    const cell = String(value);
    return `"${(/^[\s]*[=+@-]|^[\t\r\n]/.test(cell) ? "'" + cell : cell).replaceAll('"', '""')}"`;
  };
  const csv = [
    ['Mã nhân viên', 'Họ và tên', 'Cấp bậc', 'Performance', 'Potential', 'Box', 'Trạng thái'],
    ...rows.map((r) => [
      r.employeeCode,
      r.employeeName,
      r.employeeGrade,
      formatScore(r.finalPerformance),
      formatScore(r.finalPotential),
      r.finalBox ?? '',
      resultLabel(r),
    ]),
  ]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'danh-sach-ra-soat.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function HeadCycleReview({
  embedded,
  cycle,
  results,
  loading,
  failed,
  onRetry,
  cycleActions,
  employeeId,
  canReview = true,
}: Props) {
  const { handleApiFormError } = useWorkspaceFeedback();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [modal, modalContext] = Modal.useModal();
  const [notify, notificationContext] = message.useMessage();
  const [tab, setTab] = useState('review');
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState<string>();
  const [focusedId, setFocusedId] = useState<string>();
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const cycles = useQuery({
    queryKey: ['dashboard', 'default'],
    queryFn: () => apiRequest<DashboardDto>('/dashboard'),
  });
  const cycleOptions = (cycles.data?.availableCycles ?? []).map(({ id, name }) => ({ value: id, label: name }));
  if (!cycleOptions.some(({ value }) => value === cycle.id))
    cycleOptions.unshift({ value: cycle.id, label: cycle.name });
  const groups = Object.fromEntries(
    categories.map(({ key }) => [key, results.filter((row) => reviewTab(row) === key)]),
  );
  const term = search.trim().toLocaleLowerCase('vi');
  const matches = (row: ResultSummaryDto) =>
    (!grade || row.employeeGrade === grade) &&
    (!term ||
      row.employeeName.toLocaleLowerCase('vi').includes(term) ||
      row.employeeCode.toLocaleLowerCase('vi').includes(term));
  const filtered = groups[tab].filter(matches);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const focused = visible.find((r) => r.id === focusedId) ?? visible[0];
  const selected = filtered.filter((r) => checkedIds.includes(r.id));
  const selectedVisible = visible.filter((r) => checkedIds.includes(r.id));
  const bulkAllowed = selected.length > 0 && selected.every((r) => canApprove(r, employeeId));

  const setChecked = (ids: string[], checked: boolean) =>
    setCheckedIds((previous) =>
      checked ? [...new Set([...previous, ...ids])] : previous.filter((id) => !ids.includes(id)),
    );

  const showCalibrated = (id: string) => {
    const calibrated = results.filter((row) => (row.id === id || reviewTab(row) === 'calibrated') && matches(row));
    setPage(
      Math.floor(
        Math.max(
          0,
          calibrated.findIndex((row) => row.id === id),
        ) / pageSize,
      ) + 1,
    );
    setTab('calibrated');
    setCheckedIds([]);
    setFocusedId(id);
  };

  const bulk = useMutation({
    mutationFn: async (rows: ResultSummaryDto[]) => {
      const succeeded: string[] = [];
      const errors: unknown[] = [];
      for (const row of rows) {
        try {
          await apiRequest(`/results/${row.id}/approve`, { method: 'POST', ifMatch: row.rowVersion });
          succeeded.push(row.id);
        } catch (error) {
          errors.push(error);
        }
      }
      await refreshReview(
        queryClient,
        cycle.id,
        rows.map(({ id }) => id),
      );
      return { succeeded, errors };
    },
    onSuccess: ({ succeeded, errors }) => {
      setChecked(succeeded, false);
      if (succeeded.length) notify.success(`Đã phê duyệt ${succeeded.length} kết quả.`);
      if (errors.length) {
        notify.warning(`${errors.length} kết quả chưa được phê duyệt.`);
        handleApiFormError(errors[0]);
      }
    },
  });

  return (
    <div className="head-review th-list-page th-split-page">
      {modalContext}
      {notificationContext}
      {!embedded && (
        <>
          <nav className="th-page-nav" aria-label="Điều hướng phân cấp">
            <button type="button" className="th-back-btn" onClick={() => navigate('/cycles')}>
              <ArrowLeftOutlined />
              <span>Danh sách kỳ</span>
            </button>
            <Breadcrumb
              className="th-breadcrumb"
              items={[
                { title: <Link to="/cycles">Kỳ đánh giá</Link> },
                { title: <span>{cycle.name}</span> },
                { title: <span>{canReview ? 'Rà soát & phê duyệt' : 'Tổng hợp kết quả'}</span> },
              ]}
            />
          </nav>
          <header className="head-review-header">
            <div>
              <h1>{canReview ? 'Rà soát & phê duyệt kết quả' : 'Tổng hợp kết quả đánh giá'}</h1>
              <p>
                {canReview
                  ? 'Xem, hiệu chỉnh (Calibration) và phê duyệt kết quả đánh giá nhân sự.'
                  : 'Theo dõi tổng hợp điểm đánh giá, phân loại 9-Box và trạng thái phê duyệt của kỳ.'}
              </p>
            </div>
            <div className="head-review-cycle">
              <Select
                aria-label="Kỳ đánh giá"
                prefix={
                  <span>
                    <CalendarOutlined /> Kỳ đánh giá:
                  </span>
                }
                value={cycle.id}
                options={cycleOptions}
                onChange={(id) => navigate(`/cycles/${id}/results`)}
              />
              <Popover content={cycleActions} trigger="click" placement="bottomRight">
                <Button icon={<MoreOutlined />} aria-label="Hành động của kỳ đánh giá" />
              </Popover>
            </div>
          </header>
        </>
      )}
      <Tabs
        activeKey={tab}
        onChange={(key) => {
          setTab(key);
          setPage(1);
          setCheckedIds([]);
        }}
        items={categories.map(({ key, label }) => ({ key, label: `${label} (${groups[key].length})` }))}
      />
      <div className="head-review-grid">
        <section className="head-review-card head-review-list" aria-label="Danh sách kết quả">
          <div className="head-review-search">
            <Input
              aria-label="Tìm theo tên, mã nhân viên"
              placeholder="Tìm theo tên, mã NV..."
              prefix={<SearchOutlined />}
              allowClear
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
                setCheckedIds([]);
              }}
            />
            <Popover
              trigger="click"
              placement="bottomRight"
              content={
                <Select
                  aria-label="Lọc theo cấp bậc"
                  placeholder="Tất cả cấp bậc"
                  allowClear
                  value={grade}
                  options={GRADE_OPTIONS}
                  onChange={(value) => {
                    setGrade(value);
                    setPage(1);
                    setCheckedIds([]);
                  }}
                  style={{ minWidth: 180 }}
                />
              }
            >
              <Button
                aria-label="Lọc theo cấp bậc"
                icon={<FilterOutlined />}
                type={grade ? 'primary' : 'default'}
              />
            </Popover>
          </div>
          {failed ? (
            <Alert
              type="error"
              message="Không thể tải danh sách kết quả."
              action={<Button onClick={onRetry}>Thử lại</Button>}
            />
          ) : loading ? (
            <Skeleton active />
          ) : (
            <div className="head-review-table">
              <table>
                <thead>
                  <tr>
                    {canReview && (
                      <th>
                        <Checkbox
                          aria-label="Chọn tất cả trên trang"
                          disabled={!visible.length || bulk.isPending}
                          indeterminate={selectedVisible.length > 0 && selectedVisible.length < visible.length}
                          checked={visible.length > 0 && selectedVisible.length === visible.length}
                          onChange={(event) =>
                            setChecked(
                              visible.map((r) => r.id),
                              event.target.checked,
                            )
                          }
                        />
                      </th>
                    )}
                    {['Nhân viên', 'Cấp bậc', 'Perf.', 'Pot.', 'Box', 'Trạng thái'].map((label) => (
                      <th scope="col" key={label}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row, index) => (
                    <tr key={row.id} data-focused={focused?.id === row.id} onClick={() => setFocusedId(row.id)}>
                      {canReview && (
                        <td>
                          <Checkbox
                            checked={checkedIds.includes(row.id)}
                            disabled={bulk.isPending}
                            aria-label={`Chọn ${row.employeeName}`}
                            onChange={(event) => setChecked([row.id], event.target.checked)}
                          />
                        </td>
                      )}
                      <td>
                        <button type="button" className="head-review-name" onClick={() => setFocusedId(row.id)}>
                          <WorkspaceAvatar
                            className="head-review-avatar"
                            name={row.employeeName}
                            tone={index % 4}
                          />
                          <span>
                            <strong>{row.employeeName}</strong>
                            <small>{row.employeeCode}</small>
                          </span>
                        </button>
                      </td>
                      <td>{row.employeeGrade}</td>
                      <td>{formatScore(row.finalPerformance)}</td>
                      <td>{formatScore(row.finalPotential)}</td>
                      <td>
                        {row.finalBox == null ? (
                          '—'
                        ) : (
                          <span className="head-review-box" data-box={row.finalBox}>
                            {row.finalBox}
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className="head-review-status"
                          data-status={row.status}
                          data-calibrated={row.hasCalibration}
                          data-insufficient={row.isInsufficientData}
                        >
                          {resultLabel(row)}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!visible.length && (
                    <tr>
                      <td colSpan={canReview ? 7 : 6}>
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có kết quả phù hợp" />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          <footer className="head-review-list-footer">
            {canReview && (
              <>
                <span>
                  Đã chọn: <strong>{selected.length}</strong>
                </span>
                <Tooltip title="Hệ thống chưa hỗ trợ yêu cầu bổ sung trong kỳ đang rà soát">
                  <span>
                    <Button disabled>Yêu cầu bổ sung</Button>
                  </span>
                </Tooltip>
                <Tooltip
                  title={bulkAllowed ? undefined : 'Chọn các kết quả đủ điều kiện và đã có nhận xét tổng hợp'}
                >
                  <span>
                    <Button
                      type="primary"
                      disabled={!bulkAllowed}
                      loading={bulk.isPending}
                      onClick={() =>
                        modal.confirm({
                          title: `Phê duyệt ${selected.length} kết quả?`,
                          content: 'Các kết quả phê duyệt thành công sẽ được khóa.',
                          okText: 'Phê duyệt',
                          onOk: () => bulk.mutateAsync(selected),
                        })
                      }
                    >
                      Phê duyệt
                    </Button>
                  </span>
                </Tooltip>
              </>
            )}
            <Button
              icon={<DownloadOutlined />}
              disabled={!filtered.length}
              onClick={() => exportRows(selected.length ? selected : filtered)}
            >
              Xuất danh sách
            </Button>
            <Pagination
              size="small"
              current={currentPage}
              pageSize={pageSize}
              total={filtered.length}
              showSizeChanger={false}
              onChange={setPage}
            />
            <Select
              aria-label="Số kết quả mỗi trang"
              size="small"
              value={pageSize}
              options={[10, 20, 50].map((value) => ({ value, label: `${value} / trang` }))}
              onChange={(value) => {
                setPageSize(value);
                setPage(1);
              }}
            />
          </footer>
        </section>
        <section className="head-review-card head-review-detail" aria-label="Chi tiết rà soát">
          {focused ? (
            <HeadReviewDetail
              key={focused.id}
              row={focused}
              bulkPending={bulk.isPending}
              onCalibrated={() => showCalibrated(focused.id)}
            />
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chọn một kết quả để xem chi tiết" />
          )}
        </section>
      </div>
    </div>
  );
}
