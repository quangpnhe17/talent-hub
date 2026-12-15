import { mapAntColorToTone, type PillTone } from '@/shared/components/WorkspaceStatusPill';
import { useMemo, useState } from 'react';
import { Select, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { TaskFormModal } from './TaskFormPage';
import { apiRequest } from '@/shared/api/http';
import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, FilterField, ListLayout, PageHeader, PageTabs, ProgressCell, SearchField, SelectFilter, StatusBadge, sortText, sortDate } from '@/shared/list';
import type {
  AssessmentSource,
  AssessmentTaskDto,
  CycleDto,
  GroupedMyTaskParticipantDto,
} from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getCycleStatusMeta, getTaskStatusMeta } from '@/shared/utils/labels';
import { cyclePeriod, findCycle, periodLabel, SOURCE_SHORT_LABEL } from '@/shared/utils/period';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

type RowStatus = 'done' | 'partial' | 'none';

interface PersonRow {
  participantId: string;
  employeeName: string;
  employeeGrade: string;
  sources: AssessmentSource[];
  projects: string[];
  total: number;
  submitted: number;
  pending: number;
  status: RowStatus;
}

const ROW_STATUS: Record<RowStatus, { label: (r: PersonRow) => string; tone: PillTone }> = {
  done: { label: () => 'Đã hoàn thành', tone: 'green' },
  partial: { label: (r) => `Còn ${r.pending} phiếu`, tone: 'amber' },
  none: { label: () => 'Chưa đánh giá', tone: 'neutral' },
};

const isOpenTask = (t: AssessmentTaskDto) => t.status === 'Pending' || t.status === 'Draft';

function toPersonRow(g: GroupedMyTaskParticipantDto): PersonRow | null {
  // Một nhân sự có thể có nhiều phiếu (nhiều dự án / nhiều vai trò): gộp thành một dòng.
  const tasks = g.tasks.filter((t) => t.source !== 'Self');
  if (tasks.length === 0) return null;
  const submitted = tasks.filter((t) => t.status === 'Submitted').length;
  const pending = tasks.filter(isOpenTask).length;
  const started = submitted > 0 || tasks.some((t) => t.status === 'Draft');
  return {
    participantId: g.participantId,
    employeeName: g.employeeName,
    employeeGrade: g.employeeGrade,
    sources: [...new Set(tasks.map((t) => t.source))].sort() as AssessmentSource[],
    projects: [...new Set(tasks.map((t) => t.projectName).filter((p): p is string => Boolean(p)))],
    total: tasks.length,
    submitted,
    pending,
    status: pending === 0 ? 'done' : started ? 'partial' : 'none',
  };
}

