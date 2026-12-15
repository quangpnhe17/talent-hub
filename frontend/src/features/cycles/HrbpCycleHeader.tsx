import { exportCycle } from './exportCycle';
import { message, Breadcrumb, Button, Tabs } from 'antd';
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  TeamOutlined,
  FileTextOutlined,
  DownloadOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto, CycleProgressDto, CycleDetailDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { CYCLE_STATUS_META, getSourceMeta } from '@/shared/utils/labels';
import { resolveListBackPath } from '@/shared/hooks/useListQueryState';
import './hrbp-overview.css';

function exportTasks({ cycle, tasks }: CycleProgressDto) {
  const rows = [
    ['Mã nhân sự', 'Nhân sự', 'Vai trò', 'Người đánh giá', 'Trạng thái'],
    ...tasks.map((t) => [
      t.employeeCode,
      t.employeeName,
      getSourceMeta(t.source).label,
      t.evaluatorName,
      t.status,
    ]),
  ];
  exportCycle(cycle.name, rows);
}
export default function HrbpCycleHeader({
  cycle,
  tab,
  onTab,
  data,
  onEdit,
  onExport,
}: {
  cycle: CycleDto;
  tab: string;
  onTab?: (key: string) => void;
  data?: CycleProgressDto;
  onExport?: () => void;
  onEdit?: () => void;
}) {
  const navigate = useNavigate();
  const base = '/cycles/' + cycle.id;
  const detail = useQuery({
    queryKey: ['cycle', cycle.id],
    queryFn: () => apiRequest<CycleDetailDto>(base),
  });
  const versions = [...new Set(detail.data?.templates.map((t) => 'v' + t.version))].join(', ');
  const step = { Draft: 0, Open: 1, Reviewing: 2, Approved: 4, Published: 5, Closed: 5, Cancelled: -1 }[
    cycle.status
  ];

  const dates = formatDate(cycle.observationStart) + ' – ' + formatDate(cycle.observationEnd);
  const locked = step <= 0;
  return (
    <>
      <nav className="th-page-nav" aria-label="Điều hướng phân cấp">
        <button type="button" className="th-back-btn" onClick={() => navigate(resolveListBackPath('/cycles'))}>
          <ArrowLeftOutlined /><span>Danh sách kỳ</span>
        </button>
        <Breadcrumb className="th-breadcrumb" items={[{ title: <Link to={resolveListBackPath('/cycles')}>Kỳ đánh giá</Link> }, { title: cycle.name }]} />
      </nav>
      <header>
        <div>
          <h1>
            <CalendarOutlined /> {cycle.name}{' '}
            <small>{step === 1 ? 'Đang thu thập' : CYCLE_STATUS_META[cycle.status].label}</small>
          </h1>
          <div className="hc-meta">
            <span>
              <CalendarOutlined /> {dates}
            </span>
            <span>
              <TeamOutlined /> {cycle.eligibleCount} nhân sự
            </span>
            {versions && (
              <span>
                <FileTextOutlined /> Mẫu đánh giá {versions}
              </span>
            )}
          </div>
        </div>
        {tab !== 'setup' || onEdit ? (
          <Button icon={<EditOutlined />} onClick={onEdit ?? (() => navigate(base + '/setup'))}>
            {onEdit ? 'Chỉnh sửa' : 'Xem thiết lập'}
          </Button>
        ) : null}
        <Button
          disabled={locked}
          icon={<DownloadOutlined />}
          onClick={async () => {
            try {
              if (onExport) return onExport();
              exportTasks(data ?? (await apiRequest<CycleProgressDto>(base + '/progress')));
            } catch {
              message.error('Không thể xuất báo cáo. Vui lòng thử lại.');
            }
          }}
        >
          Xuất báo cáo
        </Button>
      </header>
      <Tabs
        activeKey={tab}
        onChange={(key) =>
          ['setup', 'results'].includes(key)
            ? navigate(base + '/' + key)
            : onTab
              ? onTab(key)
              : navigate(base + '/progress?tab=' + key)
        }
        items={[
          { key: 'overview', label: 'Tổng quan' },
          { key: 'setup', label: 'Thiết lập' },
          { key: 'tasks', label: 'Phiếu đánh giá', disabled: locked },
          { key: 'coverage', label: 'Tiến độ', disabled: locked },
          { key: 'results', label: 'Kết quả', disabled: locked },
        ]}
      />
    </>
  );
}
