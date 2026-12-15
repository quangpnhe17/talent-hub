import { useMemo, useState } from 'react';
import { RoleTag, RoleTagGroup, roleCode } from '@/shared/components/RoleTag';
import { Alert, Button, Modal } from 'antd';
import {
  CheckCircleOutlined,
  FileTextOutlined,
  TeamOutlined,
  UserOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import WorkspaceMetricCard from '@/shared/components/WorkspaceMetricCard';
import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, SearchField, SelectFilter, StatusBadge, sortText, sortDate, sortNumber } from '@/shared/list';

/** Một phiếu đánh giá (đã chuẩn hóa từ preview của kỳ nháp hoặc phiếu thật của kỳ đã kích hoạt). */
export type AssignmentTicket = {
  employeeId: string;
  source: string;
  evaluateeRole?: string | null;
  evaluatorName: string;
  projectName?: string | null;
  startOn: string;
  endOn: string;
  allocationPercent?: number | null;
  days: number;
};

export type AssignmentEmployee = {
  employeeId: string;
  name: string;
  subtitle?: string;
  /** Cảnh báo từ API preview (kỳ nháp); kỳ đã kích hoạt tự suy ra từ phiếu. */
  warning?: string | null;
};

type Row = AssignmentEmployee & {
  tickets: AssignmentTicket[];
  roles: string[];
  projects: string[];
  sources: string[];
  missing: string | null;
};

const unique = <T,>(xs: T[]) => [...new Set(xs)];
const SOURCE_ORDER = ['Self', 'PM', 'TL', 'Mentor', 'Head'];

