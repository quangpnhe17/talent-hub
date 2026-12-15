import { useEffect, useState } from 'react';
import { RoleTag, roleCode } from '@/shared/components/RoleTag';
import { CheckOutlined, ExportOutlined } from '@ant-design/icons';
import { Alert, Button, Descriptions, Empty, Form, Input, InputNumber, Progress, Select, Skeleton, Space, Tabs, Tag, Tooltip } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from 'recharts';
import { apiRequest, ApiError } from '@/shared/api/http';
import TaskScoreModal from '@/shared/components/TaskScoreModal';
import type { EmployeeTrackingDto, EvaluatorTaskBreakdownDto, ResultDetailDto, SegmentCalculationResultDto } from '@/shared/types/api';
import { useAuth } from '@/app/AuthContext';
import { workspaceAccess } from '@/app/workspaceAccess';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { ActionCell, DataTable, DateCell, ProgressCell, StatusBadge, sortNumber, sortText, sortDate } from '@/shared/list';
import PersonalNineBoxMatrix from '@/shared/components/PersonalNineBoxMatrix';
import { formatDate, formatDateTime, formatPercent, formatScore } from '@/shared/utils/format';
import {
  BOX_LABELS,
  getBoxShortName,
  getGoalStatusMeta,
  getPlanStatusMeta,
  getResultStatusMeta,
  getTaskStatusMeta,
} from '@/shared/utils/labels';
import { translateApiError } from '@/shared/i18n/I18nContext';
import { refreshReview } from '@/features/results/headReviewUtils';
import './employee-tracking.css';

type CalibrationForm = { performance: number; potential: number; reason: string };

function previewBox(performance?: number | null, potential?: number | null) {
  if (performance == null || potential == null || performance < 1 || performance > 5 || potential < 1 || potential > 5) return null;
  const level = (score: number) => (score < 2.5 ? 0 : score < 3.75 ? 1 : 2);
  return 1 + level(performance) + 3 * level(potential);
}