export default function MyTasksPage() {
  const defaults = useMemo(
    () => ({ year: '', quarter: '', tab: 'people', q: '', role: '', status: '' }),
    [],
  );
  const [listState, setListState] = useListQueryState('/tasks', defaults);
  const [openParticipantId, setOpenParticipantId] = useState<string>();

  const cyclesQuery = useQuery({
    queryKey: ['my-cycles'],
    queryFn: () => apiRequest<CycleDto[]>('/assessment-tasks/my-cycles'),
    staleTime: 60_000,
  });
  const tasksQuery = useQuery({
    queryKey: ['my-tasks-grouped', 'all'],
    queryFn: () => apiRequest<GroupedMyTaskParticipantDto[]>('/assessment-tasks/my-grouped'),
  });

  const cycles = cyclesQuery.data;
  const groups = tasksQuery.data;

  // Kỳ mặc định: kỳ gần nhất đã mở mà tôi có phiếu; nếu chưa có thì kỳ đã mở gần nhất.
  const defaultPeriod = useMemo(() => {
    const opened = (cycles ?? []).filter((c) => c.status !== 'Draft');
    const mine = new Set((groups ?? []).map((g) => g.cycleId));
    const pick = opened.find((c) => mine.has(c.id)) ?? opened[0];
    if (pick) return cyclePeriod(pick);
    const now = dayjs();
    return { year: now.year(), quarter: Math.floor(now.month() / 3) + 1 };
  }, [cycles, groups]);

  const year = Number(listState.year) || defaultPeriod.year;
  const quarter = Number(listState.quarter) || defaultPeriod.quarter;
  const cycle = findCycle(cycles, year, quarter);
  const years = useMemo(() => {
    const set = new Set((cycles ?? []).map((c) => cyclePeriod(c).year));
    set.add(year);
    return [...set].sort((a, b) => b - a);
  }, [cycles, year]);

  const cycleGroups = useMemo(
    () => (groups ?? []).filter((g) => cycle && g.cycleId === cycle.id),
    [groups, cycle],
  );
  const personRows = useMemo(
    () => cycleGroups.map(toPersonRow).filter((r): r is PersonRow => r !== null),
    [cycleGroups],
  );
  const selfTasks = useMemo(
    () =>
      cycleGroups.flatMap((g) =>
        g.tasks.filter((t) => t.source === 'Self').map((t) => ({ task: t, participantId: g.participantId })),
      ),
    [cycleGroups],
  );

  const q = listState.q.trim().toLowerCase();
  const filteredRows = personRows.filter(
    (r) =>
      (!q || r.employeeName.toLowerCase().includes(q)) &&
      (!listState.role || r.sources.includes(listState.role as AssessmentSource)) &&
      (!listState.status || r.status === listState.status),
  );

  const submissionEnd = cycle ? dayjs(cycle.submissionEnd) : null;
  const daysLeft = submissionEnd ? submissionEnd.diff(dayjs().startOf('day'), 'day') : null;
  const deadlineText =
    cycle?.status !== 'Open' || daysLeft === null
      ? null
      : daysLeft < 0
        ? 'Đã quá hạn nộp'
        : `Còn ${daysLeft} ngày đến hạn nộp`;

  const isLoading = cyclesQuery.isLoading || tasksQuery.isLoading;
  const error = cyclesQuery.error ?? tasksQuery.error;
  const statusMeta = cycle ? getCycleStatusMeta(cycle.status) : null;
  const roleOptions = (['PM', 'TL', 'Mentor', 'Head'] as AssessmentSource[]).map((s) => ({
    value: s,
    label: SOURCE_SHORT_LABEL[s],
  }));
  const refetchAll = () => {
    cyclesQuery.refetch();
    tasksQuery.refetch();
  };

  const emptyPeriod = !isLoading && !error && !cycle;
  const peopleEmpty = emptyPeriod
    ? `Chưa có kỳ đánh giá ${periodLabel(year, quarter)}.`
    : cycle?.status === 'Draft'
      ? 'Kỳ đánh giá chưa mở nên chưa có phiếu nào được giao cho bạn.'
      : personRows.length === 0
        ? 'Bạn không có nhân sự nào cần đánh giá trong kỳ này.'
        : 'Không có nhân sự phù hợp bộ lọc.';

  const peopleColumns: ColumnsType<PersonRow> = [
    { title: 'Nhân sự', sorter: sortText((r) => r.employeeName), dataIndex: 'employeeName', width: 240, render: (_, r) => <EmployeeCell name={r.employeeName} subtitle={r.employeeGrade} /> },
    {
      title: 'Vai trò đánh giá của bạn',
      key: 'sources',
      width: 180,
      render: (_, r) => (
        <Space size={4} wrap>
          {r.sources.map((s) => (
            <StatusBadge key={s} tone="blue">{SOURCE_SHORT_LABEL[s]}</StatusBadge>
          ))}
        </Space>
      ),
    },
    {
      title: 'Dự án',
      key: 'projects',
      render: (_, r) =>
        r.projects.length === 0 ? (
          '—'
        ) : (
          <span title={r.projects.join(', ')}>
            {r.projects[0]}
            {r.projects.length > 1 && <span className="th-cell-sub">+{r.projects.length - 1} dự án khác</span>}
          </span>
        ),
    },
    {
      title: 'Tiến độ',
      key: 'progress',
      width: 190,
      sorter: (a, b) => a.submitted / a.total - b.submitted / b.total,
      render: (_, r) => (
        <>
          <ProgressCell percent={(r.submitted * 100) / r.total} />
          <span className="th-cell-sub">{r.submitted}/{r.total} phiếu đã nộp</span>
        </>
      ),
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 160,
      align: 'center',
      render: (_, r) => <StatusBadge tone={ROW_STATUS[r.status].tone}>{ROW_STATUS[r.status].label(r)}</StatusBadge>,
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 90,
      render: (_, r) => (
        <ActionCell
          name={r.employeeName}
          testId={`open-participant-tasks-${r.participantId}`}
          primary={{ key: 'open', label: r.pending > 0 ? 'Đánh giá' : 'Xem chi tiết', onClick: () => setOpenParticipantId(r.participantId) }}
        />
      ),
    },
  ];

  type SelfRow = { task: AssessmentTaskDto; participantId: string };
  const selfColumns: ColumnsType<SelfRow> = [
    { title: 'Kỳ đánh giá', key: 'period', width: 160, render: () => periodLabel(year, quarter) },
    { title: 'Hạn nộp', sorter: sortDate((r) => r.task.submissionEnd), key: 'submissionEnd', width: 140, align: 'center', render: (_, r) => <DateCell value={r.task.submissionEnd} /> },
    { title: 'Đã nộp lúc', sorter: sortDate((r) => r.task.submittedAt), key: 'submittedAt', width: 140, align: 'center', render: (_, r) => <DateCell value={r.task.submittedAt} /> },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 160,
      align: 'center',
      render: (_, r) => {
        const meta = getTaskStatusMeta(r.task.status);
        return <StatusBadge tone={mapAntColorToTone(meta.color)}>{meta.label}</StatusBadge>;
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 90,
      render: (_, r) => (
        <ActionCell
          name="Phiếu tự đánh giá"
          primary={{ key: 'open', label: isOpenTask(r.task) ? 'Làm phiếu tự đánh giá' : 'Xem phiếu', onClick: () => setOpenParticipantId(r.participantId) }}
        />
      ),
    },
  ];

  const tabKey = listState.tab === 'self' ? 'self' : 'people';
  const periodFilters = (
    <>
      <FilterField label="Năm">
        <Select
          value={year}
          style={{ width: 110 }}
          onChange={(y) => setListState({ year: String(y), quarter: String(quarter), q: '', role: '', status: '' })}
          options={years.map((y) => ({ value: y, label: String(y) }))}
        />
      </FilterField>
      <FilterField label="Kỳ đánh giá">
        <Select
          value={quarter}
          style={{ width: 120 }}
          onChange={(qt) => setListState({ year: String(year), quarter: String(qt), q: '', role: '', status: '' })}
          options={[1, 2, 3, 4].map((qt) => ({ value: qt, label: `Q${qt}` }))}
        />
      </FilterField>
    </>
  );

  return (
    <ListLayout>
      <PageHeader
        breadcrumbs={[{ label: 'Đánh giá' }, { label: 'Nhiệm vụ đánh giá' }]}
        title="Nhiệm vụ đánh giá"
        subtitle={
          cycle && statusMeta ? (
            <>
              Kỳ {periodLabel(year, quarter)} ({statusMeta.label}) · Quan sát {formatDate(cycle.observationStart)} – {formatDate(cycle.observationEnd)} · Hạn nộp {formatDate(cycle.submissionEnd)}
              {deadlineText ? ' · ' + deadlineText : ''}
            </>
          ) : (
            'Quản lý các phiếu đánh giá của bạn trong từng kỳ.'
          )
        }
      />

      <PageTabs
        activeKey={tabKey}
        onChange={(tab) => setListState({ tab })}
        items={[
          { key: 'people', label: 'Nhân sự cần đánh giá', count: personRows.length },
          { key: 'self', label: 'Tự đánh giá', count: selfTasks.length },
        ]}
      />

      {tabKey === 'self' ? (
        <>
          <FilterBar>{periodFilters}</FilterBar>
          <DataTable<SelfRow>
            rowKey={(r) => r.task.id}
            unit="phiếu"
            columns={selfColumns}
            dataSource={selfTasks}
            loading={isLoading}
            error={error}
            retry={refetchAll}
            emptyMessage={emptyPeriod ? `Chưa có kỳ đánh giá ${periodLabel(year, quarter)}.` : 'Bạn chưa có phiếu tự đánh giá trong kỳ này.'}
          />
        </>
      ) : (
        <>
          <FilterBar
            onReset={() => setListState({ q: '', role: '', status: '' })}
            dirty={Boolean(listState.q || listState.role || listState.status)}
          >
            {periodFilters}
            <SearchField value={listState.q} onChange={(v) => setListState({ q: v })} placeholder="Tìm theo tên nhân sự..." />
            <SelectFilter label="Vai trò đánh giá" value={listState.role} onChange={(v) => setListState({ role: v })} options={roleOptions} />
            <SelectFilter
              label="Trạng thái"
              value={listState.status}
              onChange={(v) => setListState({ status: v })}
              options={[
                { value: 'none', label: 'Chưa đánh giá' },
                { value: 'partial', label: 'Còn phiếu' },
                { value: 'done', label: 'Đã hoàn thành' },
              ]}
            />
          </FilterBar>
          <DataTable<PersonRow>
            rowKey="participantId"
            unit="nhân sự"
            columns={peopleColumns}
            dataSource={filteredRows}
            loading={isLoading}
            error={error}
            retry={refetchAll}
            emptyMessage={peopleEmpty}
          />
        </>
      )}
      <TaskFormModal participantId={openParticipantId} onClose={() => setOpenParticipantId(undefined)} />
    </ListLayout>
  );
}
