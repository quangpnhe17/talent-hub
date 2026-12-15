import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, FilterField, SearchField, SelectFilter, StatusBadge, type StatusTone } from '@/shared/list';
import { useState } from 'react';
import { Button, Modal, Typography, Descriptions } from 'antd';
import {
  TeamOutlined,
  CheckCircleOutlined,
  HourglassOutlined,
  ExclamationCircleOutlined,
  SendOutlined,
} from '@ant-design/icons';
import type { AssessmentTaskDto as Task, CycleProgressDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getTaskStatusMeta } from '@/shared/utils/labels';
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

const options = (values: Record<string, string>) =>
  Object.entries(values).map(([value, label]) => ({ value, label }));

export default function HrbpTasks({
  data: { cycle, tasks },
  action,
  canManage,
  onReplace,
  onWaive,
}: {
  canManage: boolean;
  action: string | null;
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
  const [detail, setDetail] = useState<Task>();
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
        <SelectFilter label="Vai trò đánh giá" value={filters.role} onChange={setFilter('role')} options={options(roles)} />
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
      <DataTable<Task>
        rowKey="id"
        unit="phiếu"
        dataSource={rows}
        emptyMessage="Không có phiếu đánh giá nào khớp bộ lọc."
        emptyHint='Thử đổi bộ lọc hoặc bấm "Đặt lại".'
        columns={[
          {
            title: 'Nhân sự được đánh giá',
            dataIndex: 'employeeName',
            width: 210,
            render: (_, t) => <EmployeeCell name={t.employeeName} subtitle={t.employeeGrade} />,
          },
          { title: 'Vai trò đánh giá', dataIndex: 'source', width: 130, render: (_, t) => roles[t.source] },
          { title: 'Người đánh giá', dataIndex: 'evaluatorName', width: 150 },
          { title: 'Dự án', dataIndex: 'projectName', width: 150, render: (_, t) => t.projectName || '—' },
          {
            title: 'Trạng thái',
            key: 'state',
            width: 150,
            align: 'center',
            sorter: (a, b) => states[state(a)].localeCompare(states[state(b)], 'vi'),
            render: (_, t) => (
              <StatusBadge tone={tones[state(t)]} icon={icons[state(t)]}>
                {states[state(t)]}
              </StatusBadge>
            ),
          },
          { title: 'Ngày gửi', dataIndex: 'submittedAt', width: 100, align: 'center', render: (v: string | null) => <DateCell value={v} /> },
          {
            title: 'Thao tác',
            key: 'actions',
            width: 130,
            render: (_, t) => (
              <ActionCell
                name={t.employeeName}
                primary={{ key: 'view', label: 'Xem chi tiết', onClick: () => setDetail(t) }}
                more={
                  canManage && t.source !== 'Self' && ['Pending', 'Draft'].includes(t.status)
                    ? [
                        { key: 'replace', label: 'Thay người đánh giá', onClick: () => onReplace(t) },
                        { key: 'waive', label: 'Miễn trừ', danger: true, onClick: () => onWaive(t) },
                      ]
                    : undefined
                }
              />
            ),
          },
        ]}
      />
      <Modal open={!!detail} title="Thông tin phiếu đánh giá" footer={null} onCancel={() => setDetail(undefined)}>
        {detail && (
          <Descriptions
            column={1}
            bordered
            size="small"
            items={[
              ['Nhân sự', detail.employeeCode + ' – ' + detail.employeeName],
              ['Người đánh giá', detail.evaluatorName],
              ['Vai trò', roles[detail.source]],
              ['Dự án', detail.projectName],
              ['Giai đoạn', formatDate(detail.effectiveStartOn) + ' – ' + formatDate(detail.effectiveEndOn)],
              ['Số ngày', detail.observedDays],
              ['Trạng thái', getTaskStatusMeta(detail.status).label],
              ['Hạn nộp', formatDate(detail.submissionEnd)],
              ['Ngày gửi', formatDate(detail.submittedAt)],
              ['Lý do', detail.waiverReason || detail.replacementReason],
            ].map(([label, children]) => ({ key: String(label), label, children: children ?? '—' }))}
          />
        )}
      </Modal>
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
