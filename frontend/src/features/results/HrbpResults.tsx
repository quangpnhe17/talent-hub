import { ActionCell, DataTable, EmployeeCell, FilterBar, SearchField, SelectFilter, StatusBadge, type StatusTone, sortText, sortNumber } from '@/shared/list';
import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Tooltip } from 'antd';
import {
  TrophyOutlined,
  SafetyCertificateOutlined,
  BarChartOutlined,
  RightOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  PieChartOutlined,
} from '@ant-design/icons';
import { apiRequest } from '@/shared/api/http';
import type { CycleDetailDto, CycleProgressDto, ResultSummaryDto } from '@/shared/types/api';
import { formatScore } from '@/shared/utils/format';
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
  const bandTones: StatusTone[] = ['green', 'blue', 'amber', 'red'];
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
                }}
              >
                <b data-band={i}>{counts[i]}</b> nhân sự {i === 1 ? 'xếp loại ' : ''}
                {bands[i].label.toLowerCase()} <RightOutlined />
              </button>
            ))}
          </section>
        </div>
        <FilterBar
          onReset={() => { setSearch(''); setRank(''); setTitle(''); setProject(''); }}
          dirty={Boolean(search || rank || title || project)}
        >
          <SearchField value={search} onChange={setSearch} placeholder="Tìm theo nhân viên, chức danh, dự án..." />
          <SelectFilter
            label="Xếp loại"
            value={rank}
            onChange={setRank}
            options={[...bands.map((b, i) => ({ label: b.label, value: String(i) })), { value: '-1', label: 'Chưa có kết quả' }]}
          />
          <SelectFilter label="Dự án" width={200} value={project} onChange={setProject} options={options(rows.flatMap((r) => r.projects))} />
          <SelectFilter label="Chức danh" width={200} value={title} onChange={setTitle} options={options(rows.map((r) => r.title))} />
        </FilterBar>
        <DataTable<(typeof rows)[number]>
          rowKey="employeeId"
          unit="nhân sự"
          dataSource={filtered}
          emptyMessage="Không có nhân sự nào khớp bộ lọc."
          emptyHint='Thử đổi bộ lọc hoặc bấm "Đặt lại".'
          columns={[
            {
              title: 'Nhân sự', sorter: sortText((r) => r.employeeName),
              dataIndex: 'employeeName',
              width: 240,
              render: (_, r) => <EmployeeCell name={r.employeeName} subtitle={r.title || undefined} />,
            },
            { title: 'Dự án', key: 'projects', width: 220, render: (_, r) => r.projects.join(', ') || '—' },
            { title: 'Điểm hiệu suất', sorter: sortNumber((r) => r.score), dataIndex: 'score', width: 130, align: 'center', render: (_, r) => <b className="th-num">{formatScore(r.score)}</b> },
            {
              title: 'Xếp loại',
              dataIndex: 'rank',
              width: 150,
              align: 'center',
              render: (_, r) => <StatusBadge tone={bandTones[r.rank] ?? 'neutral'}>{bands[r.rank]?.label ?? 'Chưa có kết quả'}</StatusBadge>,
            },
            {
              title: 'So với kỳ trước',
              key: 'change',
              width: 140,
              align: 'center',
              sorter: (a, b) => (a.score != null && a.old != null ? a.score - a.old : -99) - (b.score != null && b.old != null ? b.score - b.old : -99),
              render: (_, r) => change(r.score, r.old),
            },
            {
              title: 'Thao tác',
              key: 'actions',
              width: 130,
              render: (_, r) => (
                <ActionCell
                  name={r.employeeName}
                  primary={{ key: 'view', label: 'Xem chi tiết', to: '/results/' + r.result?.id + '/review', disabled: !r.result }}
                />
              ),
            },
          ]}
        />
        <footer>
          <Button icon={<BarChartOutlined />} disabled={!results.length} onClick={() => navigate('/cycles/' + cycle.id + '/nine-box')}>
            Xem biểu đồ 9-Box
          </Button>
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
