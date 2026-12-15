import { useMemo, useState } from 'react';
import { Button, DatePicker, Drawer, Form, Input, InputNumber, Modal, Select, Space, Tabs, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, UserAddOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, ListLayout, PageHeader, PageTabs, ProgressCell, SearchField, SelectFilter, StatusBadge, sortText, sortNumber, sortDate } from '@/shared/list';
import { apiRequest } from '@/shared/api/http';
import type {
  EmployeeDto,
  MentorAssignmentDto,
  MentorCoverageDto,
  MentorFocusArea,
  MentorMenteeBriefDto,
  MentorProfileDto,
  PagedResult,
} from '@/shared/types/api';
import { getMentorFocusMeta, MENTOR_FOCUS_META } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';
import './mentoring.css';

const FOCUS_OPTIONS = (Object.keys(MENTOR_FOCUS_META) as MentorFocusArea[]).map((k) => ({
  value: k,
  label: MENTOR_FOCUS_META[k].label,
}));

function FocusTag({ area }: { area?: string | null }) {
  const meta = getMentorFocusMeta(area);
  return <StatusBadge tone={mapAntColorToTone(meta.color)}>{meta.label}</StatusBadge>;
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
  const [tab, setTab] = useState<'mentors' | 'unassigned'>('mentors');
  const [mentorSearch, setMentorSearch] = useState('');
  const [mentorFocus, setMentorFocus] = useState<MentorFocusArea | undefined>();
  const [mentorStatusFilter, setMentorStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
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
  const allMentors = useMemo(() => allMentorsQuery.data?.items ?? [], [allMentorsQuery.data?.items]);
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

  const selectedMentor = useMemo(() => allMentors.find((m) => m.id === selectedMentorId) ?? null, [allMentors, selectedMentorId]);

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
          label: `${m.employeeName} · ${getMentorFocusMeta(m.focusArea).label} · ${m.activeMenteeCount}/${m.maxMentees} Mentee${full ? ' · đã đủ' : ''}`,
        };
      });

  const formSelectedMentorId = Form.useWatch('mentorId', createForm);
  const formSelectedMentor = activeMentors.find((m) => m.employeeId === formSelectedMentorId);
  const menteeOptions = (employees?.items ?? [])
    .filter((e) => e.id !== formSelectedMentorId)
    .map((e) => ({ value: e.id, label: `${e.fullName} (${e.grade})` }));
  const registerOptions = (employees?.items ?? [])
    .filter((e) => !mentorEmployeeIds.has(e.id))
    .map((e) => ({ value: e.id, label: `${e.fullName} · ${e.title}` }));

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

  const mentorFilterDirty = Boolean(mentorSearch || mentorFocus || mentorStatusFilter !== 'all');
  const resetFilters = () => {
    setMentorSearch('');
    setMentorFocus(undefined);
    setMentorStatusFilter('all');
  };

  const unassignedFiltered = (() => {
    const q = mentorSearch.trim().toLowerCase();
    if (!q) return unassignedSorted;
    return unassignedSorted.filter(
      (p) => p.fullName.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.title.toLowerCase().includes(q),
    );
  })();

  const openDetail = (m: MentorProfileDto) => {
    setDetailTab('info');
    setSelectedMentorId(m.id);
  };

  const openEdit = (m: MentorProfileDto) => {
    setEditTarget(m);
    editForm.setFieldsValue({ focusArea: m.focusArea, expertise: m.expertise, maxMentees: m.maxMentees });
  };

  const mentorColumns: ColumnsType<MentorProfileDto> = [
    {
      title: 'Mentor', sorter: sortText((r) => r.employeeName),
      dataIndex: 'employeeName',
      width: 240,
      render: (_, r) => <EmployeeCell name={r.employeeName} subtitle={`${r.title} · ${r.grade}`} />,
    },
    { title: 'Lĩnh vực hướng dẫn', dataIndex: 'focusArea', width: 210, render: (a: string) => <FocusTag area={a} /> },
    { title: 'Chuyên môn', dataIndex: 'expertise', ellipsis: true },
    {
      title: 'Số Mentee', sorter: sortNumber((r) => r.activeMenteeCount),
      dataIndex: 'activeMenteeCount',
      width: 110,
      align: 'center',
      render: (n: number, r) =>
        n >= r.maxMentees ? <StatusBadge tone="red">{n}/{r.maxMentees}</StatusBadge> : <span className="th-num">{n}/{r.maxMentees}</span>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      width: 150,
      align: 'center',
      render: (v: boolean) => <StatusBadge tone={v ? 'green' : 'amber'}>{v ? 'Đang hoạt động' : 'Tạm ngưng'}</StatusBadge>,
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 150,
      render: (_, r) => (
        <ActionCell
          name={r.employeeName}
          primary={{ key: 'view', label: 'Xem chi tiết', onClick: () => openDetail(r) }}
          more={
            isHrbp
              ? [
                  { key: 'assign', label: 'Phân công Mentee', disabled: !r.isActive || r.activeMenteeCount >= r.maxMentees, onClick: () => openAssign(r.employeeId) },
                  { key: 'edit', label: 'Sửa hồ sơ Mentor', onClick: () => openEdit(r) },
                  { key: 'toggle', label: r.isActive ? 'Tạm ngưng' : 'Kích hoạt lại', danger: r.isActive, onClick: () => toggleMentorActive(r) },
                ]
              : undefined
          }
        />
      ),
    },
  ];

  type UnassignedRow = (typeof unassignedSorted)[number];
  const unassignedColumns: ColumnsType<UnassignedRow> = [
    {
      title: 'Nhân sự', sorter: sortText((r) => r.fullName),
      dataIndex: 'fullName',
      width: 280,
      render: (_, p) => <EmployeeCell name={p.fullName} />,
    },
    { title: 'Chức danh', dataIndex: 'title', width: 260 },
    { title: 'Cấp bậc', dataIndex: 'grade', width: 140 },
    ...(isHrbp
      ? [
          {
            title: 'Thao tác',
            key: 'actions',
            width: 160,
            render: (_: unknown, p: UnassignedRow) => (
              <ActionCell
                name={p.fullName}
                primary={{ key: 'assign', label: 'Phân công Mentor', disabled: noMentorYet, onClick: () => openAssign(undefined, p.employeeId) }}
              />
            ),
          } as ColumnsType<UnassignedRow>[number],
        ]
      : []),
  ];

  const historyColumns: ColumnsType<MentorAssignmentDto> = [
    { title: 'Mentee', sorter: sortText((r) => r.menteeName), dataIndex: 'menteeName', width: 180, render: (_, h) => <EmployeeCell name={h.menteeName} /> },
    { title: 'Từ ngày', sorter: sortDate((r) => r.startOn), dataIndex: 'startOn', width: 110, align: 'center', render: (v: string) => <DateCell value={v} /> },
    { title: 'Đến ngày', sorter: sortDate((r) => r.endOn), dataIndex: 'endOn', width: 110, align: 'center', render: (v?: string | null) => (v ? <DateCell value={v} /> : 'Hiện tại') },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      width: 110,
      align: 'center',
      render: (v: boolean) => <StatusBadge tone={v ? 'blue' : 'neutral'}>{v ? 'Hiệu lực' : 'Kết thúc'}</StatusBadge>,
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, h) => (
        <ActionCell
          name={h.menteeName}
          primary={{ key: 'view', label: 'Xem chi tiết', to: `/mentoring/${h.id}` }}
          more={
            isHrbp && h.isActive
              ? [
                  { key: 'replace', label: 'Đổi Mentor', onClick: () => { setReplaceTarget(h); replaceForm.setFieldsValue({ effectiveOn: dayjs() }); } },
                  { key: 'end', label: 'Kết thúc phân công', danger: true, onClick: () => { setEndTarget(h); endForm.setFieldsValue({ endOn: dayjs() }); } },
                ]
              : undefined
          }
        />
      ),
    },
  ];

  const menteeColumns: ColumnsType<MentorMenteeBriefDto> = [
    { title: 'Mentee', sorter: sortText((r) => r.fullName), dataIndex: 'fullName', width: 220, render: (_, mt) => <EmployeeCell name={mt.fullName} /> },
    { title: 'Từ ngày', sorter: sortDate((r) => r.startOn), dataIndex: 'startOn', width: 120, align: 'center', render: (v: string) => <DateCell value={v} /> },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 130,
      render: (_, mt) => <ActionCell name={mt.fullName} primary={{ key: 'view', label: 'Xem chi tiết', to: `/mentoring/${mt.assignmentId}` }} />,
    },
  ];

  const content = (
    <>
      {canSeeCoverage && (
        <PageTabs
          activeKey={tab}
          onChange={(k) => setTab(k as 'mentors' | 'unassigned')}
          items={[
            { key: 'mentors', label: 'Mentor', count: allMentors.length },
            { key: 'unassigned', label: 'Nhân sự chưa có Mentor', count: coverage?.withoutMentor },
          ]}
        />
      )}

      {tab === 'mentors' ? (
        <>
          <FilterBar onReset={resetFilters} dirty={mentorFilterDirty}>
            <SearchField value={mentorSearch} onChange={setMentorSearch} placeholder="Tìm Mentor, Mentee, chuyên môn..." />
            <SelectFilter
              label="Lĩnh vực"
              width={230}
              value={mentorFocus}
              onChange={(v) => setMentorFocus((v || undefined) as MentorFocusArea | undefined)}
              options={FOCUS_OPTIONS}
            />
            <SelectFilter
              label="Trạng thái"
              value={mentorStatusFilter === 'all' ? '' : mentorStatusFilter}
              onChange={(v) => setMentorStatusFilter((v || 'all') as 'all' | 'active' | 'inactive')}
              options={[
                { value: 'active', label: 'Đang hoạt động' },
                { value: 'inactive', label: 'Tạm ngưng' },
              ]}
            />
          </FilterBar>
          <DataTable<MentorProfileDto>
            rowKey="id"
            unit="Mentor"
            columns={mentorColumns}
            dataSource={filteredMentors}
            loading={allMentorsQuery.isLoading}
            error={allMentorsQuery.error}
            retry={() => allMentorsQuery.refetch()}
            emptyMessage="Không có Mentor phù hợp bộ lọc."
            emptyHint={isHrbp ? 'Chọn "Đăng ký Mentor" để thêm Mentor mới.' : undefined}
          />
        </>
      ) : (
        <>
          <FilterBar onReset={() => setMentorSearch('')} dirty={Boolean(mentorSearch)}>
            <SearchField value={mentorSearch} onChange={setMentorSearch} placeholder="Tìm theo tên, chức danh..." />
          </FilterBar>
          <DataTable<UnassignedRow>
            rowKey="employeeId"
            unit="nhân sự"
            columns={unassignedColumns}
            dataSource={unassignedFiltered}
            loading={unassignedQuery.isLoading}
            error={unassignedQuery.error}
            retry={() => unassignedQuery.refetch()}
            emptyMessage="Tất cả nhân sự đang làm việc đã có Mentor."
          />
        </>
      )}
    </>
  );

  return (
    <>
      {embedded ? (
        content
      ) : (
        <ListLayout>
          <PageHeader
            breadcrumbs={[{ label: 'Phối hợp' }, { label: 'Hướng dẫn (Mentoring)' }]}
            title="Mentoring"
            subtitle="Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn."
            actions={headerAction}
          />
          {content}
        </ListLayout>
      )}

      <Drawer
        open={Boolean(selectedMentor)}
        onClose={() => setSelectedMentorId(null)}
        width={720}
        destroyOnClose
        title={selectedMentor ? <EmployeeCell name={selectedMentor.employeeName} subtitle={`${selectedMentor.title} · ${selectedMentor.grade}`} /> : null}
        extra={
          isHrbp && selectedMentor ? (
            <Space>
              <Button onClick={() => openEdit(selectedMentor)}>Sửa hồ sơ</Button>
              <Button
                type="primary"
                icon={<UserAddOutlined />}
                disabled={!selectedMentor.isActive || selectedMentor.activeMenteeCount >= selectedMentor.maxMentees}
                onClick={() => openAssign(selectedMentor.employeeId)}
              >
                {selectedMentor.activeMenteeCount >= selectedMentor.maxMentees ? 'Đã đầy slot' : 'Phân công Mentee'}
              </Button>
            </Space>
          ) : null
        }
      >
        {selectedMentor && (
          <Tabs
            activeKey={detailTab}
            onChange={(k) => setDetailTab(k as 'info' | 'mentees' | 'history')}
            items={[
              {
                key: 'info',
                label: 'Thông tin',
                children: (
                  <dl className="th-kv">
                    <dt>Lĩnh vực hướng dẫn</dt>
                    <dd><FocusTag area={selectedMentor.focusArea} /></dd>
                    <dt>Trạng thái</dt>
                    <dd><StatusBadge tone={selectedMentor.isActive ? 'green' : 'amber'}>{selectedMentor.isActive ? 'Đang hoạt động' : 'Tạm ngưng'}</StatusBadge></dd>
                    <dt>Số Mentee hiện tại</dt>
                    <dd>
                      <ProgressCell
                        percent={selectedMentor.maxMentees ? (selectedMentor.activeMenteeCount * 100) / selectedMentor.maxMentees : 0}
                        overdue={selectedMentor.activeMenteeCount >= selectedMentor.maxMentees}
                      />
                      <span className="th-muted">{selectedMentor.activeMenteeCount}/{selectedMentor.maxMentees} Mentee</span>
                    </dd>
                    <dt>Chuyên môn hướng dẫn</dt>
                    <dd>{selectedMentor.expertise || '—'}</dd>
                  </dl>
                ),
              },
              {
                key: 'mentees',
                label: `Mentee đang hướng dẫn (${selectedMentor.activeMentees.length})`,
                children: (
                  <DataTable<MentorMenteeBriefDto>
                    rowKey="assignmentId"
                    unit="Mentee"
                    columns={menteeColumns}
                    dataSource={selectedMentor.activeMentees}
                    emptyMessage="Mentor này chưa phụ trách Mentee nào."
                  />
                ),
              },
              {
                key: 'history',
                label: 'Lịch sử phân công',
                children: (
                  <DataTable<MentorAssignmentDto>
                    rowKey="id"
                    unit="phân công"
                    columns={historyColumns}
                    dataSource={selectedMentorHistoryQuery.data?.items ?? []}
                    loading={selectedMentorHistoryQuery.isLoading}
                    error={selectedMentorHistoryQuery.error}
                    retry={() => selectedMentorHistoryQuery.refetch()}
                    emptyMessage="Mentor này chưa có lịch sử phân công."
                  />
                ),
              },
            ]}
          />
        )}
      </Drawer>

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
    </>
  );
}