export default function AssignmentReview({
  employees,
  tickets,
  readOnly,
}: {
  employees: AssignmentEmployee[];
  tickets: AssignmentTicket[];
  readOnly: boolean;
}) {
  const [q, setQ] = useState('');
  const [project, setProject] = useState('');
  const [role, setRole] = useState('');
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [detail, setDetail] = useState<Row | null>(null);

  const rows = useMemo<Row[]>(() => {
    const byEmp = new Map<string, AssignmentTicket[]>();
    tickets.forEach((t) => byEmp.set(t.employeeId, [...(byEmp.get(t.employeeId) ?? []), t]));
    return employees.map((e) => {
      const ts = byEmp.get(e.employeeId) ?? [];
      const sources = unique(ts.map((t) => t.source)).sort((a, b) => SOURCE_ORDER.indexOf(a) - SOURCE_ORDER.indexOf(b));
      const noEvaluator = !sources.some((s) => s !== 'Self');
      return {
        ...e,
        tickets: ts,
        sources,
        roles: unique(ts.map((t) => t.evaluateeRole).filter((r): r is string => Boolean(r))),
        projects: unique(ts.map((t) => t.projectName).filter((p): p is string => Boolean(p))),
        missing: e.warning ?? (noEvaluator ? 'Chưa có người đánh giá' : null),
      };
    });
  }, [employees, tickets]);

  const projectOptions = useMemo(() => unique(rows.flatMap((r) => r.projects)).sort().map((p) => ({ value: p, label: p })), [rows]);
  const roleOptions = useMemo(() => unique(rows.flatMap((r) => r.roles)).map((r) => ({ value: r, label: roleCode('project', r) })), [rows]);

  const filtered = rows.filter((r) => {
    const kw = q.trim().toLowerCase();
    return (
      (!kw || r.name.toLowerCase().includes(kw) || (r.subtitle ?? '').toLowerCase().includes(kw)) &&
      (!project || r.projects.includes(project)) &&
      (!role || r.roles.includes(role)) &&
      (!onlyMissing || r.missing)
    );
  });

  const total = tickets.length;
  const warnCount = rows.filter((r) => r.missing).length;
  const dirty = Boolean(q || project || role || onlyMissing);

  return (
    <>
      {readOnly && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 12 }}
          message="Kỳ đã kích hoạt: phân công đánh giá đã được chốt, chỉ xem."
        />
      )}
      <div className="th-metrics" style={{ marginBottom: 12 }}>
        <WorkspaceMetricCard label="Tổng nhân sự" value={rows.length} icon={<TeamOutlined />} tone="blue" />
        <WorkspaceMetricCard label="Tổng phiếu đánh giá" value={total} icon={<FileTextOutlined />} tone="purple" />
        <WorkspaceMetricCard
          label="Thiếu người đánh giá"
          value={warnCount}
          icon={warnCount ? <WarningOutlined /> : <CheckCircleOutlined />}
          tone={warnCount ? 'orange' : 'green'}
        />
        <WorkspaceMetricCard
          label="Trung bình/nhân sự"
          value={rows.length ? (total / rows.length).toFixed(2) : '0'}
          description="phiếu"
          icon={<UserOutlined />}
          tone="green"
        />
      </div>

      <FilterBar
        dirty={dirty}
        onReset={() => {
          setQ('');
          setProject('');
          setRole('');
          setOnlyMissing(false);
        }}
      >
        <SearchField value={q} onChange={setQ} placeholder="Tìm nhân sự..." />
        <SelectFilter label="Dự án" allLabel="Tất cả dự án" options={projectOptions} value={project} onChange={setProject} />
        <SelectFilter label="Vai trò" allLabel="Tất cả vai trò" options={roleOptions} value={role} onChange={setRole} />
        <SelectFilter
          label="Cảnh báo"
          allLabel="Tất cả"
          options={[{ value: 'missing', label: 'Thiếu người đánh giá' }]}
          value={onlyMissing ? 'missing' : ''}
          onChange={(v) => setOnlyMissing(v === 'missing')}
        />
      </FilterBar>

      <DataTable<Row>
        rowKey="employeeId"
        unit="nhân sự"
        dataSource={filtered}
        emptyMessage="Không có nhân sự phù hợp."
        columns={[
          {
            title: 'Nhân sự', sorter: sortText((r: Row) => r.name),
            dataIndex: 'name',
            width: 240,
            render: (_: unknown, r) => <EmployeeCell name={r.name} subtitle={r.subtitle} />,
          },
          {
            title: 'Vai trò trong kỳ',
            key: 'roles',
            width: 180,
            render: (_: unknown, r) =>
              <RoleTagGroup kind="project" roles={r.roles} />,
          },
          {
            title: 'Dự án tham gia',
            key: 'projects',
            render: (_: unknown, r) => (r.projects.length ? r.projects.join(', ') : '—'),
          },
          {
            title: 'Số phiếu',
            dataIndex: 'tickets',
            width: 90,
            align: 'center',
            sorter: (a: Row, b: Row) => a.tickets.length - b.tickets.length,
            render: (_: unknown, r) => <strong className="th-num">{r.tickets.length}</strong>,
          },
          {
            title: 'Nguồn đánh giá',
            key: 'sources',
            render: (_: unknown, r) => (
              <span style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
                {r.sources.map((s) => (
                  <RoleTag key={s} kind="source" role={s} />
                ))}
                {r.missing && <StatusBadge tone="amber" icon={<WarningOutlined />}>{r.missing}</StatusBadge>}
              </span>
            ),
          },
          {
            title: 'Thao tác',
            key: 'actions',
            width: 130,
            render: (_: unknown, r) => (
              <ActionCell name={r.name} primary={{ key: 'view', label: 'Xem chi tiết', onClick: () => setDetail(r) }} />
            ),
          },
        ]}
      />

      <Modal
        centered
        title={detail ? `Phiếu đánh giá của ${detail.name} (${detail.tickets.length})` : ''}
        open={Boolean(detail)}
        onCancel={() => setDetail(null)}
        footer={<Button onClick={() => setDetail(null)}>Đóng</Button>}
        width={1000}
        destroyOnClose
      >
        {detail?.missing && <Alert type="warning" showIcon style={{ marginBottom: 12 }} message={detail.missing} />}
        <DataTable<AssignmentTicket>
          rowKey={(t) => [t.source, t.evaluateeRole, t.evaluatorName, t.startOn, t.projectName, t.allocationPercent].join('|')}
          pagination={false}
          stickyFirst={false}
          dataSource={detail?.tickets ?? []}
          emptyMessage="Chưa có phiếu đánh giá nào."
          columns={[
            {
              title: 'Nguồn',
              dataIndex: 'source',
              width: 150,
              render: (s: string) => <RoleTag kind="source" role={s} />,
            },
            { title: 'Người đánh giá', sorter: sortText((t: AssignmentTicket) => t.evaluatorName), dataIndex: 'evaluatorName' },
            { title: 'Dự án', dataIndex: 'projectName', render: (v: string | null) => v || '—' },
            {
              title: 'Vai trò',
              dataIndex: 'evaluateeRole',
              width: 130,
              render: (v: string | null) => (v ? <RoleTag kind="project" role={v} /> : 'Chung'),
            },
            {
              title: 'Giai đoạn', sorter: sortDate((t: AssignmentTicket) => t.startOn),
              key: 'range',
              width: 200,
              render: (_: unknown, t) => (
                <span style={{ whiteSpace: 'nowrap' }}>
                  <DateCell value={t.startOn} /> → <DateCell value={t.endOn} />
                </span>
              ),
            },
            {
              title: 'Tỷ lệ phân bổ', sorter: sortNumber((t: AssignmentTicket) => t.allocationPercent ?? (t.projectName ? 100 : null)),
              key: 'alloc',
              width: 130,
              align: 'center',
              render: (_: unknown, t) => (t.projectName ? `${t.allocationPercent ?? 100}% (${t.days.toFixed(1)}d)` : `${t.days}d`),
            },
          ]}
        />
      </Modal>
    </>
  );
}
