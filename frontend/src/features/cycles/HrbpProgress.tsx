import WorkspaceTable from '@/shared/components/WorkspaceTable';
import { useState } from 'react';
import { Button, Input, Progress, Select, Tabs } from 'antd';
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
  SearchOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import type { CycleProgressDto, ParticipantProgressDto } from '@/shared/types/api';
import { roles, normalize, taskProgress } from './taskProgress';
import './hrbp-progress.css';

type Row = { id: string; name: string; total: number; done: number; person?: ParticipantProgressDto };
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
  const [page, setPage] = useState(1);
  const { active, done, pending, percent, state } = taskProgress(data.tasks);
  const groups = new Map<string, Row>();
  if (people)
    for (const person of data.participants)
      groups.set(person.participantId, {
        id: person.participantId,
        name: person.employeeCode + ' · ' + person.employeeName,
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
    if (!normalize(r.name).includes(term)) return false;
    if (status === 'mentor') return r.person && missingMentor(r.person);
    if (status === 'project') return r.person && missingProject(r.person);
    const complete = r.total > 0 && r.done === r.total;
    return !status || (status === 'done' ? complete : !complete);
  });
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / 5)));
  const switchView = (employees: boolean, filter = '') => {
    setPeople(employees);
    setSearch('');
    setStatus(filter);
    setPage(1);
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
                    {roles[key]}
                    <Progress percent={value} showInfo={false} strokeColor="#066aff" size={{ height: 13 }} />
                    <b>
                      {submitted} / {tasks.length} ({value}%)
                    </b>
                  </div>
                );
              })}
            </section>
          </div>
          <Tabs
            activeKey={people ? 'people' : 'projects'}
            onChange={(key) => switchView(key === 'people')}
            items={[
              { key: 'projects', label: 'Chi tiết theo dự án' },
              { key: 'people', label: 'Chi tiết theo nhân sự' },
            ]}
          />
          <section className="hp-details">
            <div className="hp-tools">
              <Input
                size="large"
                aria-label={'Tìm ' + label}
                prefix={<SearchOutlined />}
                placeholder={'Tìm theo tên ' + label + '...'}
                allowClear
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
              <label>
                Trạng thái{' '}
                <Select
                  size="large"
                  value={status}
                  onChange={(v) => {
                    setStatus(v);
                    setPage(1);
                  }}
                  options={[
                    { value: '', label: 'Tất cả' },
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
              </label>
            </div>
            <WorkspaceTable<Row>
          className="th-bounded-table"
              size="small"
              rowKey="id"
              dataSource={rows}
              scroll={{ x: 680 }}
              pagination={{
                current,
                pageSize: 5,
                showSizeChanger: false,
                onChange: setPage,
                showTotal: (total, [a, b]) =>
                  'Hiển thị ' + a + ' – ' + b + ' của ' + total + ' ' + (people ? 'nhân sự' : 'nhóm'),
              }}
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
                { title: '#', align: 'center', width: 44, render: (_, __, i) => (current - 1) * 5 + i + 1 },
                { title: people ? 'Nhân sự' : 'Dự án', dataIndex: 'name' },
                { title: 'Tổng phiếu', dataIndex: 'total', align: 'center' },
                { title: 'Đã hoàn thành', dataIndex: 'done', align: 'center' },
                { title: 'Chưa hoàn thành', align: 'center', render: (_, r) => r.total - r.done },
                {
                  title: 'Tiến độ',
                  width: '27%',
                  render: (_, r) =>
                    r.total ? (
                      <Progress
                        percent={ratio(r.done, r.total)}
                        strokeColor="#066aff"
                        size={{ height: 12 }}
                        format={(v) => v + '%'}
                      />
                    ) : (
                      '—'
                    ),
                },
              ]}
            />
          </section>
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