export default function EmployeeTrackingView({
  employeeId,
  initialCycleId,
  initialTab = 'results',
  embedded = false,
  bulkPending = false,
  onCalibrated,
}: {
  employeeId: string;
  initialCycleId?: string;
  initialTab?: 'profile' | 'results' | 'history' | 'development' | 'projects';
  embedded?: boolean;
  bulkPending?: boolean;
  onCalibrated?: () => void;
}) {
  const { user } = useAuth();
  const canListPeople = Boolean(user && workspaceAccess.people(user.capabilities));
  const isSelf = user?.employeeId === employeeId;
  const [selectedCycleId, setSelectedCycleId] = useState<string | undefined>(initialCycleId);
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  useEffect(() => {
    if (initialCycleId) setSelectedCycleId(initialCycleId);
  }, [initialCycleId]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['employee-tracking', employeeId, selectedCycleId ?? 'latest'],
    queryFn: () => {
      const qs = selectedCycleId ? `?cycleId=${selectedCycleId}` : '';
      return apiRequest<EmployeeTrackingDto>(`/employees/${employeeId}/tracking${qs}`);
    },
    enabled: Boolean(employeeId),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (isError || !data) {
    return (
      <WorkspaceQueryError
        error={error}
        message="Không thể tải dữ liệu theo dõi nhân sự."
        retry={() => refetch()}
      />
    );
  }

  const {
    employee,
    currentTotalAllocationPercent,
    currentActiveProjectCount,
    hasAllocationConflicts,
    availableCycles,
    selectedResult,
    competencyHistory,
    goals,
    developmentPlans,
    projectAssignments,
    mentorAssignments,
  } = data;

  const effectiveCycleId = selectedCycleId ?? data.selectedCycleId ?? undefined;

  const trendData = [...competencyHistory]
    .reverse()
    .map((h) => ({
      cycle: h.cycleName,
      performance: h.finalPerformance,
      potential: h.finalPotential,
    }));

  const headerContent = embedded ? (
    <header className="head-review-profile" style={{ marginBottom: 12 }}>
      <WorkspaceAvatar className="head-review-avatar" name={employee.fullName} tone={2} />
      <div>
        <h2>
          {employee.fullName} <small>({employee.code})</small>
        </h2>
        <p>
          {employee.title} · {employee.grade} · Phân bổ hiện tại: <strong>{currentTotalAllocationPercent}%</strong> ({currentActiveProjectCount} dự án)
        </p>
      </div>
      <Link className="head-review-outline" to={`/employees/${employee.id}`}>
        Mở toàn màn <ExportOutlined />
      </Link>
    </header>
  ) : (
    <WorkspacePageHeader
      backTo={isSelf ? '/' : canListPeople ? '/employees' : -1}
      backLabel={isSelf ? 'Tổng quan' : canListPeople ? 'Danh sách nhân sự' : 'Quay lại'}
      breadcrumbs={
        isSelf
          ? [{ label: 'Tổng quan', to: '/' }, { label: 'Theo dõi năng lực cá nhân' }]
          : canListPeople
          ? [{ label: 'Nhân sự', to: '/employees' }, { label: `${employee.fullName} (${employee.code})` }]
          : [{ label: 'Tổng quan', to: '/' }, { label: employee.fullName }]
      }
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
          <WorkspaceAvatar className="th-avatar-circle" name={employee.fullName} tone={2} />
          <span>
            {employee.fullName}{' '}
            <span style={{ fontWeight: 500, fontSize: '0.68em', color: '#475569' }}>({employee.code})</span>
          </span>
        </span>
      }
      subtitle={
        <Space size={8} wrap>
          <span>{employee.title} · {employee.grade}</span>
          <WorkspaceStatusPill tone={employee.status === 'Active' ? 'green' : 'neutral'}>
            {employee.status === 'Active' ? 'Đang làm việc' : 'Ngừng hoạt động'}
          </WorkspaceStatusPill>
          <WorkspaceStatusPill tone={currentTotalAllocationPercent > 100 ? 'red' : 'blue'}>
            Phân bổ: {currentTotalAllocationPercent}% ({currentActiveProjectCount} dự án)
          </WorkspaceStatusPill>
          {hasAllocationConflicts && (
            <WorkspaceStatusPill tone="amber">Cần xác nhận Allocation</WorkspaceStatusPill>
          )}
        </Space>
      }
    />
  );

  return (
    <div>
      {headerContent}

      <section className={embedded ? '' : 'th-panel'}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'profile',
              label: 'Thông tin nhân viên',
              children: (() => {
                const currentMentor = mentorAssignments.find((m) => m.isActive && m.menteeId === employee.id);
                const activeMentees = mentorAssignments.filter((m) => m.isActive && m.mentorId === employee.id);
                const activeProjects = projectAssignments.filter((p) => p.isActive);
                return (
                  <Space direction="vertical" style={{ width: '100%' }} size={16}>
                    <div className="th-eval-card">
                      <h3 className="th-eval-card__title">Thông tin cơ bản</h3>
                      <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
                        <Descriptions.Item label="Mã nhân viên"><strong>{employee.code}</strong></Descriptions.Item>
                        <Descriptions.Item label="Họ và tên"><strong>{employee.fullName}</strong></Descriptions.Item>
                        <Descriptions.Item label="Email">{employee.email}</Descriptions.Item>
                        <Descriptions.Item label="Chức danh">{employee.title}</Descriptions.Item>
                        <Descriptions.Item label="Cấp bậc"><Tag color="blue" style={{ marginInlineEnd: 0 }}>{employee.grade}</Tag></Descriptions.Item>
                        <Descriptions.Item label="Ngày vào làm">{formatDate(employee.joinedOn)}</Descriptions.Item>
                        <Descriptions.Item label="Trạng thái">
                          <WorkspaceStatusPill tone={employee.status === 'Active' ? 'green' : 'neutral'}>
                            {employee.status === 'Active' ? 'Đang làm việc' : 'Ngừng hoạt động'}
                          </WorkspaceStatusPill>
                        </Descriptions.Item>
                        <Descriptions.Item label="Phân bổ hiện tại">
                          <strong>{currentTotalAllocationPercent}%</strong> ({activeProjects.length} dự án)
                        </Descriptions.Item>
                        <Descriptions.Item label="Mentor hiện tại">
                          {currentMentor ? (
                            <strong>{currentMentor.mentorName}</strong>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Chưa có</span>
                          )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Dự án đang tham gia" span={3}>
                          {activeProjects.length > 0 ? (
                            <Space size={[6, 6]} wrap>
                              {activeProjects.map((p) => (
                                <Link key={p.id} to={`/projects/${p.projectId}`}>
                                  <Tag color="blue" style={{ marginInlineEnd: 0, cursor: 'pointer' }}>
                                    {p.projectCode} — {p.projectName} ({roleCode('project', p.role)} · {p.allocationPercent ?? 0}%)
                                  </Tag>
                                </Link>
                              ))}
                            </Space>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Chưa tham gia dự án nào</span>
                          )}
                        </Descriptions.Item>
                        {activeMentees.length > 0 && (
                          <Descriptions.Item label="Đang hướng dẫn (Mentor)" span={3}>
                            <Space size={[6, 6]} wrap>
                              {activeMentees.map((m) => (
                                <Tag key={m.id} color="purple" style={{ marginInlineEnd: 0 }}>
                                  {m.menteeName}
                                </Tag>
                              ))}
                            </Space>
                          </Descriptions.Item>
                        )}
                      </Descriptions>
                    </div>

                    <div className="th-eval-card">
                      <h3 className="th-eval-card__title">Kỹ năng &amp; Chứng chỉ</h3>
                      <Descriptions bordered size="small" column={1}>
                        <Descriptions.Item label="Kỹ năng kỹ thuật (Technical)">
                          {employee.skills && employee.skills.length > 0 ? (
                            <Space size={[6, 6]} wrap>
                              {employee.skills.map((sk) => (
                                <Tag key={sk} color="blue" style={{ marginInlineEnd: 0 }}>
                                  {sk}
                                </Tag>
                              ))}
                            </Space>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Chưa cập nhật</span>
                          )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Ngoại ngữ">
                          {employee.languages && employee.languages.length > 0 ? (
                            <Space size={[6, 6]} wrap>
                              {employee.languages.map((lang) => (
                                <Tag key={lang} color="green" style={{ marginInlineEnd: 0 }}>
                                  {lang}
                                </Tag>
                              ))}
                            </Space>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Chưa cập nhật</span>
                          )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Kỹ năng khác (Other)">
                          {employee.otherSkills && employee.otherSkills.length > 0 ? (
                            <Space size={[6, 6]} wrap>
                              {employee.otherSkills.map((ot) => (
                                <Tag key={ot} style={{ marginInlineEnd: 0 }}>
                                  {ot}
                                </Tag>
                              ))}
                            </Space>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Chưa cập nhật</span>
                          )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Chứng chỉ (Certificate)">
                          {employee.certificates && employee.certificates.length > 0 ? (
                            <Space size={[6, 6]} wrap>
                              {employee.certificates.map((cert) => (
                                <Tag key={cert} color="gold" style={{ marginInlineEnd: 0 }}>
                                  {cert}
                                </Tag>
                              ))}
                            </Space>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Chưa cập nhật</span>
                          )}
                        </Descriptions.Item>
                      </Descriptions>
                    </div>
                  </Space>
                );
              })(),
            },
            {
              key: 'results',
              label: 'Kết quả đánh giá',
              children: (
                <Space direction="vertical" style={{ width: '100%' }} size={16}>
                  {availableCycles.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, flex: '1 1 260px', minWidth: 0 }}>
                        <span style={{ fontWeight: 600, color: '#334155', whiteSpace: 'nowrap' }}>Kỳ đánh giá:</span>
                        <Select
                          data-testid="tracking-cycle-selector"
                          style={{ width: '100%', maxWidth: 340, flex: '1 1 200px' }}
                          value={effectiveCycleId}
                          onChange={(val) => setSelectedCycleId(val)}
                          options={availableCycles.map((c) => ({
                            value: c.cycleId,
                            label: `${c.cycleName} (${formatDate(c.observationStart)} – ${formatDate(c.observationEnd)})`,
                          }))}
                        />
                      </div>
                      {selectedResult && (
                        <Space size={6}>
                          <Tag color={getResultStatusMeta(selectedResult.result.status).color}>
                            {getResultStatusMeta(selectedResult.result.status).label}
                          </Tag>
                          {selectedResult.result.developmentPlanId && (
                            <Link to={`/plans/${selectedResult.result.developmentPlanId}`} style={{ fontWeight: 600 }}>
                              Xem IDP liên kết
                            </Link>
                          )}
                        </Space>
                      )}
                    </div>
                  )}

                  {!selectedResult ? (
                    <Empty description="Chưa có kết quả đánh giá nào khả dụng cho nhân sự này." />
                  ) : (
                    <CycleResultSection
                      key={`${selectedResult.result.id}-${selectedResult.result.rowVersion}`}
                      detail={selectedResult}
                      embedded={embedded}
                      bulkPending={bulkPending}
                      onRefreshed={() => {
                        refetch();
                        onCalibrated?.();
                      }}
                    />
                  )}
                </Space>
              ),
            },
            {
              key: 'history',
              label: `Lịch sử năng lực (${competencyHistory.length})`,
              children:
                competencyHistory.length === 0 ? (
                  <Empty description="Chưa có lịch sử kỳ đánh giá đã công bố." />
                ) : (
                  <Space direction="vertical" style={{ width: '100%' }} size={18}>
                    <div style={{ width: '100%', height: 260 }}>
                      <ResponsiveContainer>
                        <LineChart data={trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="cycle" />
                          <YAxis domain={[1, 5]} ticks={[1, 2, 2.5, 3, 3.75, 4, 5]} />
                          <ChartTooltip />
                          <Legend />
                          <Line type="monotone" dataKey="performance" name="Hiệu suất" stroke="#0754f7" strokeWidth={2.5} connectNulls={false} />
                          <Line type="monotone" dataKey="potential" name="Tiềm năng" stroke="#149e50" strokeWidth={2.5} connectNulls={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <DataTable
                      rowKey="resultId"
                      size="small"
                      pagination={false}
                      scroll={{ x: 640 }}
                      dataSource={competencyHistory}
                      emptyMessage="Chưa có kỳ đánh giá đã công bố."
                      columns={[
                        { title: 'Kỳ đánh giá', dataIndex: 'cycleName', render: (v: string) => <strong>{v}</strong> },
                        { title: 'Hiệu suất', sorter: sortNumber((r) => r.finalPerformance), dataIndex: 'finalPerformance', align: 'center', render: formatScore },
                        { title: 'Tiềm năng', sorter: sortNumber((r) => r.finalPotential), dataIndex: 'finalPotential', align: 'center', render: formatScore },
                        {
                          title: 'Phân loại 9-Box',
                          dataIndex: 'finalBox',
                          align: 'center',
                          render: (b: number | null | undefined) =>
                            b ? (
                              <StatusBadge tone={b >= 8 ? 'green' : b <= 2 || b === 4 ? 'red' : 'blue'}>
                                Ô {b} · {getBoxShortName(b)}
                              </StatusBadge>
                            ) : (
                              <StatusBadge tone="amber">Thiếu dữ liệu</StatusBadge>
                            ),
                        },
                        { title: 'Nhận xét tổng hợp', dataIndex: 'summary', ellipsis: true, width: 280 },
                      ]}
                    />
                  </Space>
                ),
            },
            {
              key: 'development',
              label: `Phát triển cá nhân (${goals.length + developmentPlans.length})`,
              children: (
                <Space direction="vertical" style={{ width: '100%' }} size={18}>
                  <div>
                    <h3 style={{ fontSize: 15, marginBottom: 8 }}>Kế hoạch phát triển (IDP)</h3>
                    <DataTable
                      rowKey="id"
                      size="small"
                      pagination={false}
                      dataSource={developmentPlans}
                      emptyMessage={`${employee.fullName} chưa có kế hoạch phát triển (IDP) nào.`}
                      emptyHint="IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi Mentor hiện tại."
                      columns={[
                        {
                          title: 'Kế hoạch', sorter: sortText((r) => r.title),
                          render: (_, p) => (
                            <Link to={`/plans/${p.id}`} style={{ color: '#0648d0', fontWeight: 600 }}>
                              {p.title}
                            </Link>
                          ),
                        },
                        { title: 'Kỳ đánh giá', dataIndex: 'cycleName', render: (c) => c || '—' },
                        { title: 'Mentor', dataIndex: 'mentorName', render: (v) => v || '—' },
                        { title: 'Tiến độ mục tiêu', sorter: sortNumber((r) => (r.totalItems ? r.completedItems / r.totalItems : 0)), width: 190, render: (_, p) => <ProgressCell percent={p.totalItems ? (p.completedItems / p.totalItems) * 100 : 0} /> },
                        {
                          title: 'Trạng thái',
                          dataIndex: 'status',
                          align: 'center',
                          render: (s: string) => (
                            <StatusBadge tone={mapAntColorToTone(getPlanStatusMeta(s).color)}>
                              {getPlanStatusMeta(s).label}
                            </StatusBadge>
                          ),
                        },
                      ]}
                    />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, marginBottom: 8 }}>Mục tiêu phát triển (Goals)</h3>
                    <DataTable
                      rowKey="id"
                      size="small"
                      pagination={false}
                      dataSource={goals}
                      emptyMessage={`${employee.fullName} chưa có mục tiêu phát triển nào.`}
                      emptyHint={developmentPlans.length === 0 ? "Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nhân sự có thể tạo mục tiêu ở màn Mục tiêu phát triển." : "Có IDP nhưng chưa kích hoạt nên chưa sinh mục tiêu."}
                      columns={[
                        {
                          title: 'Năng lực cần phát triển', sorter: sortText((r) => r.competency),
                          render: (_, g) => (
                            <>
                              <Link to={`/goals/${g.id}`} style={{ color: '#0648d0', fontWeight: 600 }}>
                                {g.competency || g.title}
                              </Link>
                              {g.competency && <div style={{ color: '#64748b', fontSize: 12 }}>Hoạt động: {g.title}</div>}
                            </>
                          ),
                        },
                        { title: 'Hạn hoàn thành', sorter: sortDate((r) => r.dueOn), dataIndex: 'dueOn', align: 'center', width: 140, render: (v: string) => <DateCell value={v} /> },
                        { title: 'Tiến độ', sorter: sortNumber((r) => r.progress), dataIndex: 'progress', width: 190, render: (v: number) => <ProgressCell percent={v} /> },
                        {
                          title: 'Trạng thái',
                          dataIndex: 'status',
                          align: 'center',
                          render: (s: string) => (
                            <StatusBadge tone={mapAntColorToTone(getGoalStatusMeta(s).color)}>
                              {getGoalStatusMeta(s).label}
                            </StatusBadge>
                          ),
                        },
                      ]}
                    />
                  </div>
                </Space>
              ),
            },
            {
              key: 'projects',
              label: `Dự án & Mentoring (${projectAssignments.length + mentorAssignments.length})`,
              children: (
                <Space direction="vertical" style={{ width: '100%' }} size={18}>
                  <div>
                    <h3 style={{ fontSize: 15, marginBottom: 8 }}>
                      Timeline Dự án, Vai trò &amp; Tỷ lệ phân bổ (Allocation %)
                    </h3>
                    <DataTable
                      rowKey="id"
                      size="small"
                      pagination={false}
                      scroll={{ x: 680 }}
                      dataSource={projectAssignments}
                      emptyMessage={`${employee.fullName} chưa được phân công vào dự án nào.`}
                      emptyHint="Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL."
                      columns={[
                        {
                          title: 'Dự án', sorter: sortText((r) => r.projectName),
                          render: (_, r) => (
                            <Link to={`/projects/${r.projectId}`} style={{ color: '#0648d0', fontWeight: 600 }}>
                              {r.projectName}
                            </Link>
                          ),
                        },
                        {
                          title: 'Vai trò',
                          dataIndex: 'role',
                          align: 'center',
                          render: (v: string) => <RoleTag kind="project" role={v} />,
                        },
                        {
                          title: 'Allocation', sorter: sortNumber((r) => r.allocationPercent),
                          dataIndex: 'allocationPercent',
                          align: 'center',
                          render: (v: number | null | undefined, r) =>
                            r.needsAllocationReview || v == null ? (
                              <StatusBadge tone="amber">Cần xác nhận</StatusBadge>
                            ) : (
                              <strong>{v}%</strong>
                            ),
                        },
                        { title: 'Từ ngày', sorter: sortDate((r) => r.startOn), dataIndex: 'startOn', align: 'center', render: (v: string) => <DateCell value={v} /> },
                        { title: 'Đến ngày', sorter: sortDate((r) => r.endOn), dataIndex: 'endOn', align: 'center', render: (v: string | null) => (v ? <DateCell value={v} /> : 'Hiện tại') },
                        {
                          title: 'Hiệu lực',
                          dataIndex: 'isActive',
                          align: 'center',
                          render: (a: boolean) => (
                            <StatusBadge tone={a ? 'green' : 'neutral'}>
                              {a ? 'Đang tham gia' : 'Đã kết thúc'}
                            </StatusBadge>
                          ),
                        },
                      ]}
                    />
                  </div>

                  <div>
                    <h3 style={{ fontSize: 15, marginBottom: 4 }}>Timeline Mentoring (Minh chứng năng lực)</h3>
                    <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 0, marginBottom: 8 }}>
                      Hoạt động Mentoring độc lập với tỷ lệ Allocation dự án và được dùng làm minh chứng phát triển, không tạo trục điểm riêng trên 9-Box.
                    </p>
                    <DataTable
                      rowKey="id"
                      size="small"
                      pagination={false}
                      scroll={{ x: 620 }}
                      dataSource={mentorAssignments}
                      emptyMessage={`${employee.fullName} chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai).`}
                      emptyHint="HRBP phân công tại màn Mentoring."
                      columns={[
                        {
                          title: 'Quan hệ',
                          render: (_, m) =>
                            m.mentorId === employee.id ? (
                              <StatusBadge tone="purple">Là Mentor của {m.menteeName}</StatusBadge>
                            ) : (
                              <StatusBadge tone="blue">Được hướng dẫn bởi {m.mentorName}</StatusBadge>
                            ),
                        },
                        { title: 'Từ ngày', sorter: sortDate((r) => r.startOn), dataIndex: 'startOn', align: 'center', render: (v: string) => <DateCell value={v} /> },
                        { title: 'Đến ngày', sorter: sortDate((r) => r.endOn), dataIndex: 'endOn', align: 'center', render: (v: string | null) => (v ? <DateCell value={v} /> : 'Hiện tại') },
                        { title: 'Lý do', dataIndex: 'reason', render: (v: string | null) => v || '—' },
                        {
                          title: 'Trạng thái',
                          dataIndex: 'isActive',
                          align: 'center',
                          render: (a: boolean) => (
                            <StatusBadge tone={a ? 'green' : 'neutral'}>
                              {a ? 'Đang hiệu lực' : 'Đã kết thúc'}
                            </StatusBadge>
                          ),
                        },
                      ]}
                    />
                  </div>
                </Space>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}

function CycleResultSection({
  detail,
  embedded,
  bulkPending,
  onRefreshed,
}: {
  detail: ResultDetailDto;
  embedded: boolean;
  bulkPending: boolean;
  onRefreshed: () => void;
}) {
  const { handleApiFormError, modal, message } = useWorkspaceFeedback();
  const [viewTask, setViewTask] = useState<EvaluatorTaskBreakdownDto>();
  const queryClient = useQueryClient();
  const { result } = detail;
  const [calibration] = Form.useForm<CalibrationForm>();
  const [review] = Form.useForm<{ summary: string }>();

  const perfWatch = Form.useWatch('performance', { form: calibration, preserve: true });
  const potWatch = Form.useWatch('potential', { form: calibration, preserve: true });
  const liveBox = previewBox(
    perfWatch === undefined ? result.finalPerformance : perfWatch,
    potWatch === undefined ? result.finalPotential : potWatch,
  );

  const mutation = useMutation({
    mutationFn: ({ action, body }: { action: 'calibrate' | 'review' | 'approve'; body?: CalibrationForm | { summary: string } }) =>
      apiRequest(`/results/${result.id}/${action}`, { method: 'POST', body, ifMatch: result.rowVersion }),
    onSuccess: async (_, { action }) => {
      message.success({ calibrate: 'Đã lưu hiệu chỉnh.', review: 'Đã lưu nhận xét tổng hợp.', approve: 'Đã phê duyệt kết quả.' }[action]);
      await refreshReview(queryClient, result.cycleId, [result.id]);
      await queryClient.invalidateQueries({ queryKey: ['employee-tracking'] });
      onRefreshed();
    },
    onError: async (err, { action }) => {
      handleApiFormError(err, action === 'calibrate' ? calibration : action === 'review' ? review : undefined);
      if (err instanceof ApiError && err.status === 412) {
        await refreshReview(queryClient, result.cycleId, [result.id]);
        onRefreshed();
      }
    },
  });

  const busy = mutation.isPending || bulkPending;
  const hasSummary = (result.summary?.trim().length ?? 0) >= 10;

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      {mutation.isError && <Alert type="error" showIcon message={translateApiError(mutation.error)} />}

      {/* Multi-source evaluator notice */}
      {detail.canViewPrivateDetails && detail.multiSourceEvaluators && detail.multiSourceEvaluators.length > 0 && (
        <Alert
          type="info"
          showIcon
          message="Nhận diện người đánh giá kiêm nhiều nguồn"
          description={detail.multiSourceEvaluators
            .map((m) => `${m.evaluatorName} đánh giá đồng thời: ${m.sources.map((s) => roleCode('source', s)).join(' + ')}`)
            .join(' · ')}
        />
      )}

      {/* Insufficient data reasons */}
      {result.isInsufficientData && (
        <Alert
          type="warning"
          showIcon
          message="Chưa đủ dữ liệu để tính điểm & phân loại 9-Box"
          description={
            result.insufficientReasons?.length ? (
              <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                {result.insufficientReasons.map((r, i) => (
                  <li key={`${r.code}-${i}`}>{r.message}</li>
                ))}
              </ul>
            ) : (
              'Một hoặc nhiều nguồn đánh giá bắt buộc chưa đạt độ phủ tối thiểu 70%.'
            )
          }
        />
      )}

      {/* Top Grid: Visual Evaluation Summary + Full 3x3 9-Box Matrix */}
      <div className={`th-eval-hero-grid ${embedded ? 'is-embedded' : ''}`}>
        <div className="th-eval-card">
          <h3 className="th-eval-card__title">
            <span>Kết quả tổng hợp</span>
            {result.hasCalibration && <Tag color="purple" style={{ marginInlineEnd: 0 }}>Đã hiệu chỉnh</Tag>}
          </h3>

          <div className="th-eval-score-strip">
            <div className="th-eval-score-box th-eval-score-box--perf">
              <span className="th-eval-score-box__label">Hiệu suất (Performance)</span>
              <span className="th-eval-score-box__num">
                {formatScore(result.finalPerformance)} <small>/ 5.0</small>
              </span>
              {result.finalPerformance != null && (
                <Progress
                  percent={Math.round((result.finalPerformance / 5) * 100)}
                  size="small"
                  showInfo={false}
                  strokeColor="#2563eb"
                  style={{ margin: 0 }}
                />
              )}
            </div>

            <div className="th-eval-score-box th-eval-score-box--pot">
              <span className="th-eval-score-box__label">Tiềm năng (Potential)</span>
              <span className="th-eval-score-box__num">
                {formatScore(result.finalPotential)} <small>/ 5.0</small>
              </span>
              {result.finalPotential != null && (
                <Progress
                  percent={Math.round((result.finalPotential / 5) * 100)}
                  size="small"
                  showInfo={false}
                  strokeColor="#16a34a"
                  style={{ margin: 0 }}
                />
              )}
            </div>

            <div className="th-eval-score-box th-eval-score-box--box">
              <span className="th-eval-score-box__label">Phân loại 9-Box</span>
              <div style={{ marginTop: 4 }}>
                {result.finalBox == null ? (
                  <StatusBadge tone="amber">Thiếu dữ liệu</StatusBadge>
                ) : (
                  <StatusBadge tone={result.finalBox >= 8 ? 'green' : result.finalBox <= 2 || result.finalBox === 4 ? 'red' : 'blue'}>
                    Ô {result.finalBox} — {getBoxShortName(result.finalBox)}
                  </StatusBadge>
                )}
              </div>
              {result.rawBox != null && (
                <span style={{ fontSize: 11.5, color: '#64748b', marginTop: 4 }}>
                  Gốc: {formatScore(result.rawPerformance)} / {formatScore(result.rawPotential)} (Ô {result.rawBox})
                </span>
              )}
            </div>
          </div>

          {detail.canViewPrivateDetails && (
            <div className="th-eval-source-pills">
              <span className="th-eval-source-pill">
                PM: <strong>{formatScore(result.pmScore)}</strong>
                <span style={{ color: '#64748b' }}>({formatPercent(result.pmCoverage)})</span>
              </span>
              <span className="th-eval-source-pill">
                TL: <strong>{formatScore(result.tlScore)}</strong>
                <span style={{ color: '#64748b' }}>({formatPercent(result.tlCoverage)})</span>
              </span>
              <span className="th-eval-source-pill">
                Mentor: <strong>{formatScore(result.mentorScore)}</strong>
                <span style={{ color: '#64748b' }}>({formatPercent(result.mentorCoverage)})</span>
              </span>
              {result.headScore != null && (
                <span className="th-eval-source-pill">
                  BU Head: <strong>{formatScore(result.headScore)}</strong>
                </span>
              )}
              {result.scoringVersion === 2 && (
                <span className="th-eval-source-pill">
                  Độ phủ Perf: <strong>{formatPercent(result.performanceCoverage)}</strong> · Dự án:{' '}
                  <strong>{formatPercent(result.projectParticipationRatio)}</strong>
                </span>
              )}
            </div>
          )}

          <div>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#475569', marginBottom: 6 }}>Nhận xét tổng hợp</div>
            <div className="th-eval-summary-callout">
              {result.summary ||
                (result.finalBox == null ? 'Chưa có nhận xét tổng hợp.' : BOX_LABELS[result.finalBox]?.description)}
            </div>
          </div>

          {detail.idpSuggestion && (
            <div className="th-eval-suggestion">
              <strong>Gợi ý phát triển (IDP):</strong> {detail.idpSuggestion}
            </div>
          )}
        </div>

        <div className="th-eval-card">
          <h3 className="th-eval-card__title">Ma trận 9-Box (3×3)</h3>
          <PersonalNineBoxMatrix
            finalBox={liveBox ?? result.finalBox}
            rawBox={result.rawBox}
            compact={embedded}
          />
        </div>
      </div>

      {/* Segment Breakdown */}
      {detail.segmentBreakdown && detail.segmentBreakdown.length > 0 && (
        <div className="head-review-inner" style={{ background: '#fff', borderRadius: 10, padding: 14, border: '1px solid #e2e8f0' }}>
          <h3 style={{ marginTop: 0, fontSize: 15 }}>Chi tiết theo Dự án, Vai trò &amp; Giai đoạn</h3>
          <DataTable
            rowKey="segmentKey"
            size="small"
            pagination={false}
            dataSource={detail.segmentBreakdown}
            scroll={{ x: 760 }}
            columns={[
              { title: 'Dự án', sorter: sortText((r) => r.projectName), render: (_, s) => <strong>{s.projectName}</strong> },
              { title: 'Vai trò', dataIndex: 'evaluateeRole', render: (r: string) => <RoleTag kind="project" role={r} /> },
              { title: 'Giai đoạn', sorter: sortDate((r) => r.startOn), render: (_, s) => `${formatDate(s.startOn)} → ${formatDate(s.endOn)} (${s.observedDays}d)` },
              { title: 'Allocation', sorter: sortNumber((r) => r.allocationPercent), dataIndex: 'allocationPercent', align: 'center', render: (v: number) => `${v}%` },
              { title: 'Ngày quy đổi', sorter: sortNumber((r) => r.expectedEffortDays), dataIndex: 'expectedEffortDays', align: 'center', render: (v: number) => v.toFixed(2) },
              ...(detail.canViewPrivateDetails
                ? [
                    { title: 'PM', sorter: sortNumber((r: SegmentCalculationResultDto) => r.pmScore), dataIndex: 'pmScore', align: 'center' as const, render: formatScore },
                    { title: 'TL', sorter: sortNumber((r: SegmentCalculationResultDto) => r.tlScore), dataIndex: 'tlScore', align: 'center' as const, render: formatScore },
                    { title: 'BU Head', sorter: sortNumber((r: SegmentCalculationResultDto) => r.headScore), dataIndex: 'headScore', align: 'center' as const, render: formatScore },
                    { title: 'Điểm Segment', sorter: sortNumber((r: SegmentCalculationResultDto) => r.segmentPerformanceScore), dataIndex: 'segmentPerformanceScore', align: 'center' as const, render: (v: number | null | undefined) => <strong>{formatScore(v)}</strong> },
                  ]
                : []),
              {
                title: 'Độ phủ hợp lệ',
                dataIndex: 'segmentCoverage',
                align: 'center',
                render: (v: number, s) => (
                  <StatusBadge tone={s.isScorable ? 'green' : 'amber'}>{formatPercent(v)}</StatusBadge>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* Private Evaluator Breakdown */}
      {detail.canViewPrivateDetails && detail.evaluatorBreakdown.length > 0 && (
        <div className="th-eval-card">
          <h3 className="th-eval-card__title">
            <span>Chi tiết phiếu đánh giá theo từng nguồn ({detail.evaluatorBreakdown.length} phiếu)</span>
          </h3>
          <DataTable<EvaluatorTaskBreakdownDto>
            rowKey="taskId"
            size="small"
            pagination={false}
            stickyFirst={false}
            scroll={{ x: undefined }}
            tableLayout="fixed"
            dataSource={detail.evaluatorBreakdown}
            columns={[
              { title: 'Nguồn', key: 'source', width: '10%', render: (_, t) => <RoleTag kind="source" role={t.source} /> },
              { title: 'Người đánh giá', sorter: sortText((r) => r.evaluatorName), key: 'evaluator', width: '22%', render: (_, t) => <>{t.evaluatorName}{t.isMultiSourceEvaluator && <Tag color="blue" style={{ marginInlineStart: 6 }}>Kiêm nhiều nguồn</Tag>}</> },
              { title: 'Dự án', sorter: sortText((r) => r.projectName), key: 'project', width: '18%', render: (_, t) => t.projectName ? <>{t.projectName}{t.evaluateeRole ? <small style={{ display: 'block' }}><RoleTag kind="project" role={t.evaluateeRole} /></small> : null}</> : '—' },
              { title: 'Giai đoạn', sorter: sortDate((r) => r.effectiveStartOn), key: 'period', width: '16%', render: (_, t) => t.effectiveStartOn && t.effectiveEndOn ? formatDate(t.effectiveStartOn) + ' – ' + formatDate(t.effectiveEndOn) : '—' },
              { title: 'Phân bổ', sorter: sortNumber((r) => r.allocationPercent), key: 'alloc', width: '8%', align: 'center', render: (_, t) => (t.projectName ? (t.allocationPercent ?? 100) + '%' : '—') },
              { title: 'Trạng thái', key: 'status', width: '12%', align: 'center', render: (_, t) => <StatusBadge tone={mapAntColorToTone(getTaskStatusMeta(t.status).color)}>{getTaskStatusMeta(t.status).label}</StatusBadge> },
              { title: 'Điểm', sorter: sortNumber((r) => r.taskScore), key: 'score', width: '7%', align: 'center', render: (_, t) => formatScore(t.taskScore) },
              { title: 'Thao tác', key: 'actions', fixed: false, width: '7%', render: (_, t) => <ActionCell name={t.evaluatorName} primary={{ key: 'view', label: 'Xem phiếu', onClick: () => setViewTask(t) }} /> },
            ]}
          />
        </div>
      )}

      <TaskScoreModal
        open={!!viewTask}
        onClose={() => setViewTask(undefined)}
        view={viewTask && {
          sourceLabel: <RoleTag kind="source" role={viewTask.source} />,
          evaluatorName: viewTask.evaluatorName,
          evaluateeLabel: detail.result.employeeName + ' (' + detail.result.employeeCode + ')',
          evaluateeGrade: detail.result.employeeGrade,
          project: viewTask.projectName,
          projectRole: viewTask.evaluateeRole ? <RoleTag kind="project" role={viewTask.evaluateeRole} /> : null,
          allocationPercent: viewTask.projectName ? (viewTask.allocationPercent ?? 100) : null,
          period: viewTask.effectiveStartOn && viewTask.effectiveEndOn ? formatDate(viewTask.effectiveStartOn) + ' – ' + formatDate(viewTask.effectiveEndOn) : '—',
          statusLabel: getTaskStatusMeta(viewTask.status).label,
          statusTone: mapAntColorToTone(getTaskStatusMeta(viewTask.status).color),
          total: viewTask.taskScore,
          comment: viewTask.comment,
          evidenceLinks: viewTask.evidenceLinks,
          criteria: (viewTask.criterionScores ?? []).map((c) => ({ key: c.criterionCode, label: c.criterionLabel, weight: c.weight, score: c.score, comment: c.comment })),
        }}
      />

      {/* Calibration Form */}
      {detail.canCalibrate && (
        <div className="head-review-inner" style={{ background: '#fff', borderRadius: 10, padding: 14, border: '1px solid #cbd5e1' }}>
          <h3 style={{ marginTop: 0, fontSize: 15 }}>Hiệu chỉnh (Calibration)</h3>
          <Form
            form={calibration}
            layout="vertical"
            disabled={busy}
            initialValues={{ performance: result.finalPerformance, potential: result.finalPotential }}
            onFinish={(body) => mutation.mutate({ action: 'calibrate', body })}
          >
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <Form.Item
                name="performance"
                label="Performance (1.0 – 5.0)"
                rules={[{ required: true, type: 'number', min: 1, max: 5, message: 'Nhập điểm từ 1 đến 5.' }]}
              >
                <InputNumber min={1} max={5} step={0.05} />
              </Form.Item>
              <Form.Item
                name="potential"
                label="Potential (1.0 – 5.0)"
                rules={[{ required: true, type: 'number', min: 1, max: 5, message: 'Nhập điểm từ 1 đến 5.' }]}
              >
                <InputNumber min={1} max={5} step={0.05} />
              </Form.Item>
              <div style={{ marginBottom: 24 }}>
                <span style={{ fontSize: 12.5, color: '#64748b', marginRight: 6 }}>Ô sau hiệu chỉnh:</span>
                <Tag color="blue">{liveBox ? `Ô ${liveBox}` : '—'}</Tag>
              </div>
            </div>
            <Form.Item
              name="reason"
              label="Lý do hiệu chỉnh (20 – 2000 ký tự)"
              rules={[
                { required: true, whitespace: true, message: 'Nhập lý do hiệu chỉnh.' },
                { min: 20, max: 2000, message: 'Lý do phải từ 20 đến 2000 ký tự.' },
              ]}
            >
              <Input.TextArea maxLength={2000} rows={3} showCount />
            </Form.Item>
            <Space>
              <Button disabled={busy} onClick={() => calibration.resetFields()}>Đặt lại</Button>
              <Button type="default" htmlType="submit" loading={mutation.isPending}>Lưu hiệu chỉnh</Button>
            </Space>
          </Form>
        </div>
      )}

      {/* Review Summary & Approve */}
      {detail.canReviewOrApprove && (
        <div className="head-review-inner" style={{ background: '#fff', borderRadius: 10, padding: 14, border: '1px solid #cbd5e1' }}>
          <h3 style={{ marginTop: 0, fontSize: 15 }}>Nhận xét tổng hợp &amp; Phê duyệt</h3>
          <Form
            form={review}
            layout="vertical"
            initialValues={{ summary: result.summary ?? '' }}
            disabled={busy}
            onFinish={(body) => mutation.mutate({ action: 'review', body })}
          >
            <Form.Item
              name="summary"
              label="Nhận xét tổng hợp hiển thị sau khi công bố (10 – 2000 ký tự)"
              rules={[
                { required: true, whitespace: true, message: 'Nhập nhận xét tổng hợp.' },
                { min: 10, max: 2000, message: 'Nhận xét phải từ 10 đến 2000 ký tự.' },
              ]}
            >
              <Input.TextArea rows={3} maxLength={2000} showCount />
            </Form.Item>
            <Space>
              <Button htmlType="submit" loading={mutation.isPending}>Lưu nhận xét</Button>
              <Tooltip title={hasSummary ? undefined : 'Lưu nhận xét tổng hợp (≥10 ký tự) trước khi phê duyệt'}>
                <span>
                  <Button
                    type="primary"
                    icon={<CheckOutlined />}
                    disabled={busy || !hasSummary}
                    onClick={() =>
                      modal.confirm({
                        title: `Phê duyệt kết quả của ${result.employeeName}?`,
                        content: 'Kết quả sẽ được khóa và chụp snapshot sau khi phê duyệt.',
                        okText: 'Phê duyệt',
                        onOk: () => mutation.mutateAsync({ action: 'approve' }),
                      })
                    }
                  >
                    Phê duyệt kết quả
                  </Button>
                </span>
              </Tooltip>
            </Space>
          </Form>
        </div>
      )}

      {/* Calibration Audit Trail */}
      {detail.calibrations.length > 0 && (
        <div className="head-review-inner" style={{ background: '#f8fafc', borderRadius: 10, padding: 14, border: '1px solid #e2e8f0' }}>
          <h3 style={{ marginTop: 0, fontSize: 14 }}>Lịch sử hiệu chỉnh ({detail.calibrations.length})</h3>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {detail.calibrations.map((c) => (
              <li key={c.id} style={{ marginBottom: 6, fontSize: 13 }}>
                <strong>{c.actorName}</strong> · {formatDateTime(c.createdAt)} — Perf {formatScore(c.oldPerformance)} → {formatScore(c.newPerformance)}, Pot {formatScore(c.oldPotential)} → {formatScore(c.newPotential)}, Ô {c.oldBox} → {c.newBox}
                <div style={{ color: '#475569' }}>{c.reason}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Space>
  );
}
