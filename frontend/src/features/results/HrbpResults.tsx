import WorkspaceTable from '@/shared/components/WorkspaceTable';
import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Input, Pagination, Select, Tooltip } from 'antd';
import {
  TrophyOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  BarChartOutlined,
  RightOutlined,
  EyeOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  PieChartOutlined,
} from '@ant-design/icons';
import { apiRequest } from '@/shared/api/http';
import type { CycleDetailDto, CycleProgressDto, ResultSummaryDto } from '@/shared/types/api';
import { formatScore, initials } from '@/shared/utils/format';
import HrbpCycleHeader from '../cycles/HrbpCycleHeader';
import { exportCycle } from '../cycles/exportCycle';
import { normalize } from '../cycles/taskProgress';
import { bands, classify, mean } from './resultBands';
import './hrbp-results.css';

function change(score?: number | null, old?: number | null) {
  if (score == null || old == null) return '—';
  const delta = Math.round((score - old) * 100) / 100;
  return (
    <b style={{ color: delta > 0 ? '#08752c' : delta < 0 ? '#d12222' : 'inherit' }}>
      {delta > 0 ? '▲ +' : delta < 0 ? '▼ ' : ''}
      {delta.toFixed(2)}
    </b>
  );
}

export default function HrbpResults({
  detail,
  results,
  actions,
}: {
  detail: CycleDetailDto;
  results: ResultSummaryDto[];
  actions: ReactNode;
}) {
  const { cycle, previousPublishedCycleId: previous } = detail;
  const navigate = useNavigate();
  const progress = useQuery({
    queryKey: ['cycle-progress', cycle.id],
    queryFn: () => apiRequest<CycleProgressDto>('/cycles/' + cycle.id + '/progress'),
  });
  const prior = useQuery({
    queryKey: ['cycle-results', previous],
    enabled: !!previous,
    queryFn: () => apiRequest<ResultSummaryDto[]>('/cycles/' + previous + '/results'),
  });
  const [search, setSearch] = useState('');
  const [rank, setRank] = useState('');
  const [title, setTitle] = useState('');
  const [project, setProject] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(8);
  const projects = new Map<string, Set<string>>();
  for (const t of progress.data?.tasks ?? []) {
    if (!t.projectName || t.status === 'Superseded') continue;
    const names = projects.get(t.employeeId) ?? new Set<string>();
    names.add(t.projectName);
    projects.set(t.employeeId, names);
  }
  const byEmployee = new Map(results.map((r) => [r.employeeId, r]));
  const old = new Map(prior.data?.map((r) => [r.employeeId, r.finalPerformance]));
  const rows = detail.participants
    .filter((p) => p.eligibilityStatus === 'Eligible')
    .map((p) => {
      const result = byEmployee.get(p.employeeId);
      const score = result?.finalPerformance;
      return {
        ...p,
        result,
        score,
        rank: classify(score),
        title: p.employeeTitle ?? '',
        projects: [...(projects.get(p.employeeId) ?? [])],
        old: old.get(p.employeeId),
      };
    })
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const avg = mean(rows.map((r) => r.score));
  const previousAvg = mean([...old.values()]);
  const total = rows.length;
  const scored = rows.filter((r) => r.score != null).length;
  const counts = bands.map((_, i) => rows.filter((r) => r.rank === i).length);
  let offset = 0;
  const gradient = bands
    .map((b, i) => {
      const from = offset;
      offset += (counts[i] * 100) / (scored || 1);
      return b.color + ' ' + from + '% ' + offset + '%';
    })
    .join(',');
  const term = normalize(search.trim());
  const filtered = rows.filter(
    (r) =>
      (!rank || String(r.rank) === rank) &&
      (!title || r.title === title) &&
      (!project || r.projects.includes(project)) &&
      normalize([r.employeeCode, r.employeeName, r.title, ...r.projects].join(' ')).includes(term),
  );
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / size)));
  const start = (current - 1) * size;
  const select = (
    label: string,
    value: string,
    set: (v: string) => void,
    items: { value: string; label: string }[],
  ) => (
    <div>
      <label htmlFor={'hr-' + label}>{label}</label>
      <Select
        id={'hr-' + label}
        value={value}
        size="large"
        options={[{ value: '', label: 'Tất cả' }, ...items]}
        onChange={(v) => {
          setPage(1);
          set(v);
        }}
      />
    </div>
  );
  const options = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort().map((value) => ({ value, label: value }));
  const download = () =>
    exportCycle(cycle.name + ' - Kết quả', [
      ['Mã NV', 'Nhân viên', 'Chức danh', 'Dự án', 'Điểm hiệu suất', 'Xếp loại', 'Điểm kỳ trước'],
      ...filtered.map((r) => [
        r.employeeCode,
        r.employeeName,
        r.title,
        r.projects.join(', '),
        formatScore(r.score),
        bands[r.rank]?.label ?? 'Chưa có kết quả',
        formatScore(r.old),
      ]),
    ]);
  return (
    <>
      <div className="hr-cycle">
        <HrbpCycleHeader cycle={cycle} tab="results" onExport={download} />
      </div>
      <div className="hr-results">
        {progress.isError && (
          <Alert
            type="warning"
            message="Không tải được dự án."
            action={<Button onClick={() => progress.refetch()}>Thử lại</Button>}
          />
        )}
        {prior.isError && (
          <Alert
            type="warning"
            message="Không tải được điểm kỳ trước."
            action={<Button onClick={() => prior.refetch()}>Thử lại</Button>}
          />
        )}
        <div className="hr-cards">
          <section>
            <h2>Kết quả tổng quan</h2>
            <div className="hr-average">
              <SafetyCertificateOutlined />
              <div>
                <strong>
                  <em>{formatScore(avg)}</em> / 5.00
                </strong>
                Điểm hiệu suất trung bình
              </div>
              <div>
                {change(avg, previousAvg)}
                <span>so với kỳ trước</span>
              </div>
            </div>
            <div className="hr-totals">
              <div>
                <b>
                  <TeamOutlined /> {total}
                </b>
                Nhân sự
              </div>
              <div>
                <b>
                  <CheckCircleOutlined /> {scored}
                </b>
                Có kết quả
              </div>
              <div>
                <b>
                  <BarChartOutlined /> {total - scored}
                </b>
                Chưa có kết quả
              </div>
              <div>
                <b>
                  <PieChartOutlined /> {total ? Math.round((scored * 100) / total) : 0}%
                </b>
                Tỷ lệ hoàn thành
              </div>
            </div>
          </section>
          <section>
            <h2>Phân bố kết quả đánh giá</h2>
            <div className="hr-distribution">
              <div
                className="hr-donut"
                style={{ background: scored ? 'conic-gradient(' + gradient + ')' : '#e5ecf7' }}
              >
                <div>
                  <strong>{scored}</strong>nhân sự
                </div>
              </div>
              <div>
                {bands.map((b, i) => (
                  <div key={b.label}>
                    <i style={{ background: b.color }} />
                    {b.label} ({b.range})
                    <b>
                      {counts[i]} ({scored ? Math.round((100 * counts[i]) / scored) : 0}%)
                    </b>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section>
            <h2>
              <TrophyOutlined /> Top kết quả
            </h2>
            {[0, 1, 3].map((i) => (
              <button
                className="hr-top"
                key={i}
                onClick={() => {
                  setSearch('');
                  setTitle('');
                  setProject('');
                  setRank(String(i));
                  setPage(1);
                }}
              >
                <b data-band={i}>{counts[i]}</b> nhân sự {i === 1 ? 'xếp loại ' : ''}
                {bands[i].label.toLowerCase()} <RightOutlined />
              </button>
            ))}
          </section>
        </div>
        <div className="hr-filters">
          <Input
            size="large"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Tìm theo nhân viên, chức danh, dự án..."
            aria-label="Tìm nhân viên"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          {select('Xếp loại', rank, setRank, [
            ...bands.map((b, i) => ({ label: b.label, value: String(i) })),
            { value: '-1', label: 'Chưa có kết quả' },
          ])}
          {select('Dự án', project, setProject, options(rows.flatMap((r) => r.projects)))}
          {select('Chức danh', title, setTitle, options(rows.map((r) => r.title)))}
          <Button
            size="large"
            icon={<BarChartOutlined />}
            disabled={!results.length}
            onClick={() => navigate('/cycles/' + cycle.id + '/nine-box')}
          >
            Xem biểu đồ 9-Box
          </Button>
        </div>
        <WorkspaceTable<(typeof rows)[number]>
          className="th-bounded-table"
          size="small"
          pagination={false}
          dataSource={filtered.slice(start, start + size)}
          rowKey="employeeId"
          scroll={{ x: 1010 }}
          columns={[
            { title: '#', width: 48, align: 'center', render: (_, __, i) => start + i + 1 },
            {
              title: 'Nhân viên',
              render: (_, r) => (
                <>
                  <b className="hr-initial">{initials(r.employeeName)}</b>
                  {r.employeeName}
                </>
              ),
            },
            { title: 'Chức danh', render: (_, r) => r.title || '—' },
            { title: 'Dự án', render: (_, r) => r.projects.join(', ') || '—' },
            { title: 'Điểm hiệu suất', align: 'center', render: (_, r) => <b>{formatScore(r.score)}</b> },
            {
              title: 'Xếp loại',
              align: 'center',
              render: (_, r) => <span data-band={r.rank}>{bands[r.rank]?.label ?? 'Chưa có kết quả'}</span>,
            },
            { title: 'So với kỳ trước', align: 'center', render: (_, r) => change(r.score, r.old) },
            {
              title: 'Hành động',
              align: 'center',
              render: (_, r) => (
                <Tooltip title="Xem chi tiết kết quả">
                  <Button
                    type="text"
                    size="small"
                    icon={<EyeOutlined />}
                    aria-label={'Xem kết quả ' + r.employeeName}
                    disabled={!r.result}
                    onClick={() => navigate('/results/' + r.result?.id + '/review')}
                  />
                </Tooltip>
              ),
            },
          ]}
        />
        <footer>
          <span>
            Hiển thị {filtered.length ? start + 1 : 0} – {Math.min(start + size, filtered.length)} của{' '}
            {filtered.length} nhân sự
          </span>
          <Pagination
            current={current}
            total={filtered.length}
            pageSize={size}
            showSizeChanger
            pageSizeOptions={[8, 16, 32, 64]}
            onChange={(p, n) => {
              setPage(n === size ? p : 1);
              setSize(n);
            }}
          />
          {['Open', 'Reviewing'].includes(cycle.status) && (
            <Tooltip title="Cần phê duyệt kỳ trước khi công bố">
              <span>
                <Button disabled>Công bố kết quả</Button>
              </span>
            </Tooltip>
          )}
          {actions}
        </footer>
      </div>
    </>
  );
}
