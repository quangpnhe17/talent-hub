import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useEffect, useMemo, useState } from 'react';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import { Link } from 'react-router-dom';
import {
  Button,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Pagination,
  Progress,
  Segmented,
  Select,
  Skeleton,
  Space,
  Tabs,
  Tag,
  Tooltip,
} from 'antd';
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  PlusOutlined,
  SolutionOutlined,
  StopOutlined,
  SwapOutlined,
  TeamOutlined,
  UnorderedListOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type {
  EmployeeDto,
  MentorAssignmentDto,
  MentorCoverageDto,
  MentorFocusArea,
  MentorProfileDto,
  PagedResult,
} from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getMentorFocusMeta, MENTOR_FOCUS_META } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';
import './mentoring.css';

const FOCUS_OPTIONS = (Object.keys(MENTOR_FOCUS_META) as MentorFocusArea[]).map((k) => ({
  value: k,
  label: MENTOR_FOCUS_META[k].label,
}));

function FocusTag({ area }: { area?: string | null }) {
  const meta = getMentorFocusMeta(area);
  return <Tag color={meta.color} style={{ marginInlineEnd: 0 }}>{meta.label}</Tag>;
}

function isGovernanceOrHrRole(title: string, grade: string) {
  const t = title.toLowerCase();
  const g = grade.toLowerCase();
  return g === 'director' || t.includes('giám đốc') || t.includes('hr business partner') || t.includes('quản trị hệ thống');
}

