import HrbpCycleHeader from './HrbpCycleHeader';
import type { ReactNode } from 'react';
import { Button, Typography } from 'antd';
import { CalendarOutlined, TeamOutlined, FileTextOutlined, BellOutlined, CheckOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LabelList } from 'recharts';
import type { CycleProgressDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { CYCLE_STATUS_META } from '@/shared/utils/labels';
import './hrbp-overview.css';

const sources = { PM: 'Project Manager', TL: 'Team Leader', Mentor: 'Mentor', Self: 'Tự đánh giá' };
const stages = ['Chuẩn bị', 'Thu thập đánh giá', 'Rà soát', 'Phê duyệt', 'Công bố'];
const colors = ['#086df5', '#669ce7', '#ffc444', '#91acef'];

export default function HrbpOverview({
  data,
  review,
  tab,
  onTab,
}: {
  data: CycleProgressDto;
  review: ReactNode;
  tab: string;
  onTab: (key: string) => void;
}) {
  const { cycle, participants, tasks } = data;
  const navigate = useNavigate();
  const base = '/cycles/' + cycle.id;
  const step = { Draft: 0, Open: 1, Reviewing: 2, Approved: 4, Published: 5, Closed: 5, Cancelled: -1 }[
    cycle.status
  ];
  const dates = formatDate(cycle.submissionStart) + ' – ' + formatDate(cycle.submissionEnd);
  const active = tasks.filter((t) => !['Waived', 'Superseded'].includes(t.status));
  const submitted = active.filter((t) => t.status === 'Submitted');
  const pending = active.filter((t) => ['Pending', 'Draft'].includes(t.status)).length;
  const percent = active.length ? Math.round((100 * submitted.length) / active.length) : 0;
  const groups = new Map<string, string[]>();
  for (const task of active) {
    const statuses = groups.get(task.participantId) ?? [];
    statuses.push(task.status);
    groups.set(task.participantId, statuses);
  }
  const chart = ['Đã hoàn thành', 'Đang thực hiện', 'Chưa bắt đầu'].map((name, i) => ({
    name,
    count: 0,
    color: colors[[0, 2, 3][i]],
  }));
  for (const person of participants) {
    const statuses = groups.get(person.participantId) ?? [];
    const index =
      statuses.length && statuses.every((s) => s === 'Submitted')
        ? 0
        : statuses.some((s) => s === 'Submitted' || s === 'Draft')
          ? 1
          : 2;
    chart[index].count++;
  }
  const todo = [
    { name: 'Phiếu chưa nộp', count: pending, action: 'Xem phiếu', click: () => onTab('tasks') },
    {
      name: 'Nhân sự thiếu dữ liệu Mentor',
      count: participants.filter((p) => !p.expectedMentorDays).length,
      action: 'Xem mentoring',
      click: () => navigate('/mentoring'),
    },
    {
      name: 'Nhân sự thiếu dữ liệu PM và TL',
      count: participants.filter((p) => !p.expectedPmDays && !p.expectedTlDays).length,
      action: 'Xem dự án',
      click: () => navigate('/projects'),
    },
  ];
  const reminder =
    'Bạn vui lòng hoàn thành phiếu đánh giá cho kỳ ' +
    cycle.name +
    ' trước khi hết hạn ngày ' +
    formatDate(cycle.submissionEnd) +
    '.';
  return (
    <div className="hr-cycle">
      <HrbpCycleHeader cycle={cycle} tab={tab} data={data} onTab={onTab} />
      {tab === 'overview' && (
        <>
          <div className="hc-row">
            <section>
              <h2>Quy trình đánh giá</h2>
              <div className="hc-track">
                {stages.map((name, i) => (
                  <div key={name} className={i < step ? 'done' : i === step ? 'current' : ''}>
                    <b>{i < step ? <CheckOutlined /> : i + 1}</b>
                    <strong>{name}</strong>
                    <span>{i < step ? 'Đã hoàn thành' : i === step ? 'Đang thực hiện' : 'Chờ thực hiện'}</span>
                    {i === 1 && <div>{dates.replace(/\/\d{4}/g, '')}</div>}
                  </div>
                ))}
              </div>
            </section>
            <section className="hc-note">
              <strong>Bước hiện tại</strong>
              <h2>{stages[step] ?? CYCLE_STATUS_META[cycle.status].label}</h2>
              {step === 1 ? (
                <>
                  <p>Nhân sự thực hiện và gửi phiếu đánh giá theo vai trò.</p>
                  {review}
                </>
              ) : (
                step >= 2 && (
                  <Button type="primary" onClick={() => navigate(base + '/results')}>
                    Xem kết quả
                  </Button>
                )
              )}
            </section>
          </div>
          <div className="hc-row hc-stats">
            <section>
              <h2>Tiến độ hoàn thành</h2>
              <div className="hc-flex">
                <div
                  className="hc-ring"
                  style={{ background: 'conic-gradient(#086df5 ' + percent + '%, #e6ecf7 0)' }}
                >
                  <div>
                    <strong>{percent}%</strong>
                    {submitted.length} / {active.length}
                    <br />
                    phiếu
                  </div>
                </div>
                <div>
                  {Object.entries(sources).map(([key, label], i) => {
                    const total = active.filter((t) => t.source === key).length;
                    const count = submitted.filter((t) => t.source === key).length;
                    return (
                      <div className="hc-item" key={key}>
                        <i style={{ background: colors[i] }} />
                        {label}
                        <span>
                          {count} / {total} {total > 0 && '(' + Math.round((count * 100) / total) + '%)'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
            <section>
              <h2>Tình trạng nhân sự</h2>
              <ResponsiveContainer width="100%" height={175}>
                <BarChart data={chart} margin={{ top: 22, right: 4 }}>
                  <CartesianGrid vertical={false} stroke="#dee6f5" />
                  <XAxis dataKey="name" interval={0} fontSize={11} tickLine={false} />
                  <YAxis width={30} allowDecimals={false} fontSize={12} tickLine={false} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={65}>
                    {chart.map((c) => (
                      <Cell key={c.name} fill={c.color} />
                    ))}
                    <LabelList position="top" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </section>
            <section>
              <h2>Thông tin kỳ đánh giá</h2>
              <div className="hc-item">
                <TeamOutlined /> Tổng nhân sự<span>{participants.length}</span>
              </div>
              <div className="hc-item">
                <FileTextOutlined /> Số phiếu đánh giá<span>{active.length}</span>
              </div>
              <div className="hc-item">
                <CalendarOutlined /> Thời gian thu thập<span>{dates}</span>
              </div>
              <div className="hc-item">
                <CalendarOutlined /> Thời gian quan sát
                <span>
                  {formatDate(cycle.observationStart)} – {formatDate(cycle.observationEnd)}
                </span>
              </div>
            </section>
          </div>
          {step === 1 && (
            <div className="hc-row hc-work">
              <section>
                <h2>Công việc cần xử lý</h2>
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Nội dung</th>
                      <th>Số lượng</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todo.map((item, i) => (
                      <tr key={item.name}>
                        <td>{i + 1}</td>
                        <td>{item.name}</td>
                        <td>
                          <b>{item.count}</b>
                        </td>
                        <td>
                          <Button type="link" onClick={item.click}>
                            {item.action}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <section className="hc-note">
                <h2>
                  <BellOutlined /> Nhắc nhở
                </h2>
                <p>
                  Còn <strong>{pending}</strong> phiếu đánh giá chưa nộp.
                </p>
                {pending > 0 && (
                  <Typography.Paragraph copyable={{ text: reminder }}>Sao chép lời nhắc</Typography.Paragraph>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
