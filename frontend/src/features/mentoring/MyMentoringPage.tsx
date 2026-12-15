import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { ColumnsType } from 'antd/es/table';
import { useAuth } from '@/app/AuthContext';
import { apiRequest } from '@/shared/api/http';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import { mapAntColorToTone, type PillTone } from '@/shared/components/WorkspaceStatusPill';
import { ActionCell, DataTable, DateCell, EmployeeCell, EmptyState, ErrorState, FilterBar, ListLayout, LoadingState, PageHeader, PageTabs, ProgressCell, SearchField, SelectFilter, StatusBadge, sortText, sortNumber, sortDate } from '@/shared/list';
import type {
  MentorAssignmentDetailDto,
  MentorAssignmentDto,
  MentoringGoalBriefDto,
  MyMenteeRowDto,
  MyMenteeStatus,
  PagedResult,
} from '@/shared/types/api';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { getGoalStatusMeta, getMentorFocusMeta } from '@/shared/utils/labels';
import './mentoring.css';

const STATUS_META: Record<MyMenteeStatus, { label: string; tone: PillTone }> = {
  NoGoal: { label: 'Chưa có mục tiêu', tone: 'neutral' },
  InProgress: { label: 'Đang thực hiện', tone: 'blue' },
  Completed: { label: 'Hoàn thành', tone: 'green' },
  Overdue: { label: 'Quá hạn', tone: 'red' },
};

export default function MyMentoringPage() {
  const { user } = useAuth();
  const caps = user!.capabilities;
  const [tab, setTab] = useState<'mentees' | 'mentor'>(caps.isCurrentMentor || !caps.isCurrentMentee ? 'mentees' : 'mentor');

  const tabs = [
    ...(caps.isCurrentMentor ? [{ key: 'mentees', label: 'Nhân sự tôi hướng dẫn' }] : []),
    ...(caps.isCurrentMentee ? [{ key: 'mentor', label: 'Người hướng dẫn của tôi' }] : []),
  ];
  const activeKey = tabs.some((t) => t.key === tab) ? tab : tabs[0]?.key;

  return (
    <ListLayout>
      <PageHeader
        breadcrumbs={[{ label: 'Phối hợp' }, { label: 'Hướng dẫn (Mentoring)' }]}
        title="Hướng dẫn nhân sự"
        subtitle="Đồng hành cùng nhân sự trong quá trình phát triển năng lực."
      />
      {tabs.length === 0 ? (
        <EmptyState message="Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn." hint="HRBP sẽ phân công khi có nhu cầu." />
      ) : (
        <>
          {tabs.length > 1 && <PageTabs activeKey={activeKey} onChange={(k) => setTab(k as 'mentees' | 'mentor')} items={tabs} />}
          {activeKey === 'mentees' ? <MyMentees /> : <div className="th-scroll-body"><MyMentor /></div>}
        </>
      )}
    </ListLayout>
  );
}

function MyMentees() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string>('');
  const [competency, setCompetency] = useState<string>('');

  const query = useQuery({
    queryKey: ['mentor-assignments', 'my-mentees'],
    queryFn: () => apiRequest<MyMenteeRowDto[]>('/mentor-assignments/my-mentees'),
  });
  const rows = useMemo(() => query.data ?? [], [query.data]);

  const competencies = useMemo(
    () => [...new Set(rows.flatMap((r) => r.goals).map((g) => g.competency).filter((c): c is string => Boolean(c)))].sort((a, b) => a.localeCompare(b, 'vi')),
    [rows],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!needle || r.fullName.toLowerCase().includes(needle)) &&
        (!status || r.status === status) &&
        (!competency || r.goals.some((g) => g.competency === competency)),
    );
  }, [rows, q, status, competency]);

  const columns: ColumnsType<MyMenteeRowDto> = [
    { title: 'Mentee', sorter: sortText((r) => r.fullName), dataIndex: 'fullName', width: 260, render: (_, r) => <EmployeeCell name={r.fullName} subtitle={`${r.title} · ${r.grade}`} /> },
    { title: 'Định hướng phát triển', dataIndex: 'careerDirection', render: (v?: string | null) => v || <span className="th-muted">Chưa có</span> },
    { title: 'Số mục tiêu', sorter: sortNumber((r) => r.goalCount), dataIndex: 'goalCount', width: 110, align: 'center', render: (n: number) => <span className="th-num">{n}</span> },
    {
      title: 'Tiến độ hoàn thành', sorter: sortNumber((r) => (r.goalCount ? r.completedGoalCount / r.goalCount : 0)),
      dataIndex: 'completedGoalCount',
      width: 200,
      render: (_, r) => (r.goalCount === 0 ? <span className="th-muted">—</span> : <ProgressCell percent={(r.completedGoalCount * 100) / r.goalCount} overdue={r.overdueGoalCount > 0} />),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 160,
      align: 'center',
      render: (s: MyMenteeStatus) => <StatusBadge tone={STATUS_META[s].tone}>{STATUS_META[s].label}</StatusBadge>,
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 130,
      render: (_, r) => <ActionCell name={r.fullName} primary={{ key: 'view', label: 'Xem chi tiết', to: `/mentoring/${r.assignmentId}` }} />,
    },
  ];

  return (
    <>
      <FilterBar
        onReset={() => { setQ(''); setStatus(''); setCompetency(''); }}
        dirty={Boolean(q || status || competency)}
      >
        <SearchField value={q} onChange={setQ} placeholder="Tìm theo tên Mentee..." />
        <SelectFilter
          label="Trạng thái"
          value={status}
          onChange={setStatus}
          options={(Object.keys(STATUS_META) as MyMenteeStatus[]).map((k) => ({ value: k, label: STATUS_META[k].label }))}
        />
        <SelectFilter label="Năng lực" width={240} value={competency} onChange={setCompetency} options={competencies.map((c) => ({ value: c, label: c }))} />
      </FilterBar>

      <DataTable<MyMenteeRowDto>
        rowKey="assignmentId"
        unit="Mentee"
        columns={columns}
        dataSource={filtered}
        loading={query.isLoading}
        error={query.error}
        retry={() => query.refetch()}
        emptyMessage={rows.length === 0 ? 'Bạn chưa hướng dẫn Mentee nào.' : 'Không có Mentee phù hợp bộ lọc.'}
        emptyHint={rows.length === 0 ? 'HRBP sẽ phân công Mentee cho bạn khi có nhu cầu.' : undefined}
      />
    </>
  );
}

