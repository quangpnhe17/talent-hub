import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, ProgressCell, FilterField, SearchField, SelectFilter, StatusBadge, type StatusTone, sortText, sortDate, sortNumber } from '@/shared/list';
import { useState } from 'react';
import { Button, Modal, Tabs, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import TaskScoreModal from '@/shared/components/TaskScoreModal';
import {
  TeamOutlined,
  CheckCircleOutlined,
  HourglassOutlined,
  ExclamationCircleOutlined,
  SendOutlined,
} from '@ant-design/icons';
import type { AssessmentTaskDetailDto, AssessmentTaskDto as Task, CycleProgressDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getTaskStatusMeta } from '@/shared/utils/labels';
import { RoleTag, roleCode } from '@/shared/components/RoleTag';
import './hrbp-tasks.css';

import { roles, normalize, taskProgress } from './taskProgress';
const states = {
  done: 'Đã hoàn thành',
  pending: 'Chưa hoàn thành',
  late: 'Quá hạn',
  Waived: 'Miễn trừ',
  Superseded: 'Đã thay thế',
};
const tones: Record<keyof typeof states, StatusTone> = { done: 'green', pending: 'blue', late: 'red', Waived: 'neutral', Superseded: 'neutral' };
const icons = {
  done: <CheckCircleOutlined />,
  pending: <HourglassOutlined />,
  late: <ExclamationCircleOutlined />,
  Waived: null,
  Superseded: null,
};

type Person = { employeeId: string; all: Task[]; head: Task; total: number; done: number; late: number; projects: string[] };
// Tab theo nguồn: chỉ hiện nguồn nhân sự này thực sự có phiếu.
const tabSources = (all: Task[]) => (['Self', 'TL', 'PM', 'Mentor', 'Head'] as const).filter((s) => all.some((t) => t.source === s));
function taskView(t: Task, d: AssessmentTaskDetailDto, statusLabel: string, statusTone: StatusTone) {
  const resp = d.response;
  return {
    sourceLabel: <RoleTag kind="source" role={t.source} />, evaluatorName: t.evaluatorName,
    evaluateeLabel: t.employeeName + ' (' + t.employeeCode + ')', evaluateeGrade: t.employeeGrade,
    project: t.projectName, projectRole: t.evaluateeRole ? <RoleTag kind="project" role={t.evaluateeRole} /> : null, allocationPercent: t.allocationPercent,
    period: formatDate(t.effectiveStartOn) + ' – ' + formatDate(t.effectiveEndOn), total: d.canViewPrivateResponse ? (resp?.scores ?? []).reduce((a, x, _i, arr) => a + x.score * (d.template.criteria.find((c) => c.id === x.criterionId)?.weight ?? 1 / arr.length), 0) : null,
    statusLabel, statusTone, comment: resp?.comment, evidenceLinks: resp?.evidenceLinks,
    restricted: !d.canViewPrivateResponse,
    criteria: (resp?.scores ?? []).flatMap((sc) => {
      const c = d.template.criteria.find((x) => x.id === sc.criterionId);
      return c ? [{ key: c.id, label: c.label, weight: c.weight, score: sc.score, comment: sc.comment }] : [];
    }),
  };
}
function PersonHead({ all, cycleName, cycleDates }: { all: Task[]; cycleName: string; cycleDates: string }) {
  const { active, done, percent, state } = taskProgress(all);
  const late = active.filter((t) => state(t) === 'late').length;
  const h = all[0];
  return (
    <div className="ht-phead">
      <EmployeeCell name={h.employeeName} subtitle={h.employeeCode + ' · ' + h.employeeGrade} />
      <div><small>Kỳ đánh giá</small><b>{cycleName}</b><small>{cycleDates}</small></div>
      <div className="ht-pstat"><small>Tổng phiếu</small><b>{active.length}</b></div>
      <div className="ht-pstat ok"><small>Đã nộp</small><b>{done}</b></div>
      <div className="ht-pstat bad"><small>Quá hạn</small><b>{late}</b></div>
      <div className="ht-pprog"><small>Tiến độ đánh giá</small><ProgressCell percent={percent} overdue={late > 0} /></div>
    </div>
  );
}
const options = (values: Record<string, string>) =>
  Object.entries(values).map(([value, label]) => ({ value, label }));

export default function HrbpTasks({
  data: { cycle, tasks },
  action,
  canManage,
  busy,
  onReplace,
  onWaive,
}: {
  canManage: boolean;
  action: string | null;
  /** Đang mở hộp thoại thay người/miễn trừ: ẩn popup để không lồng popup. */
  busy?: boolean;
  data: CycleProgressDto;
  onReplace: (task: Task) => void;
  onWaive: (task: Task) => void;
}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    role: '',
    status:
      action === 'late'
        ? 'late'
        : canManage && action === 'manage'
          ? 'manageable'
          : action === 'draft'
            ? 'draft'
            : action === 'remind'
              ? 'pending'
              : '',
    project: '',
  });
  const [detailId, setDetailId] = useState<string>();
  const [ticket, setTicket] = useState<Task>();
  const ticketQ = useQuery({ queryKey: ['assessment-task', ticket?.id], queryFn: () => apiRequest<AssessmentTaskDetailDto>('/assessment-tasks/' + ticket!.id), enabled: !!ticket });
  const [remind, setRemind] = useState(action === 'remind' && canManage);
  const { active, done, pending, percent, state } = taskProgress(tasks);
  const metrics = [
    { label: 'Tổng phiếu', count: active.length, icon: <TeamOutlined />, key: 'total' },
    { label: states.done, count: done, icon: icons.done, key: 'done' },
    { label: states.pending, count: pending, icon: icons.pending, key: 'pending' },
    { label: states.late, count: active.filter((t) => state(t) === 'late').length, icon: icons.late, key: 'late' },
  ];
  const projects = new Map(tasks.map((t) => [t.projectId ?? 'none', t.projectName ?? 'Không có dự án']));
  const term = normalize(query.trim());
  const rows = tasks.filter((t) => {
    const status = state(t);
    return (
      (filters.status
        ? (filters.status === 'manageable' && t.source !== 'Self' && ['Pending', 'Draft'].includes(t.status)) ||
          (filters.status === 'draft' && t.status === 'Draft' && status !== 'late') ||
          status === filters.status ||
          (filters.status === 'pending' && status === 'late')
        : status !== 'Waived' && status !== 'Superseded') &&
      (!filters.role || filters.role === t.source) &&
      (!filters.project || filters.project === (t.projectId ?? 'none')) &&
      normalize([t.employeeCode, t.employeeName, t.evaluatorName].join(' ')).includes(term)
    );
  });
  // Nhóm theo nhân sự: dòng nào còn ít nhất 1 phiếu khớp bộ lọc; tiến độ tính trên toàn bộ phiếu được tính của người đó.
  const byEmp = new Map<string, Task[]>();
  tasks.forEach((t) => byEmp.set(t.employeeId, [...(byEmp.get(t.employeeId) ?? []), t]));
  const groups: Person[] = [...new Set(rows.map((t) => t.employeeId))].map((id) => {
    const all = byEmp.get(id)!;
    const act = all.filter((t) => t.status !== 'Waived' && t.status !== 'Superseded');
    return {
      employeeId: id, all, head: all[0], total: act.length,
      done: act.filter((t) => t.status === 'Submitted').length,
      late: act.filter((t) => state(t) === 'late').length,
      projects: [...new Set(act.map((t) => t.projectName).filter(Boolean))] as string[],
    };
  });
  const detail = groups.find((p) => p.employeeId === detailId) ?? [...byEmp.entries()].filter(([id]) => id === detailId).map(([, all]) => ({ all, head: all[0] }))[0];
  const outstanding = rows.filter((t) => t.status === 'Pending' || t.status === 'Draft');
  const people = [...new Map(outstanding.map((t) => [t.evaluatorId, t.evaluatorName])).values()];
  const setFilter = (key: keyof typeof filters) => (value: string) => setFilters((f) => ({ ...f, [key]: value }));
  const pristine = { role: '', status: '', project: '' };
  const dirty = Boolean(query || filters.role || filters.status || filters.project);
  return (
    <div className="hr-tasks">
      <div className="ht-stats">
        <div className="ht-summary">
          <div className="ht-ring" style={{ background: 'conic-gradient(#086dff ' + percent + '%,#e4ecfa 0)' }}>
            <div>
              <strong>{percent}%</strong>
              {done} / {active.length}
              <br />
              phiếu
            </div>
          </div>
          <div>
            <h3>Tình trạng phiếu đánh giá</h3>
            <div>
              <i />
              Đã hoàn thành{' '}
              <b>
                {done} ({percent}%)
              </b>
            </div>
            <div>
              <i />
              Chưa hoàn thành{' '}
              <b>
                {pending} ({active.length ? 100 - percent : 0}%)
              </b>
            </div>
          </div>
        </div>
        {metrics.map((m) => (
          <div className={'ht-metric ' + m.key} key={m.key}>
            {m.icon}
            <div>
              {m.label}
              <strong>{m.count}</strong>
            </div>
          </div>
        ))}
      </div>
      <FilterBar onReset={() => { setQuery(''); setFilters(pristine); }} dirty={dirty}>
        <SearchField value={query} onChange={setQuery} placeholder="Tìm theo nhân viên, người đánh giá..." />
        <SelectFilter label="Vai trò đánh giá" value={filters.role} onChange={setFilter('role')} options={Object.keys(roles).map((k) => ({ value: k, label: roleCode('source', k) }))} />
        <SelectFilter
          label="Trạng thái"
          allLabel="Phiếu được tính"
          value={filters.status}
          onChange={setFilter('status')}
          options={options({
            ...states,
            draft: 'Đang lưu nháp',
            ...(canManage ? { manageable: 'Có thể thay người' } : {}),
          })}
        />
        <SelectFilter label="Dự án" width={200} value={filters.project} onChange={setFilter('project')} options={options(Object.fromEntries(projects))} />
        {canManage && (
          <FilterField>
            <Button icon={<SendOutlined />} disabled={!outstanding.length} onClick={() => setRemind(true)}>
              Soạn nhắc nhở ({outstanding.length})
            </Button>
          </FilterField>
        )}
      </FilterBar>
      <DataTable<Person>
        rowKey="employeeId"
        unit="nhân sự"
        scroll={{ x: undefined }}
        tableLayout="fixed"
        dataSource={groups}
        emptyMessage="Không có phiếu đánh giá nào khớp bộ lọc."
        emptyHint='Thử đổi bộ lọc hoặc bấm "Đặt lại".'
        columns={[
          { title: 'Nhân sự', key: 'emp', width: '28%', sorter: (a, b) => a.head.employeeName.localeCompare(b.head.employeeName, 'vi'), render: (_, p) => <EmployeeCell name={p.head.employeeName} subtitle={p.head.employeeCode + ' · ' + p.head.employeeGrade} /> },
          { title: 'Dự án', key: 'projects', width: '18%', render: (_, p) => (p.projects.length > 1 ? p.projects.length + ' dự án' : p.projects[0] ?? '—') },
          { title: 'Tiến độ', key: 'progress', width: '22%', sorter: (a, b) => a.done / (a.total || 1) - b.done / (b.total || 1), render: (_, p) => <div className="ht-prog"><span className="th-num">{p.done}/{p.total}</span><ProgressCell percent={p.total ? (100 * p.done) / p.total : 0} overdue={p.late > 0} /></div> },
          { title: 'Chưa nộp', key: 'pending', width: '10%', align: 'center', sorter: (a, b) => a.total - a.done - (b.total - b.done), render: (_, p) => <span className="th-num">{p.total - p.done}</span> },
          { title: 'Trạng thái', key: 'state', width: '14%', align: 'center', render: (_, p) => (p.total === 0 ? <StatusBadge>Không có phiếu</StatusBadge> : p.late ? <StatusBadge tone="red" icon={icons.late}>Quá hạn</StatusBadge> : p.done < p.total ? <StatusBadge tone="blue" icon={icons.pending}>Chưa đủ phiếu</StatusBadge> : <StatusBadge tone="green" icon={icons.done}>Đủ phiếu</StatusBadge>) },
          { title: 'Thao tác', key: 'actions', fixed: false, width: '8%', render: (_, p) => <ActionCell name={p.head.employeeName} primary={{ key: 'view', label: 'Xem chi tiết', onClick: () => setDetailId(p.employeeId) }} /> },
        ]}
      />
      <Modal open={!!detail && !busy && !ticket} title={detail ? 'Chi tiết phiếu đánh giá — ' + detail.head.employeeName + ' (' + detail.head.employeeCode + ')' : ''} footer={null} centered width={1100} destroyOnClose onCancel={() => setDetailId(undefined)}>
        {detail && <PersonHead all={detail.all} cycleName={cycle.name} cycleDates={formatDate(cycle.observationStart) + ' – ' + formatDate(cycle.observationEnd)} />}
        {detail && (
          <Tabs
            items={[null, ...tabSources(detail.all)].map((src) => {
              const list = src ? detail.all.filter((t) => t.source === src) : detail.all;
              return {
                key: src ?? 'all',
                label: <>{src ? <RoleTag kind="source" role={src} /> : 'Tất cả'} ({list.length})</>,
                children: (
                  <DataTable<Task>
                    rowKey="id"
                    pagination={false}
                    stickyFirst={false}
                    dataSource={list}
                    scroll={{ x: undefined, y: 'calc(85vh - 380px)' }}
                    tableLayout="fixed"
                    columns={[
                      { title: 'Nguồn đánh giá', key: 'src', width: '12%', render: (_, t) => <RoleTag kind="source" role={t.source} /> },
                      { title: 'Người đánh giá', sorter: sortText((r) => r.evaluatorName), dataIndex: 'evaluatorName', width: '14%' },
                      { title: 'Vai trò', key: 'prole', width: '10%', render: (_, t) => (t.evaluateeRole ? <RoleTag kind="project" role={t.evaluateeRole} /> : '—') },
                      { title: 'Dự án', dataIndex: 'projectName', width: '13%', render: (_, t) => t.projectName || '—' },
                      { title: 'Giai đoạn', sorter: sortDate((r) => r.effectiveStartOn), key: 'period', width: '16%', render: (_, t) => formatDate(t.effectiveStartOn) + ' – ' + formatDate(t.effectiveEndOn) },
                      { title: 'Phân bổ', sorter: sortNumber((r) => r.allocationPercent), key: 'alloc', width: '6%', align: 'center', render: (_, t) => (t.allocationPercent != null ? t.allocationPercent + '%' : '—') },
                      { title: 'Trạng thái', key: 'state', width: '10%', align: 'center', render: (_, t) => <><StatusBadge tone={tones[state(t)]}>{state(t) === 'done' ? 'Đã nộp' : states[state(t)]}</StatusBadge>{(t.waiverReason || t.replacementReason) && <small className="ht-reason">{t.waiverReason || t.replacementReason}</small>}</> },
                      { title: 'Ngày nộp', sorter: sortDate((r) => r.submittedAt), dataIndex: 'submittedAt', width: '12%', align: 'center', render: (v: string | null) => <span style={{ whiteSpace: 'nowrap' }}><DateCell value={v} /></span> },
                      {
                        title: 'Thao tác',
                        key: 'actions',
                       
                        render: (_, t) => <ActionCell name={t.evaluatorName} primary={{ key: 'view', label: 'Xem phiếu', onClick: () => setTicket(t) }} more={canManage && t.source !== 'Self' && ['Pending', 'Draft'].includes(t.status) ? [{ key: 'replace', label: 'Thay người đánh giá', onClick: () => onReplace(t) }, { key: 'waive', label: 'Miễn trừ', danger: true, onClick: () => onWaive(t) }] : undefined} />,
                      },
                    ]}
                  />
                ),
              };
            })}
          />
        )}
      </Modal>
      <TaskScoreModal
        open={!!ticket && !busy}
        onClose={() => setTicket(undefined)}
        onBack={() => setTicket(undefined)}
        loading={ticketQ.isLoading}
        error={ticketQ.isError}
        view={ticket && ticketQ.data && taskView(ticket, ticketQ.data, getTaskStatusMeta(ticket.status).label, tones[state(ticket)])}
      />
      <Modal title="Soạn nhắc nhở" open={remind} footer={null} onCancel={() => setRemind(false)}>
        <p>
          Sao chép lời nhắc để gửi cho {people.length} người đánh giá có phiếu chưa nộp trong danh sách đang lọc.
        </p>
        <Typography.Paragraph copyable>{people.join(', ')}</Typography.Paragraph>
        <Typography.Paragraph copyable>
          Vui lòng hoàn thành các phiếu còn lại của kỳ {cycle.name}. Hạn nộp {formatDate(cycle.submissionEnd)}.
        </Typography.Paragraph>
      </Modal>
    </div>
  );
}