export default function MentoringPage({ embedded = false }: { embedded?: boolean }) {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const canSeeCoverage = isHrbp || Boolean(user?.capabilities.isHead);
  const qc = useQueryClient();

  // ---- Bộ lọc danh sách Mentor ----
  const [mentorSearch, setMentorSearch] = useState('');
  const [mentorFocus, setMentorFocus] = useState<MentorFocusArea | undefined>();
  const [mentorStatusFilter, setMentorStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [mentorViewMode, setMentorViewMode] = useState<'grid' | 'list'>('grid');
  const [gridPage, setGridPage] = useState(1);
  const [selectedMentorId, setSelectedMentorId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'info' | 'mentees' | 'history'>('info');

  // ---- Modals ----
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registerForm] = Form.useForm();
  const [editTarget, setEditTarget] = useState<MentorProfileDto | null>(null);
  const [editForm] = Form.useForm();

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm();
  const [replaceTarget, setReplaceTarget] = useState<MentorAssignmentDto | null>(null);
  const [replaceForm] = Form.useForm();
  const [endTarget, setEndTarget] = useState<MentorAssignmentDto | null>(null);
  const [endForm] = Form.useForm();

  // Toàn bộ hồ sơ Mentor thực tế
  const allMentorsQuery = useQuery({
    queryKey: ['mentors', 'all'],
    queryFn: () => apiRequest<PagedResult<MentorProfileDto>>('/mentors?page=1&pageSize=100'),
  });
  const allMentors = allMentorsQuery.data?.items ?? [];
  const activeMentors = useMemo(() => allMentors.filter((m) => m.isActive), [allMentors]);

  const filteredMentors = useMemo(() => {
    const q = mentorSearch.trim().toLowerCase();
    return allMentors
      .filter((m) => {
        if (mentorFocus && m.focusArea !== mentorFocus) return false;
        if (mentorStatusFilter === 'active' && !m.isActive) return false;
        if (mentorStatusFilter === 'inactive' && m.isActive) return false;
        if (!q) return true;
        return (
          m.employeeName.toLowerCase().includes(q) ||
          m.employeeCode.toLowerCase().includes(q) ||
          m.expertise.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.activeMentees.some((mt) => mt.fullName.toLowerCase().includes(q) || mt.code.toLowerCase().includes(q))
        );
      })
      .sort(
        (a, b) =>
          Number(b.isActive) - Number(a.isActive) ||
          b.activeMenteeCount - a.activeMenteeCount ||
          a.employeeCode.localeCompare(b.employeeCode),
      );
  }, [allMentors, mentorFocus, mentorSearch, mentorStatusFilter]);

  const GRID_PAGE_SIZE = 6;
  const pagedMentors = useMemo(() => {
    const start = (gridPage - 1) * GRID_PAGE_SIZE;
    return filteredMentors.slice(start, start + GRID_PAGE_SIZE);
  }, [filteredMentors, gridPage]);

  const selectedMentor = useMemo(
    () => filteredMentors.find((m) => m.id === selectedMentorId) ?? filteredMentors[0] ?? null,
    [filteredMentors, selectedMentorId],
  );

  useEffect(() => {
    if (selectedMentor && selectedMentor.id !== selectedMentorId) {
      setSelectedMentorId(selectedMentor.id);
    }
  }, [selectedMentor, selectedMentorId]);

  // Lịch sử phân công thực tế của Mentor đang chọn
  const selectedMentorHistoryQuery = useQuery({
    queryKey: ['mentor-assignments', 'by-mentor', selectedMentor?.employeeId],
    queryFn: () =>
      apiRequest<PagedResult<MentorAssignmentDto>>(
        `/mentor-assignments?mentorId=${selectedMentor?.employeeId}&page=1&pageSize=50`,
      ),
    enabled: Boolean(selectedMentor?.employeeId) && detailTab === 'history',
  });

  // Thống kê phủ sóng + danh sách nhân sự thực tế chưa có Mentor
  const unassignedQuery = useQuery({
    queryKey: ['mentor-coverage', 'unassigned-sidebar'],
    queryFn: () => apiRequest<MentorCoverageDto>('/mentors/coverage?withoutMentorOnly=true&page=1&pageSize=50'),
    enabled: canSeeCoverage,
  });
  const coverage = unassignedQuery.data;

  const unassignedSorted = useMemo(() => {
    const items = coverage?.employees.items ?? [];
    return [...items].sort((a, b) => {
      const aGov = isGovernanceOrHrRole(a.title, a.grade) ? 1 : 0;
      const bGov = isGovernanceOrHrRole(b.title, b.grade) ? 1 : 0;
      return aGov - bGov || a.code.localeCompare(b.code);
    });
  }, [coverage?.employees.items]);

  const { data: employees } = useQuery({
    queryKey: ['employees-active-select'],
    queryFn: () => apiRequest<PagedResult<EmployeeDto>>('/employees?status=Active&pageSize=100'),
    enabled: isHrbp && (createOpen || registerOpen),
  });

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ['mentors'] });
    qc.invalidateQueries({ queryKey: ['mentor-assignments'] });
    qc.invalidateQueries({ queryKey: ['mentor-coverage'] });
  };

  const registerMutation = useMutation({
    mutationFn: (vals: { employeeId: string; focusArea: MentorFocusArea; expertise: string; maxMentees: number }) =>
      apiRequest<MentorProfileDto>('/mentors', { method: 'POST', body: vals }),
    onSuccess: (dto) => {
      message.success(`Đã đăng ký ${dto.employeeName} làm Mentor.`);
      setRegisterOpen(false);
      registerForm.resetFields();
      invalidateAll();
    },
    onError: (err) => handleApiFormError(err, registerForm),
  });

  const updateMentorMutation = useMutation({
    mutationFn: ({ target, vals }: { target: MentorProfileDto; vals: { focusArea: MentorFocusArea; expertise: string; maxMentees: number; isActive: boolean } }) =>
      apiRequest<MentorProfileDto>(`/mentors/${target.id}`, { method: 'PUT', body: vals, ifMatch: target.rowVersion }),
    onSuccess: () => {
      message.success('Đã cập nhật hồ sơ Mentor.');
      setEditTarget(null);
      editForm.resetFields();
      invalidateAll();
    },
    onError: (err) => handleApiFormError(err, editForm),
  });

  const toggleMentorActive = (m: MentorProfileDto) => {
    const next = !m.isActive;
    Modal.confirm({
      title: next ? `Kích hoạt lại Mentor ${m.employeeName}?` : `Ngừng Mentor ${m.employeeName}?`,
      content: next
        ? 'Mentor sẽ xuất hiện lại trong danh sách chọn khi phân công Mentee.'
        : 'Mentor sẽ không được phân công thêm Mentee. Chỉ ngừng được khi không còn Mentee đang hướng dẫn.',
      okText: next ? 'Kích hoạt' : 'Ngừng',
      okButtonProps: { danger: !next },
      cancelText: 'Hủy',
      onOk: () =>
        apiRequest<MentorProfileDto>(`/mentors/${m.id}`, {
          method: 'PUT',
          body: { focusArea: m.focusArea, expertise: m.expertise, maxMentees: m.maxMentees, isActive: next },
          ifMatch: m.rowVersion,
        })
          .then(() => {
            message.success(next ? 'Đã kích hoạt lại Mentor.' : 'Đã ngừng Mentor.');
            invalidateAll();
          })
          .catch((err) => handleApiFormError(err)),
    });
  };

  const createMutation = useMutation({
    mutationFn: (vals: { mentorId: string; menteeId: string; startOn: dayjs.Dayjs; endOn?: dayjs.Dayjs; reason: string }) =>
      apiRequest<MentorAssignmentDto>('/mentor-assignments', {
        method: 'POST',
        body: {
          mentorId: vals.mentorId,
          menteeId: vals.menteeId,
          startOn: vals.startOn.format('YYYY-MM-DD'),
          endOn: vals.endOn ? vals.endOn.format('YYYY-MM-DD') : null,
          reason: vals.reason,
        },
      }),
    onSuccess: () => {
      message.success('Phân công Mentee thành công.');
      setCreateOpen(false);
      createForm.resetFields();
      invalidateAll();
    },
    onError: (err) => handleApiFormError(err, createForm),
  });

  const replaceMutation = useMutation({
    mutationFn: (vals: { newMentorId: string; effectiveOn: dayjs.Dayjs; reason: string }) => {
      if (!replaceTarget) throw new Error('No target');
      return apiRequest<MentorAssignmentDto>(`/mentor-assignments/${replaceTarget.id}/replace`, {
        method: 'POST',
        body: { newMentorId: vals.newMentorId, effectiveOn: vals.effectiveOn.format('YYYY-MM-DD'), reason: vals.reason },
        ifMatch: replaceTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success('Đã thay đổi Mentor thành công.');
      setReplaceTarget(null);
      replaceForm.resetFields();
      invalidateAll();
    },
    onError: (err) => handleApiFormError(err, replaceForm),
  });

  const endMutation = useMutation({
    mutationFn: (vals: { endOn: dayjs.Dayjs; reason: string }) => {
      if (!endTarget) throw new Error('No target');
      return apiRequest<MentorAssignmentDto>(`/mentor-assignments/${endTarget.id}/end`, {
        method: 'POST',
        body: { endOn: vals.endOn.format('YYYY-MM-DD'), reason: vals.reason },
        ifMatch: endTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success('Đã kết thúc phân công Mentor.');
      setEndTarget(null);
      endForm.resetFields();
      invalidateAll();
    },
    onError: (err) => handleApiFormError(err, endForm),
  });

  const mentorEmployeeIds = new Set(allMentors.map((m) => m.employeeId));
  const mentorOptions = (excludeEmployeeId?: string) =>
    activeMentors
      .filter((m) => m.employeeId !== excludeEmployeeId)
      .map((m) => {
        const full = m.activeMenteeCount >= m.maxMentees;
        return {
          value: m.employeeId,
          disabled: full,
          label: `${m.employeeName} (${m.employeeCode}) — ${getMentorFocusMeta(m.focusArea).label} · ${m.activeMenteeCount}/${m.maxMentees} Mentee${full ? ' · đã đủ' : ''}`,
        };
      });

  const formSelectedMentorId = Form.useWatch('mentorId', createForm);
  const formSelectedMentor = activeMentors.find((m) => m.employeeId === formSelectedMentorId);
  const menteeOptions = (employees?.items ?? [])
    .filter((e) => e.id !== formSelectedMentorId)
    .map((e) => ({ value: e.id, label: `${e.code} — ${e.fullName} (${e.grade})` }));
  const registerOptions = (employees?.items ?? [])
    .filter((e) => !mentorEmployeeIds.has(e.id))
    .map((e) => ({ value: e.id, label: `${e.code} — ${e.fullName} · ${e.title}` }));

  const openAssign = (mentorEmployeeId?: string, menteeEmployeeId?: string) => {
    createForm.resetFields();
    createForm.setFieldsValue({ mentorId: mentorEmployeeId, menteeId: menteeEmployeeId, startOn: dayjs() });
    setCreateOpen(true);
  };

  const openRegister = () => {
    registerForm.resetFields();
    registerForm.setFieldsValue({ focusArea: 'Technical', maxMentees: 3 });
    setRegisterOpen(true);
  };

  const noMentorYet = !allMentorsQuery.isLoading && activeMentors.length === 0;

  const headerAction = isHrbp && (
    <Space>
      <Button icon={<PlusOutlined />} onClick={openRegister}>
        Đăng ký Mentor
      </Button>
      <Tooltip title={noMentorYet ? 'Cần đăng ký ít nhất 1 Mentor trước' : undefined}>
        <Button type="primary" icon={<UserAddOutlined />} disabled={noMentorYet} onClick={() => openAssign()}>
          Phân công Mentee
        </Button>
      </Tooltip>
    </Space>
  );

  const coveragePct = coverage?.activeEmployees
    ? Math.round((coverage.withMentor * 100) / coverage.activeEmployees)
    : 0;

  return (
    <div className={embedded ? undefined : 'th-list-page'}>
      {!embedded && (
        <WorkspacePageHeader
          title="Mentoring"
          subtitle="Quản lý và theo dõi hoạt động mentor – mentee trong tổ chức."
          actions={headerAction}
        />
      )}

      {coverage && (
        <div className="th-mentoring-kpi-grid">
          <div className="th-mentoring-kpi th-mentoring-kpi--blue">
            <span className="th-mentoring-kpi__icon"><TeamOutlined /></span>
            <div className="th-mentoring-kpi__body">
              <span className="th-mentoring-kpi__label">Nhân sự đang làm việc</span>
              <span className="th-mentoring-kpi__value">{coverage.activeEmployees}</span>
            </div>
          </div>

          <div className="th-mentoring-kpi th-mentoring-kpi--green">
            <span className="th-mentoring-kpi__icon"><CheckCircleOutlined /></span>
            <div className="th-mentoring-kpi__body">
              <span className="th-mentoring-kpi__label">Đã có Mentor</span>
              <span className="th-mentoring-kpi__value">{coverage.withMentor}</span>
              <span className="th-mentoring-kpi__sub">{coveragePct}% nhân sự</span>
            </div>
          </div>

          <div className="th-mentoring-kpi th-mentoring-kpi--amber">
            <span className="th-mentoring-kpi__icon"><ExclamationCircleOutlined /></span>
            <div className="th-mentoring-kpi__body">
              <span className="th-mentoring-kpi__label">Chưa có Mentor</span>
              <span className="th-mentoring-kpi__value">{coverage.withoutMentor}</span>
              <span className="th-mentoring-kpi__sub">Cần phân công sớm</span>
            </div>
          </div>

          <div
            className="th-mentoring-kpi th-mentoring-kpi--purple is-clickable"
            onClick={() => {
              setMentorStatusFilter('active');
              setGridPage(1);
            }}
          >
            <span className="th-mentoring-kpi__icon"><SolutionOutlined /></span>
            <div className="th-mentoring-kpi__body">
              <span className="th-mentoring-kpi__label">Mentor đang hoạt động</span>
              <span className="th-mentoring-kpi__value">{coverage.activeMentors}</span>
            </div>
          </div>
        </div>
      )}

      <div className={`th-mentoring-workspace ${!canSeeCoverage ? 'no-unassigned' : ''}`}>
        {/* Cột trái: Bộ lọc + Lưới thẻ Mentor (hoặc danh sách) */}
        <div className="th-mentoring-left-col">
          <div className="th-mentoring-toolbar">
            <Input.Search
              allowClear
              placeholder="Tìm mentor hoặc mentee theo tên, mã, chuyên môn..."
              style={{ flex: 1, minWidth: 190 }}
              value={mentorSearch}
              onChange={(e) => {
                setMentorSearch(e.target.value);
                setGridPage(1);
              }}
            />
            <Select
              allowClear
              placeholder="Lĩnh vực: Tất cả"
              style={{ width: 165 }}
              options={FOCUS_OPTIONS}
              value={mentorFocus}
              onChange={(v) => {
                setMentorFocus(v);
                setGridPage(1);
              }}
            />
            <Select
              style={{ width: 150 }}
              value={mentorStatusFilter}
              onChange={(v) => {
                setMentorStatusFilter(v);
                setGridPage(1);
              }}
              options={[
                { value: 'all', label: 'Trạng thái: Tất cả' },
                { value: 'active', label: 'Đang hoạt động' },
                { value: 'inactive', label: 'Tạm ngưng' },
              ]}
            />
            <Segmented
              value={mentorViewMode}
              onChange={(v) => setMentorViewMode(v as 'grid' | 'list')}
              options={[
                { value: 'grid', icon: <AppstoreOutlined /> },
                { value: 'list', icon: <UnorderedListOutlined /> },
              ]}
            />
          </div>

          {allMentorsQuery.isLoading ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : filteredMentors.length === 0 ? (
            <section className="th-panel" style={{ padding: 28 }}>
              <Empty description="Không có Mentor phù hợp bộ lọc." />
            </section>
          ) : mentorViewMode === 'grid' ? (
            <>
              <div className="th-mentor-card-grid">
                {pagedMentors.map((m, idx) => {
                  const isSelected = selectedMentor?.id === m.id;
                  const isFull = m.activeMenteeCount >= m.maxMentees;
                  return (
                    <div
                      key={m.id}
                      className={`th-mentor-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedMentorId(m.id)}
                    >
                      <div className="th-mentor-tile__head">
                        <WorkspaceAvatar className="th-avatar-circle" name={m.employeeName} tone={idx % 5} />
                        <div className="th-mentor-tile__info">
                          <div className="th-mentor-tile__name">{m.employeeName}</div>
                          <div className="th-mentor-tile__title">
                            {m.title} · {m.grade}
                          </div>
                          <div style={{ marginTop: 4 }}>
                            <Tag color="purple" style={{ marginInlineEnd: 0, fontSize: 11 }}>
                              Mentor
                            </Tag>
                          </div>
                        </div>
                      </div>

                      <div className="th-mentor-tile__tags">
                        <FocusTag area={m.focusArea} />
                        <Tag style={{ marginInlineEnd: 0, color: '#475569' }}>{m.employeeCode}</Tag>
                      </div>

                      <div className="th-mentor-tile__footer">
                        <span className="th-mentor-tile__count" style={{ color: isFull ? '#dc2626' : '#334155' }}>
                          <TeamOutlined />
                          <span>
                            {m.activeMenteeCount}/{m.maxMentees} Mentee
                          </span>
                        </span>
                        <span className={`th-status-dot ${m.isActive ? 'th-status-dot--active' : 'th-status-dot--paused'}`}>
                          {m.isActive ? 'Đang hoạt động' : 'Tạm ngưng'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="th-mentor-grid-pagination">
                <span>
                  Hiển thị {(gridPage - 1) * GRID_PAGE_SIZE + 1} –{' '}
                  {Math.min(gridPage * GRID_PAGE_SIZE, filteredMentors.length)} trên {filteredMentors.length} mentor
                </span>
                <Pagination
                  size="small"
                  current={gridPage}
                  pageSize={GRID_PAGE_SIZE}
                  total={filteredMentors.length}
                  onChange={(p) => setGridPage(p)}
                  showSizeChanger={false}
                />
              </div>
            </>
          ) : (
            <section className="th-panel th-table-surface">
              <WorkspaceTable<MentorProfileDto>
                rowKey="id"
                size="small"
                dataSource={filteredMentors}
                pagination={{ pageSize: 10, showSizeChanger: false }}
                onRow={(record) => ({
                  onClick: () => setSelectedMentorId(record.id),
                  style: {
                    cursor: 'pointer',
                    background: selectedMentor?.id === record.id ? '#eff6ff' : undefined,
                  },
                })}
                columns={[
                  {
                    title: 'Mentor',
                    render: (_, r, idx) => (
                      <span className="th-person-cell-plain">
                        <WorkspaceAvatar className="th-avatar-circle" name={r.employeeName} tone={idx % 5} />
                        <span>
                          <strong>{r.employeeName}</strong>{' '}
                          <span style={{ color: '#64748b', fontSize: 12 }}>({r.employeeCode})</span>
                          <div style={{ color: '#64748b', fontSize: 12 }}>{r.title}</div>
                        </span>
                      </span>
                    ),
                  },
                  { title: 'Lĩnh vực', width: 165, render: (_, r) => <FocusTag area={r.focusArea} /> },
                  {
                    title: 'Sức chứa',
                    width: 110,
                    render: (_, r) => (
                      <strong style={{ color: r.activeMenteeCount >= r.maxMentees ? '#dc2626' : '#0f172a' }}>
                        {r.activeMenteeCount}/{r.maxMentees}
                      </strong>
                    ),
                  },
                  {
                    title: 'Trạng thái',
                    width: 125,
                    render: (_, r) => (
                      <span className={`th-status-dot ${r.isActive ? 'th-status-dot--active' : 'th-status-dot--paused'}`}>
                        {r.isActive ? 'Đang hoạt động' : 'Tạm ngưng'}
                      </span>
                    ),
                  },
                ]}
              />
            </section>
          )}
        </div>

        {/* Cột giữa: Chi tiết Mentor đang chọn (Thông tin / Danh sách mentee / Lịch sử) */}
        <aside className="th-mentor-detail-panel">
          {!selectedMentor ? (
            <Empty description="Chọn một Mentor bên trái để xem chi tiết" />
          ) : (
            <>
              <div className="th-mentor-detail-head">
                <WorkspaceAvatar className="th-avatar-circle" name={selectedMentor.employeeName} tone={0} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 16, color: '#0f172a' }}>{selectedMentor.employeeName}</strong>
                    <Tag color="purple" style={{ marginInlineEnd: 0 }}>Mentor</Tag>
                  </div>
                  <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                    {selectedMentor.title} · {selectedMentor.grade}
                  </div>
                </div>
                {isHrbp && (
                  <Tooltip title="Sửa hồ sơ Mentor">
                    <Button
                      size="small"
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => {
                        setEditTarget(selectedMentor);
                        editForm.setFieldsValue({
                          focusArea: selectedMentor.focusArea,
                          expertise: selectedMentor.expertise,
                          maxMentees: selectedMentor.maxMentees,
                        });
                      }}
                    />
                  </Tooltip>
                )}
              </div>

              <Tabs
                size="small"
                activeKey={detailTab}
                onChange={(k) => setDetailTab(k as 'info' | 'mentees' | 'history')}
                items={[
                  {
                    key: 'info',
                    label: (
                      <Space size={4}>
                        <InfoCircleOutlined />
                        <span>Thông tin</span>
                      </Space>
                    ),
                    children: (
                      <div>
                        <div className="th-mentor-detail-card">
                          <h4>Thông tin Mentor</h4>
                          <div className="th-mentor-detail-rows">
                            <div className="th-mentor-detail-row">
                              <span className="th-mentor-detail-row__label">Mã nhân sự</span>
                              <span className="th-mentor-detail-row__val">{selectedMentor.employeeCode}</span>
                            </div>
                            <div className="th-mentor-detail-row">
                              <span className="th-mentor-detail-row__label">Lĩnh vực</span>
                              <span className="th-mentor-detail-row__val">
                                <FocusTag area={selectedMentor.focusArea} />
                              </span>
                            </div>
                            <div className="th-mentor-detail-row">
                              <span className="th-mentor-detail-row__label">Trạng thái</span>
                              <span className="th-mentor-detail-row__val">
                                <Tag color={selectedMentor.isActive ? 'green' : 'orange'} style={{ marginInlineEnd: 0 }}>
                                  {selectedMentor.isActive ? 'Đang hoạt động' : 'Tạm ngưng'}
                                </Tag>
                              </span>
                            </div>
                            <div className="th-mentor-detail-row">
                              <span className="th-mentor-detail-row__label">Số mentee hiện tại</span>
                              <span className="th-mentor-detail-row__val">
                                <strong
                                  style={{
                                    color:
                                      selectedMentor.activeMenteeCount >= selectedMentor.maxMentees
                                        ? '#dc2626'
                                        : '#0f172a',
                                  }}
                                >
                                  {selectedMentor.activeMenteeCount} / {selectedMentor.maxMentees}
                                </strong>
                              </span>
                            </div>
                          </div>
                          <Progress
                            percent={
                              selectedMentor.maxMentees
                                ? Math.round((selectedMentor.activeMenteeCount * 100) / selectedMentor.maxMentees)
                                : 0
                            }
                            size="small"
                            showInfo={false}
                            strokeColor={
                              selectedMentor.activeMenteeCount >= selectedMentor.maxMentees ? '#ef4444' : '#2563eb'
                            }
                            style={{ marginTop: 10, marginBottom: 0 }}
                          />
                        </div>

                        <div className="th-mentor-detail-card">
                          <h4>Chuyên môn hướng dẫn</h4>
                          <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.5 }}>
                            {selectedMentor.expertise}
                          </div>
                        </div>

                        {isHrbp && (
                          <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
                            <Button
                              type="primary"
                              size="small"
                              icon={<UserAddOutlined />}
                              disabled={!selectedMentor.isActive || selectedMentor.activeMenteeCount >= selectedMentor.maxMentees}
                              onClick={() => openAssign(selectedMentor.employeeId)}
                            >
                              {selectedMentor.activeMenteeCount >= selectedMentor.maxMentees
                                ? 'Đã đầy slot'
                                : 'Phân công Mentee'}
                            </Button>
                            <Button
                              size="small"
                              danger={selectedMentor.isActive}
                              onClick={() => toggleMentorActive(selectedMentor)}
                            >
                              {selectedMentor.isActive ? 'Tạm ngưng' : 'Kích hoạt lại'}
                            </Button>
                          </Space>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: 'mentees',
                    label: (
                      <Space size={4}>
                        <TeamOutlined />
                        <span>Danh sách mentee ({selectedMentor.activeMentees.length})</span>
                      </Space>
                    ),
                    children:
                      selectedMentor.activeMentees.length === 0 ? (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa phụ trách Mentee nào" />
                      ) : (
                        <div>
                          {selectedMentor.activeMentees.map((mt, idx) => (
                            <div key={mt.assignmentId} className="th-mentee-list-item">
                              <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                                <WorkspaceAvatar className="th-avatar-circle" name={mt.fullName} tone={idx % 5} />
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 600, fontSize: 13, color: '#0f172a' }}>{mt.fullName}</div>
                                  <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                    {mt.code} · Từ {formatDate(mt.startOn)}
                                  </div>
                                </div>
                              </div>
                              <Link to={`/mentoring/${mt.assignmentId}`}>
                                <Button size="small" icon={<EyeOutlined />}>
                                  Chi tiết
                                </Button>
                              </Link>
                            </div>
                          ))}
                        </div>
                      ),
                  },
                  {
                    key: 'history',
                    label: (
                      <Space size={4}>
                        <HistoryOutlined />
                        <span>Lịch sử</span>
                      </Space>
                    ),
                    children: selectedMentorHistoryQuery.isLoading ? (
                      <Skeleton active paragraph={{ rows: 4 }} />
                    ) : (selectedMentorHistoryQuery.data?.items ?? []).length === 0 ? (
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có lịch sử phân công" />
                    ) : (
                      <div style={{ maxHeight: 380, overflowY: 'auto', paddingRight: 2 }}>
                        {(selectedMentorHistoryQuery.data?.items ?? []).map((h) => (
                          <div key={h.id} className="th-mentee-list-item">
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, fontSize: 13, color: '#0f172a' }}>
                                {h.menteeName}{' '}
                                <span style={{ color: '#64748b', fontSize: 11.5, fontWeight: 400 }}>({h.menteeCode})</span>
                              </div>
                              <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                {formatDate(h.startOn)} – {h.endOn ? formatDate(h.endOn) : 'Hiện tại'}
                              </div>
                            </div>
                            <Space size={2}>
                              <Tag color={h.isActive ? 'blue' : 'default'} style={{ marginInlineEnd: 2 }}>
                                {h.isActive ? 'Hiệu lực' : 'Kết thúc'}
                              </Tag>
                              <WorkspaceActionIcon title="Xem chi tiết" icon={<EyeOutlined />} to={`/mentoring/${h.id}`} />
                              {isHrbp && h.isActive && (
                                <>
                                  <WorkspaceActionIcon
                                    title="Đổi Mentor"
                                    icon={<SwapOutlined />}
                                    onClick={() => {
                                      setReplaceTarget(h);
                                      replaceForm.setFieldsValue({ effectiveOn: dayjs() });
                                    }}
                                  />
                                  <WorkspaceActionIcon
                                    title="Kết thúc phân công"
                                    icon={<StopOutlined />}
                                    danger
                                    onClick={() => {
                                      setEndTarget(h);
                                      endForm.setFieldsValue({ endOn: dayjs() });
                                    }}
                                  />
                                </>
                              )}
                            </Space>
                          </div>
                        ))}
                      </div>
                    ),
                  },
                ]}
              />
            </>
          )}
        </aside>

        {/* Cột phải: Những người chưa có mentor (dữ liệu thực tế) */}
        {canSeeCoverage && (
          <aside className="th-mentoring-unassigned-col">
            <div className="th-unassigned-col-head">
              <TeamOutlined style={{ color: '#2563eb', fontSize: 18, marginTop: 2 }} />
              <div>
                <h3>Những người chưa có mentor ({unassignedSorted.length})</h3>
                <p>Nhân sự đang làm việc chưa được gán mentor.</p>
              </div>
            </div>

            {unassignedQuery.isLoading ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : unassignedSorted.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Tất cả nhân sự đã có Mentor" />
            ) : (
              <div>
                {unassignedSorted.map((p, idx) => (
                    <div key={p.employeeId} className="th-unassigned-row">
                      <div className="th-unassigned-row__person">
                        <WorkspaceAvatar className="th-avatar-circle" name={p.fullName} tone={idx % 5} />
                        <div style={{ minWidth: 0 }}>
                          <div className="th-unassigned-row__name" title={`${p.fullName} (${p.code})`}>
                            {p.fullName}
                          </div>
                          <div className="th-unassigned-row__role" title={`${p.title} · ${p.grade}`}>
                            {p.title} · {p.grade}
                          </div>
                        </div>
                      </div>
                      {isHrbp && (
                        <Button
                          size="small"
                          type="default"
                          icon={<UserAddOutlined />}
                          disabled={noMentorYet}
                          onClick={() => {
                            const prefillMentor =
                              selectedMentor &&
                              selectedMentor.isActive &&
                              selectedMentor.activeMenteeCount < selectedMentor.maxMentees &&
                              selectedMentor.employeeId !== p.employeeId
                                ? selectedMentor.employeeId
                                : undefined;
                            openAssign(prefillMentor, p.employeeId);
                          }}
                        >
                          Phân công
                        </Button>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Đăng ký Mentor */}
      <Modal
        title="Đăng ký Mentor"
        open={registerOpen}
        onCancel={() => setRegisterOpen(false)}
        onOk={() => registerForm.submit()}
        confirmLoading={registerMutation.isPending}
        okText="Đăng ký"
        cancelText="Hủy"
      >
        <Form form={registerForm} layout="vertical" onFinish={(v) => registerMutation.mutate(v)}>
          <Form.Item name="employeeId" label="Nhân sự" rules={[{ required: true, message: 'Chọn nhân sự.' }]}>
            <Select showSearch optionFilterProp="label" options={registerOptions} placeholder="Chọn nhân sự chưa là Mentor" />
          </Form.Item>
          <Form.Item name="focusArea" label="Lĩnh vực hướng dẫn" rules={[{ required: true, message: 'Chọn lĩnh vực.' }]}>
            <Select options={FOCUS_OPTIONS} />
          </Form.Item>
          <Form.Item
            name="expertise"
            label="Chuyên môn cụ thể"
            rules={[{ required: true, message: 'Nhập chuyên môn hướng dẫn.' }, { max: 300 }]}
          >
            <Input.TextArea rows={2} placeholder="VD: Kiến trúc Backend .NET, thiết kế hệ thống thanh toán" />
          </Form.Item>
          <Form.Item name="maxMentees" label="Số Mentee tối đa" rules={[{ required: true, message: 'Nhập số Mentee tối đa.' }]}>
            <InputNumber min={1} max={20} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Sửa hồ sơ Mentor — ${editTarget?.employeeName ?? ''}`}
        open={Boolean(editTarget)}
        onCancel={() => setEditTarget(null)}
        onOk={() => editForm.submit()}
        confirmLoading={updateMentorMutation.isPending}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={(v) => editTarget && updateMentorMutation.mutate({ target: editTarget, vals: { ...v, isActive: editTarget.isActive } })}
        >
          <Form.Item name="focusArea" label="Lĩnh vực hướng dẫn" rules={[{ required: true }]}>
            <Select options={FOCUS_OPTIONS} />
          </Form.Item>
          <Form.Item name="expertise" label="Chuyên môn cụ thể" rules={[{ required: true, message: 'Nhập chuyên môn hướng dẫn.' }, { max: 300 }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item
            name="maxMentees"
            label="Số Mentee tối đa"
            extra={editTarget ? `Đang hướng dẫn ${editTarget.activeMenteeCount} Mentee.` : undefined}
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={20} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Phân công Mentee */}
      <Modal
        title="Phân công Mentee"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={() => createForm.submit()}
        confirmLoading={createMutation.isPending}
        okText="Phân công"
        cancelText="Hủy"
      >
        <Form form={createForm} layout="vertical" onFinish={(v) => createMutation.mutate(v)}>
          <Form.Item
            name="mentorId"
            label="Mentor"
            extra={formSelectedMentor ? `Chuyên môn: ${formSelectedMentor.expertise}` : 'Chỉ hiển thị nhân sự đã đăng ký làm Mentor.'}
            rules={[{ required: true, message: 'Chọn Mentor.' }]}
          >
            <Select showSearch optionFilterProp="label" options={mentorOptions()} loading={allMentorsQuery.isLoading} />
          </Form.Item>
          <Form.Item name="menteeId" label="Mentee" rules={[{ required: true, message: 'Chọn Mentee.' }]}>
            <Select showSearch optionFilterProp="label" options={menteeOptions} />
          </Form.Item>
          <Space.Compact block>
            <Form.Item name="startOn" label="Từ ngày" style={{ flex: 1 }} rules={[{ required: true, message: 'Chọn ngày bắt đầu.' }]}>
              <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="endOn" label="Đến ngày (tùy chọn)" style={{ flex: 1, marginInlineStart: 12 }}>
              <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
            </Form.Item>
          </Space.Compact>
          <Form.Item name="reason" label="Mục tiêu hướng dẫn" rules={[{ required: true, message: 'Nhập mục tiêu hướng dẫn.' }]}>
            <Input.TextArea rows={2} placeholder="VD: Định hướng lên Senior Backend trong 6 tháng" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Đổi Mentor cho ${replaceTarget?.menteeName ?? ''}`}
        open={Boolean(replaceTarget)}
        onCancel={() => setReplaceTarget(null)}
        onOk={() => replaceForm.submit()}
        confirmLoading={replaceMutation.isPending}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={replaceForm} layout="vertical" onFinish={(v) => replaceMutation.mutate(v)}>
          <Form.Item name="newMentorId" label="Mentor mới" rules={[{ required: true, message: 'Chọn Mentor mới.' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={mentorOptions(replaceTarget?.menteeId).filter((o) => o.value !== replaceTarget?.mentorId)}
            />
          </Form.Item>
          <Form.Item name="effectiveOn" label="Ngày hiệu lực" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="Lý do thay đổi" rules={[{ required: true, message: 'Nhập lý do.' }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Kết thúc Mentoring — ${endTarget?.menteeName ?? ''}`}
        open={Boolean(endTarget)}
        onCancel={() => setEndTarget(null)}
        onOk={() => endForm.submit()}
        confirmLoading={endMutation.isPending}
        okText="Kết thúc"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        <Form form={endForm} layout="vertical" onFinish={(v) => endMutation.mutate(v)}>
          <Form.Item name="endOn" label="Ngày kết thúc" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="Lý do kết thúc" rules={[{ required: true, message: 'Nhập lý do.' }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
