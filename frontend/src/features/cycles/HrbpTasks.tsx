import WorkspaceTable from '@/shared/components/WorkspaceTable';
import { useState } from 'react';
import { Button, Dropdown, Input, Modal, Select, Typography, Descriptions } from 'antd';
import {
  TeamOutlined,
  CheckCircleOutlined,
  HourglassOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
  SendOutlined,
  EyeOutlined,
  EllipsisOutlined,
} from '@ant-design/icons';
import type { AssessmentTaskDto as Task, CycleProgressDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getTaskStatusMeta } from '@/shared/utils/labels';
import './hrbp-tasks.css';

import { roles, normalize, taskProgress } from './taskProgress';
const codes = { PM: 'PM', TL: 'TL', Head: 'HD', Mentor: 'MT', Self: 'SE' };
const states = {
  done: 'Đã hoàn thành',
  pending: 'Chưa hoàn thành',
  late: 'Quá hạn',
  Waived: 'Miễn trừ',
  Superseded: 'Đã thay thế',
};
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
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(8);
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
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / size)));
  const outstanding = rows.filter((t) => t.status === 'Pending' || t.status === 'Draft');
  const people = [...new Map(outstanding.map((t) => [t.evaluatorId, t.evaluatorName])).values()];
  const filter = (key: keyof typeof filters, label: string, items: { value: string; label: string }[]) => (
    <div>
      <label htmlFor={'ht-' + key}>{label}</label>
      <Select
        id={'ht-' + key}
        size="large"
        value={filters[key]}
        options={[{ value: '', label: key === 'status' ? 'Phiếu được tính' : 'Tất cả' }, ...items]}
        onChange={(value) => {
          setFilters({ ...filters, [key]: value });
          setPage(1);
        }}
      />
    </div>
  );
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
      <div className="ht-filters">
        <Input
          size="large"
          prefix={<SearchOutlined />}
          allowClear
          aria-label="Tìm nhân sự hoặc người đánh giá"
          placeholder="Tìm theo nhân viên, người đánh giá..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        {filter('role', 'Vai trò đánh giá', options(roles))}
        {filter(
          'status',
          'Trạng thái',
          options({
            ...states,
            draft: 'Đang lưu nháp',
            ...(canManage ? { manageable: 'Có thể thay người' } : {}),
          }),
        )}
        {filter('project', 'Dự án', options(Object.fromEntries(projects)))}
        {canManage && (
          <Button
            size="large"
            icon={<SendOutlined />}
            disabled={!outstanding.length}
            onClick={() => setRemind(true)}
          >
            Soạn nhắc nhở ({outstanding.length})
          </Button>
        )}
      </div>
      <WorkspaceTable<Task>
          className="th-bounded-table"
        size="small"
        rowKey="id"
        dataSource={rows}
        scroll={{ x: 1040 }}
        pagination={{
          current,
          pageSize: size,
          showSizeChanger: true,
          pageSizeOptions: [8, 16, 32, 64],
          showTotal: (total, [a, b]) => 'Hiển thị ' + a + ' – ' + b + ' của ' + total + ' phiếu',
          onChange: (p, n) => {
            setPage(n === size ? p : 1);
            setSize(n);
          },
        }}
        columns={[
          { title: '#', width: 48, align: 'center', render: (_, __, i) => (current - 1) * size + i + 1 },
          {
            title: 'Vai trò đánh giá',
            width: 182,
            render: (_, t) => (
              <>
                <b className={'ht-role ' + t.source}>{codes[t.source]}</b>
                {roles[t.source]}
              </>
            ),
          },
          { title: 'Người đánh giá', dataIndex: 'evaluatorName' },
          { title: 'Nhân sự được đánh giá', dataIndex: 'employeeName' },
          { title: 'Dự án', render: (_, t) => t.projectName || '—' },
          {
            title: 'Trạng thái',
            width: 174,
            render: (_, t) => (
              <span className={'ht-status ' + state(t)}>
                {icons[state(t)]} {states[state(t)]}
              </span>
            ),
          },
          { title: 'Ngày gửi', width: 110, render: (_, t) => formatDate(t.submittedAt) },
          {
            title: '',
            width: 84,
            render: (_, t) => (
              <>
                <Button
                  size="small"
                  type="text"
                  aria-label={'Xem phiếu ' + t.employeeName}
                  icon={<EyeOutlined />}
                  onClick={() => setDetail(t)}
                />
                {canManage && t.source !== 'Self' && ['Pending', 'Draft'].includes(t.status) && (
                  <Dropdown
                    trigger={['click']}
                    menu={{
                      items: [
                        { key: 'replace', label: 'Thay người đánh giá' },
                        { key: 'waive', label: 'Miễn trừ', danger: true },
                      ],
                      onClick: ({ key }) => (key === 'replace' ? onReplace(t) : onWaive(t)),
                    }}
                  >
                    <Button
                      size="small"
                      type="text"
                      icon={<EllipsisOutlined />}
                      aria-label={'Quản lý phiếu ' + t.employeeName}
                    />
                  </Dropdown>
                )}
              </>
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