function MyMentor() {
  const { user } = useAuth();
  const list = useQuery({
    queryKey: ['mentor-assignments', 'as-mentee', user?.employeeId],
    queryFn: () => apiRequest<PagedResult<MentorAssignmentDto>>(`/mentor-assignments?menteeId=${user!.employeeId}&pageSize=50`),
  });
  const current = list.data?.items.find((a) => a.isActive);
  const past = (list.data?.items ?? []).filter((a) => !a.isActive);

  const detail = useQuery({
    queryKey: ['mentor-assignment', current?.id],
    queryFn: () => apiRequest<MentorAssignmentDetailDto>(`/mentor-assignments/${current!.id}`),
    enabled: Boolean(current),
  });

  if (list.isLoading || (current && detail.isLoading)) return <LoadingState />;
  if (list.isError) return <ErrorState error={list.error} message="Không thể tải thông tin người hướng dẫn." retry={() => list.refetch()} />;
  if (!current) return <EmptyState message="Bạn chưa được phân công người hướng dẫn." hint="HRBP sẽ phân công khi có nhu cầu." />;

  const d = detail.data;
  return (
    <div className="th-mymentor">
      <section className="th-panel">
        <div className="th-mymentor-head">
          <WorkspaceAvatar className="th-avatar-circle" name={current.mentorName} tone={0} />
          <div>
            <h2>{current.mentorName}</h2>
            <small>Hướng dẫn bạn từ {formatDate(current.startOn)}{current.endOn ? ` đến ${formatDate(current.endOn)}` : ''}</small>
          </div>
        </div>
        <dl className="th-kv">
          <dt>Lĩnh vực hướng dẫn</dt>
          <dd>{getMentorFocusMeta(current.mentorFocusArea).label}</dd>
          <dt>Chuyên môn</dt>
          <dd>{current.mentorExpertise || '—'}</dd>
          <dt>Mục tiêu hướng dẫn</dt>
          <dd>{current.reason || '—'}</dd>
        </dl>
      </section>

      <section className="th-panel">
        <div className="th-panel-header">
          <h2>Mục tiêu phát triển của tôi ({d?.goals.length ?? 0})</h2>
          <Link to="/goals">Xem tất cả mục tiêu</Link>
        </div>
        <DataTable<MentoringGoalBriefDto>
          rowKey="id"
          unit="mục tiêu"
          dataSource={d?.goals ?? []}
          emptyMessage="Bạn chưa có mục tiêu phát triển nào."
          columns={[
            { title: 'Năng lực cần phát triển', sorter: sortText((r) => r.competency), dataIndex: 'competency', width: 280, render: (_, g) => g.competency || g.title },
            { title: 'Hạn hoàn thành', sorter: sortDate((r) => r.dueOn), dataIndex: 'dueOn', width: 140, align: 'center', render: (v: string) => <DateCell value={v} /> },
            { title: 'Tiến độ', sorter: sortNumber((r) => r.progress), dataIndex: 'progress', width: 170, render: (p: number, g) => <ProgressCell percent={p} overdue={g.isOverdue && g.status !== 'Completed'} /> },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              width: 160,
              align: 'center',
              render: (st: string, g) => {
                const meta = getGoalStatusMeta(st);
                return <StatusBadge tone={g.isOverdue ? 'red' : mapAntColorToTone(meta.color)}>{g.isOverdue ? 'Quá hạn' : meta.label}</StatusBadge>;
              },
            },
            { title: 'Thao tác', key: 'actions', width: 130, render: (_, g) => <ActionCell name={g.competency || g.title} primary={{ key: 'view', label: 'Xem chi tiết', to: `/goals/${g.id}` }} /> },
          ]}
        />
      </section>

      <section className="th-panel">
        <div className="th-panel-header"><h2>Góp ý từ người hướng dẫn ({d?.feedbacks.length ?? 0})</h2></div>
        {d && d.feedbacks.length > 0 ? (
          <ul className="th-feedback-list">
            {d.feedbacks.map((f) => (
              <li key={f.id}>
                <div><b>{f.authorName}</b> <small>{formatDateTime(f.createdAt)}</small>{f.goalTitle && <small> · {f.goalTitle}</small>}</div>
                <p>{f.content}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="th-muted">Chưa có góp ý nào.</p>
        )}
      </section>

      {past.length > 0 && (
        <section className="th-panel">
          <div className="th-panel-header"><h2>Người hướng dẫn trước đây</h2></div>
          <ul className="th-feedback-list">
            {past.map((a) => (
              <li key={a.id}>
                <b>{a.mentorName}</b> <small>{formatDate(a.startOn)} – {a.endOn ? formatDate(a.endOn) : '—'}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
