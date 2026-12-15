import { DataTable, EmployeeCell, FilterBar, PageTabs, ProgressCell, SearchField, SelectFilter, sortNumber, sortText } from '@/shared/list';
import { RoleTag } from '@/shared/components/RoleTag';
import { useState } from 'react';
import { Button, Progress } from 'antd';
import {
  TeamOutlined,
  UserOutlined,
  ProjectOutlined,
  ReadOutlined,
  WarningOutlined,
  ThunderboltOutlined,
  RightOutlined,
  SendOutlined,
  SyncOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import type { CycleProgressDto, ParticipantProgressDto } from '@/shared/types/api';
import { roles, normalize, taskProgress } from './taskProgress';
import './hrbp-progress.css';

type Row = { id: string; name: string; code?: string; grade?: string; total: number; done: number; person?: ParticipantProgressDto };
const ratio = (done: number, total: number) => (total ? Math.round((done * 100) / total) : 0);
const missingMentor = (p: ParticipantProgressDto) => !p.expectedMentorDays;
const missingProject = (p: ParticipantProgressDto) =>
  !p.expectedPmDays && !p.expectedTlDays && !(p.expectedHeadEffortDays ?? 0);
const roleIcons = {
  PM: <TeamOutlined />,
  TL: <ProjectOutlined />,
  Head: <TeamOutlined />,
  Mentor: <ReadOutlined />,
  Self: <UserOutlined />,
};

export default function HrbpProgress({
  canManage,
  data,
  loading,
  refresh,
  openTasks,
}: {
  canManage: boolean;
  data: CycleProgressDto;
  loading: boolean;
  refresh: () => void;
  openTasks: (action: string) => void;
}) {
  const [people, setPeople] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const { active, done, pending, percent, state } = taskProgress(data.tasks);
  const groups = new Map<string, Row>();
  const grades = new Map(data.tasks.map((t) => [t.participantId, t.employeeGrade]));
  if (people)
    for (const person of data.participants)
      groups.set(person.participantId, {
        id: person.participantId,
        name: person.employeeName,
        code: person.employeeCode,
        grade: grades.get(person.participantId),
        total: 0,
        done: 0,
        person,
      });
  for (const t of active) {
    const id = people ? t.participantId : (t.projectId ?? 'none');
    const row = groups.get(id) ?? {
      id,
      name: people ? t.employeeName : (t.projectName ?? 'Không gắn dự án'),
      done: 0,
      total: 0,
    };
    row.total++;
    if (t.status === 'Submitted') row.done++;
    groups.set(id, row);
  }
  const term = normalize(search.trim());
  const rows = [...groups.values()].filter((r) => {
    if (!normalize(r.name + ' ' + (r.code ?? '')).includes(term)) return false;
    if (status === 'mentor') return r.person && missingMentor(r.person);
    if (status === 'project') return r.person && missingProject(r.person);
    const complete = r.total > 0 && r.done === r.total;
    return !status || (status === 'done' ? complete : !complete);
  });
  const switchView = (employees: boolean, filter = '') => {
    setPeople(employees);
    setSearch('');
    setStatus(filter);
  };
  const issues = [
    {
      label: 'Phiếu đánh giá quá hạn',
      count: active.filter((t) => state(t) === 'late').length,
      icon: <TeamOutlined />,
      click: () => openTasks('late'),
    },
    {
      label: 'Nhân sự thiếu dữ liệu Mentor',
      count: data.participants.filter(missingMentor).length,
      icon: <ReadOutlined />,
      click: () => switchView(true, 'mentor'),
    },
    {
      label: 'Nhân sự thiếu dữ liệu PM và TL',
      count: data.participants.filter(missingProject).length,
      icon: <ProjectOutlined />,
      click: () => switchView(true, 'project'),
    },
    {
      label: 'Phiếu đang lưu nháp',
      count: active.filter((t) => t.status === 'Draft' && state(t) !== 'late').length,
      icon: <FileTextOutlined />,
      click: () => openTasks('draft'),
    },
  ];
  const open = canManage;
  const label = people ? 'nhân sự' : 'dự án';
  return (
    <div className="hp">
      <div className="hp-layout">
        <div className="hp-left">
          <div className="hp-top">
            <section>
              <h2>Tiến độ tổng thể</h2>
              <div className="hp-overall">
                <div
                  className="hp-ring"
                  style={{ background: 'conic-gradient(#066aff ' + percent + '%, #e4ebfa 0)' }}
                >
                  <div>
                    <b>{percent}%</b>
                    {done} / {active.length}
                    <br />
                    phiếu
                  </div>
                </div>
                <div className="hp-legend">
                  <div>
                    Đã hoàn thành{' '}
                    <b>
                      {done} ({percent}%)
                    </b>
                  </div>
                  <div>
                    Chưa hoàn thành{' '}
                    <b>
                      {pending} ({active.length ? 100 - percent : 0}%)
                    </b>
                  </div>
                </div>
              </div>
            </section>
            <section>
              <h2>Tiến độ theo vai trò</h2>
              {(Object.keys(roles) as (keyof typeof roles)[]).map((key) => {
                const tasks = active.filter((t) => t.source === key);
                const submitted = tasks.filter((t) => t.status === 'Submitted').length;
                const value = ratio(submitted, tasks.length);
                return (
                  <div className="hp-role" key={key}>
                    {roleIcons[key]}
                    <RoleTag kind="source" role={key} />
                    <Progress percent={value} showInfo={false} strokeColor="#066aff" size={{ height: 13 }} />
                    <b>
                      {submitted} / {tasks.length} ({value}%)
                    </b>
                  </div>
                );
              })}
            </section>
          </div>
          <PageTabs
            activeKey={people ? 'people' : 'projects'}
            onChange={(key) => switchView(key === 'people')}
            items={[
              { key: 'projects', label: 'Chi tiết theo dự án' },
              { key: 'people', label: 'Chi tiết theo nhân sự' },
            ]}
          />
          <div className="hp-details">
            <FilterBar onReset={() => { setSearch(''); setStatus(''); }} dirty={Boolean(search || status)}>
              <SearchField value={search} onChange={setSearch} placeholder={'Tìm theo tên ' + label + '...'} />
              <SelectFilter
                label="Trạng thái"
                value={status}
                onChange={setStatus}
                options={[
                  { value: 'done', label: 'Đã hoàn thành' },
                  { value: 'pending', label: 'Chưa hoàn thành' },
                  ...(people
                    ? [
                        { value: 'mentor', label: 'Thiếu dữ liệu Mentor' },
                        { value: 'project', label: 'Thiếu dữ liệu PM và TL' },
                      ]
                    : []),
                ]}
              />
            </FilterBar>
            <DataTable<Row>
              rowKey="id"
              unit={label}
              dataSource={rows}
              emptyMessage={people ? 'Không có nhân sự nào khớp bộ lọc.' : 'Không có dự án nào khớp bộ lọc.'}
              expandable={
                people
                  ? {
                      expandedRowRender: ({ person: p }) =>
                        p && (
                          <div className="hp-days">
                            <b>{p.allSourcesSufficient ? 'Đủ dữ liệu' : 'Chưa đủ dữ liệu'}</b>
                            <span>
                              PM {p.submittedPmDays}/{p.expectedPmDays} ngày
                            </span>
                            <span>
                              TL {p.submittedTlDays}/{p.expectedTlDays} ngày
                            </span>
                            <span>
                              Mentor {p.submittedMentorDays}/{p.expectedMentorDays} ngày
                            </span>
                          </div>
                        ),
                    }
                  : undefined
              }
              columns={[
                {
                  title: people ? 'Nhân sự' : 'Dự án', sorter: sortText((r) => r.name),
                  dataIndex: 'name',
                  width: 260,
                  render: (_, r) => (people ? <EmployeeCell name={r.name} subtitle={r.grade} /> : r.name),
                },
                { title: 'Tổng phiếu', sorter: sortNumber((r) => r.total), dataIndex: 'total', align: 'center', width: 110 },
                { title: 'Đã hoàn thành', sorter: sortNumber((r) => r.done), dataIndex: 'done', align: 'center', width: 130 },
                { title: 'Chưa hoàn thành', key: 'pending', align: 'center', width: 140, sorter: (a, b) => a.total - a.done - (b.total - b.done), render: (_, r) => r.total - r.done },
                {
                  title: 'Tiến độ',
                  key: 'progress',
                  width: 200,
                  sorter: (a, b) => ratio(a.done, a.total) - ratio(b.done, b.total),
                  render: (_, r) => (r.total ? <ProgressCell percent={ratio(r.done, r.total)} /> : '—'),
                },
              ]}
            />
          </div>
        </div>
        <aside>
          <section>
            <h2>
              <WarningOutlined /> Cần xử lý <em>({issues.reduce((sum, i) => sum + i.count, 0)})</em>
            </h2>
            {issues.map((i) => (
              <button className="hp-issue" key={i.label} onClick={i.click}>
                {i.icon}
                {i.label}
                <em>{i.count}</em>
                <RightOutlined />
              </button>
            ))}
          </section>
          <section className="hp-actions">
            <h2>
              <ThunderboltOutlined /> Hành động nhanh
            </h2>
            {canManage && (
              <>
                {' '}
                <Button
                  block
                  size="large"
                  icon={<SendOutlined />}
                  disabled={!open || !active.some((t) => ['Pending', 'Draft'].includes(t.status))}
                  onClick={() => openTasks('remind')}
                >
                  Soạn nhắc nhở đánh giá
                </Button>
                <Button
                  block
                  size="large"
                  icon={<TeamOutlined />}
                  disabled={
                    !open || !active.some((t) => t.source !== 'Self' && ['Pending', 'Draft'].includes(t.status))
                  }
                  onClick={() => openTasks('manage')}
                >
                  Cập nhật người đánh giá
                </Button>
              </>
            )}
            <Button block size="large" icon={<SyncOutlined />} loading={loading} onClick={refresh}>
              Cập nhật tiến độ
            </Button>
          </section>
        </aside>
      </div>
    </div>
  );
}
