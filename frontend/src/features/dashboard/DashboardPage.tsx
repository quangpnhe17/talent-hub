import { useState } from 'react';
import {
  Button,
  Empty,
  Progress,
  Skeleton,
} from 'antd';
import {
  AimOutlined,
  ArrowRightOutlined,
  AuditOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FileProtectOutlined,
  FormOutlined,
  TrophyOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { DashboardDto } from '@/shared/types/api';
import HeadDashboard from './HeadDashboard';
import HrbpDashboard from './HrbpDashboard';
import { useAuth } from '@/app/AuthContext';
import { formatDate, formatScore } from '@/shared/utils/format';
import {
  ASSESSMENT_SOURCE_META,
  getBoxShortName,
  getGoalStatusMeta,
} from '@/shared/utils/labels';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspaceMetricCard from '@/shared/components/WorkspaceMetricCard';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedCycleId, setSelectedCycleId] = useState<string | undefined>(undefined);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard', selectedCycleId ?? 'default'],
    queryFn: () =>
      apiRequest<DashboardDto>(selectedCycleId ? `/dashboard?cycleId=${selectedCycleId}` : '/dashboard'),
  });

  if (isLoading) {
    return <Skeleton active paragraph={{ rows: 10 }} />;
  }

  if (isError || !data) {
    return (
      <WorkspaceQueryError
        error={error}
        message="Không thể tải dữ liệu tổng quan."
        retry={() => refetch()}
      />
    );
  }

  const caps = user?.capabilities;
  const isSysAdminOnly = Boolean(caps?.isSysAdmin && !caps?.isHead && !caps?.isHrbp);
  const isHead = Boolean(caps?.isHead);
  const isHrbp = Boolean(caps?.isHrbp);

  // =========================================================================
  // 1. SYSADMIN CONSOLE
  // =========================================================================
  if (isSysAdminOnly) {
    return (
      <div>
        <WorkspacePageHeader
          title="Bảng điều khiển Quản trị hệ thống"
          subtitle="Quản lý tài khoản, phân quyền vai trò và theo dõi nhật ký bảo mật."
          actions={
            <>
              <Button icon={<AuditOutlined />} onClick={() => navigate('/audit-logs')}>
                Nhật ký hệ thống
              </Button>
              <Button type="primary" icon={<UserSwitchOutlined />} onClick={() => navigate('/accounts')}>
                Quản lý tài khoản
              </Button>
            </>
          }
        />

        <div className="th-metrics">
          <WorkspaceMetricCard
            label="Tổng tài khoản"
            value={data.totalAccountsCount ?? 0}
            description="Tài khoản trong hệ thống"
            icon={<UserSwitchOutlined />}
            tone="blue"
            to="/accounts"
          />
          <WorkspaceMetricCard
            label="Đang hoạt động"
            value={data.activeAccountsCount ?? 0}
            description="Tài khoản được phép đăng nhập"
            icon={<CheckCircleOutlined />}
            tone="green"
            to="/accounts"
          />
          <WorkspaceMetricCard
            label="Chờ đổi mật khẩu"
            value={data.mustChangePasswordCount ?? 0}
            description="Tài khoản dùng mật khẩu tạm"
            icon={<ClockCircleOutlined />}
            tone={(data.mustChangePasswordCount ?? 0) > 0 ? 'orange' : 'purple'}
            to="/accounts"
          />
          <WorkspaceMetricCard
            label="Thao tác kiểm toán"
            value={data.recentAuditCount ?? 0}
            description="Trong 7 ngày gần nhất"
            icon={<AuditOutlined />}
            tone="purple"
            to="/audit-logs"
          />
        </div>

        <div className="th-responsive-grid">
          <section className="th-panel">
            <div className="th-panel-header">
              <h2>Tài khoản &amp; Phân quyền</h2>
              <Link to="/accounts" style={{ color: '#0754f7', fontWeight: 600 }}>
                Mở quản lý <ArrowRightOutlined />
              </Link>
            </div>
            <p style={{ margin: 0, color: '#475569', lineHeight: 1.6 }}>
              Cấp tài khoản mới cho nhân sự, phân quyền Quản trị hệ thống / Trưởng phòng ban / Nhân sự (HRBP) và đặt lại mật khẩu tạm thời.
            </p>
          </section>

          <section className="th-panel">
            <div className="th-panel-header">
              <h2>Nhật ký hệ thống (Audit Logs)</h2>
              <Link to="/audit-logs" style={{ color: '#0754f7', fontWeight: 600 }}>
                Xem nhật ký <ArrowRightOutlined />
              </Link>
            </div>
            <p style={{ margin: 0, color: '#475569', lineHeight: 1.6 }}>
              Tra cứu lịch sử phân quyền, đặt lại mật khẩu, công bố kỳ đánh giá và hiệu chỉnh điểm 9-Box theo thời gian thực.
            </p>
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. BU HEAD WORKSPACE (DESIGN STANDARD)
  // =========================================================================
  if (isHead) {
    return <HeadDashboard data={data} onCycleChange={setSelectedCycleId} />;
  }

  // =========================================================================
  // 3. HRBP OPERATIONS CENTER
  // =========================================================================
  if (isHrbp) {
    return <HrbpDashboard data={data} onCycleChange={setSelectedCycleId} />;
  }

  // =========================================================================
  // 4. EMPLOYEE / PM / TL / MENTOR PERSONAL WORKSPACE
  // =========================================================================
  return (
    <div>
      <WorkspacePageHeader
        title={`Xin chào, ${user?.fullName}`}
        subtitle={`${user?.title} · ${user?.grade}`}
        actions={
          <>
            <Button icon={<AimOutlined />} onClick={() => navigate('/goals')}>
              Mục tiêu phát triển
            </Button>
            <Button type="primary" icon={<FormOutlined />} onClick={() => navigate('/tasks')}>
              Nhiệm vụ đánh giá {data.pendingTasksCount > 0 ? `(${data.pendingTasksCount})` : ''}
            </Button>
          </>
        }
      />

      <div className="th-metrics">
        <WorkspaceMetricCard
          label="Phiếu đánh giá chờ nộp"
          value={data.pendingTasksCount}
          description={data.pendingTasksCount > 0 ? 'Cần hoàn thành trước hạn' : 'Đã hoàn thành tất cả'}
          icon={<FormOutlined />}
          tone={data.pendingTasksCount > 0 ? 'blue' : 'green'}
          to="/tasks"
        />
        <WorkspaceMetricCard
          label="Mục tiêu đang thực hiện"
          value={data.activeGoalsCount}
          description={data.overdueGoalsCount > 0 ? `${data.overdueGoalsCount} mục tiêu quá hạn` : 'Đúng tiến độ'}
          icon={data.overdueGoalsCount > 0 ? <ExclamationCircleOutlined /> : <AimOutlined />}
          tone={data.overdueGoalsCount > 0 ? 'orange' : 'green'}
          to="/goals"
        />
        <WorkspaceMetricCard
          label="Kế hoạch phát triển (IDP)"
          value={data.activePlansCount}
          description="Kế hoạch đang hoạt động"
          icon={<FileProtectOutlined />}
          tone="purple"
          to="/plans"
        />
        <WorkspaceMetricCard
          label="Kết quả gần nhất"
          value={data.myLatestBox ? `Ô ${data.myLatestBox}` : '—'}
          description={data.myLatestBox ? getBoxShortName(data.myLatestBox) : (data.myLatestCycleName || 'Chưa công bố')}
          icon={<TrophyOutlined />}
          tone="blue"
          to="/my/results"
        />
      </div>

      <div className="th-responsive-grid">
        <section className="th-panel">
          <div className="th-panel-header">
            <h2>Kết quả đánh giá gần nhất</h2>
            <Link to="/my/results" style={{ color: '#0754f7', fontWeight: 600 }}>
              Chi tiết <ArrowRightOutlined />
            </Link>
          </div>
          {data.myLatestCycleName ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                <span style={{ color: '#475569', fontWeight: 600 }}>{data.myLatestCycleName}</span>
                <WorkspaceStatusPill tone={data.myLatestBox ? 'blue' : 'amber'}>
                  {data.myLatestBox ? `Ô ${data.myLatestBox} · ${getBoxShortName(data.myLatestBox)}` : 'Chưa đủ dữ liệu'}
                </WorkspaceStatusPill>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, marginBottom: 16 }}>
                <div style={{ background: '#f8fafc', border: '1px solid #e6edf7', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 13.5, color: '#475569' }}>Hiệu suất (Performance)</div>
                  <div className="th-num" style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>
                    {data.myLatestPerformance != null ? formatScore(data.myLatestPerformance) : '—'}
                    {data.myLatestPerformance != null && <span style={{ fontSize: 14, fontWeight: 500, color: '#64748b' }}> / 5</span>}
                  </div>
                </div>
                <div style={{ background: '#f8fafc', border: '1px solid #e6edf7', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 13.5, color: '#475569' }}>Tiềm năng (Potential)</div>
                  <div className="th-num" style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>
                    {data.myLatestPotential != null ? formatScore(data.myLatestPotential) : '—'}
                    {data.myLatestPotential != null && <span style={{ fontSize: 14, fontWeight: 500, color: '#64748b' }}> / 5</span>}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Button onClick={() => navigate('/plans')}>Kế hoạch phát triển ({data.activePlansCount})</Button>
                <Button type="link" onClick={() => navigate('/my/history')}>Xem lịch sử các kỳ</Button>
              </div>
            </div>
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có kỳ đánh giá nào được công bố cho bạn." />
          )}
        </section>

        <section className="th-panel">
          <div className="th-panel-header">
            <h2>Mục tiêu phát triển hiện tại ({data.activeGoalsCount})</h2>
            <Link to="/goals" style={{ color: '#0754f7', fontWeight: 600 }}>
              Quản lý <ArrowRightOutlined />
            </Link>
          </div>
          {data.recentGoals.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Bạn chưa có mục tiêu phát triển nào đang thực hiện." />
          ) : (
            <ul className="th-action-list">
              {data.recentGoals.map((g) => {
                const st = getGoalStatusMeta(g.status);
                return (
                  <li key={g.goalId}>
                    <Link to={`/goals/${g.goalId}`} style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: 8, flexWrap: 'wrap' }}>
                        <span>
                          <strong style={{ fontSize: 15 }}>{g.competency || g.title}</strong>
                          {g.competency && <div style={{ color: '#64748b', fontSize: 12 }}>Hoạt động: {g.title}</div>}
                        </span>
                        <span style={{ display: 'inline-flex', gap: 6 }}>
                          <WorkspaceStatusPill tone={mapAntColorToTone(st.color)}>{st.label}</WorkspaceStatusPill>
                          {g.isOverdue && <WorkspaceStatusPill tone="red">Quá hạn</WorkspaceStatusPill>}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                        <Progress percent={g.progress} size="small" strokeColor="#0754f7" style={{ width: 160, margin: 0 }} />
                        <span style={{ fontSize: 13, color: '#64748b' }}>Hạn: {formatDate(g.dueOn)}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {data.upcomingTasks.length > 0 && (
        <section className="th-panel">
          <div className="th-panel-header">
            <h2>Phiếu đánh giá sắp đến hạn</h2>
            <Link to="/tasks" style={{ color: '#0754f7', fontWeight: 600 }}>
              Xem tất cả <ArrowRightOutlined />
            </Link>
          </div>
          <ul className="th-action-list">
            {data.upcomingTasks.map((t) => {
              const src = ASSESSMENT_SOURCE_META[t.source];
              return (
                <li key={t.taskId}>
                  <Link to={`/tasks/${t.taskId}`}>
                    <WorkspaceStatusPill tone={mapAntColorToTone(src?.color)}>
                      {src?.label ?? t.source}
                    </WorkspaceStatusPill>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: 15 }}>{t.employeeName}</strong>
                      <span style={{ fontSize: 13, color: '#64748b' }}>
                        {t.cycleName} · Hạn nộp: {formatDate(t.submissionEnd)}
                      </span>
                    </div>
                    <Button type="primary" size="small">Thực hiện</Button>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
