import { useState } from 'react';
import { ArrowDownOutlined, ArrowLeftOutlined, ArrowRightOutlined, ArrowUpOutlined, DownloadOutlined, StarOutlined } from '@ant-design/icons';
import { Breadcrumb, Button, Select } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import type { NineBoxCellDto, NineBoxDto } from '@/shared/types/api';
import { BOX_LABELS } from '@/shared/utils/labels';
import './head-nine-box.css';

const names = ['', 'Cần hỗ trợ đặc biệt', 'Cần định hướng', 'Chuyên gia ổn định', 'Cần cải thiện hiệu suất', 'Nhân sự nòng cốt', 'Hiệu suất cao', 'Tiềm năng chưa khai thác', 'Tiềm năng cao', 'Nhân tài xuất sắc'];
const colors = ['', '#da6a6a', '#f6babb', '#fff0cf', '#ffe9a6', '#70baff', '#9ad9fb', '#baf1c8', '#96e7a3', '#2eb460'];
const boxes = [7, 8, 9, 4, 5, 6, 1, 2, 3];
const legend = [...boxes].sort((a, b) => b - a);
const options = ['Fresher', 'Junior', 'Middle', 'Senior', 'Lead', 'Manager', 'Head of Department'].map((value) => ({ value, label: value }));
type Option = { value: string; label: string };

function percent(count: number, total: number) {
  return total ? Math.round(count / total * 100) : 0;
}

function exportDistribution(data: NineBoxDto) {
  const csv = ['Box,Tên nhóm,Số nhân sự', ...legend.map((box) =>
    [box, names[box], data.cells.find((cell) => cell.box === box)?.count ?? 0].join(','),
  ), `,"Chưa đủ dữ liệu",${data.insufficientCount}`].join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'phan-bo-9-box.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function compareCycles(current: NineBoxDto, previous?: NineBoxDto) {
  const movements = [0, 0, 0];
  const scores = (data?: NineBoxDto) => data?.cells.flatMap((cell) => cell.employees)
    .flatMap((employee) => employee.finalPerformance == null || employee.finalPotential == null
      ? []
      : [[employee.employeeId, employee.finalPerformance + employee.finalPotential] as const]) ?? [];
  const previousScores = new Map(scores(previous));
  for (const [employeeId, score] of scores(current)) {
    const previousScore = previousScores.get(employeeId);
    if (previousScore === undefined) continue;
    const difference = Math.round((score - previousScore) * 100);
    movements[difference > 0 ? 0 : difference < 0 ? 2 : 1]++;
  }
  return movements;
}

interface Props {
  data: NineBoxDto;
  previous?: NineBoxDto;
  comparisonStatus: string;
  cycles: Option[];
  projects: Option[];
  projectId?: string;
  grade?: string;
  onCycle: (value: string) => void;
  onProject: (value?: string) => void;
  onGrade: (value?: string) => void;
  onEmployees: (cell: NineBoxCellDto) => void;
  onInsufficient: () => void;
}

export default function HeadNineBox(props: Props) {
  const navigate = useNavigate();
  const { data, previous } = props;
  const [activeBox, setActiveBox] = useState(9);
  const cells = new Map(data.cells.map((cell) => [cell.box, cell]));
  const active = cells.get(activeBox);
  const total = data.cells.reduce((sum, cell) => sum + cell.count, 0);
  const distribution = legend.map((box) => ({ box, count: cells.get(box)?.count ?? 0 }));
  let offset = 0;
  const segments = distribution.filter(({ count }) => count > 0).map(({ box, count }) => {
    const start = offset;
    offset += count / total * 100;
    return `${colors[box]} ${start}% ${offset}%`;
  });
  const movements = compareCycles(data, previous);
  const compared = movements.reduce((sum, count) => sum + count, 0);

  return (
    <div className="head-nine">
      <nav className="th-page-nav" aria-label="Điều hướng phân cấp">
        <button type="button" className="th-back-btn" onClick={() => navigate('/cycles')}>
          <ArrowLeftOutlined /><span>Danh sách kỳ</span>
        </button>
        <Breadcrumb className="th-breadcrumb" items={[
          { title: <Link to="/cycles">Kỳ đánh giá</Link> },
          { title: <span>{data.cycleName}</span> },
          { title: <span>Ma trận 9-Box</span> },
        ]} />
      </nav>
      <h1>Ma trận nhân tài (9-Box)</h1>
      <p className="head-nine-intro">Phân loại nhân sự theo Hiệu suất (Performance) và Tiềm năng (Potential) để định hướng phát triển.</p>
      <div className="head-nine-filters">
        <label>Kỳ đánh giá <Select aria-label="Kỳ đánh giá" value={data.cycleId} onChange={props.onCycle} options={props.cycles} /></label>
        <label>Dự án <Select aria-label="Dự án" placeholder="Tất cả" allowClear value={props.projectId} onChange={props.onProject} options={props.projects} /></label>
        <label>Cấp bậc <Select aria-label="Cấp bậc" placeholder="Tất cả" allowClear value={props.grade} onChange={props.onGrade} options={options} /></label>
        <Button className="head-nine-export" icon={<DownloadOutlined />} onClick={() => exportDistribution(data)}>Xuất báo cáo</Button>
      </div>
      <div className="head-nine-top">
        <section className="head-nine-card head-nine-matrix" aria-label="Ma trận phân loại">
          <div className="head-nine-grid">
            <div className="head-nine-y-axis">Tiềm năng (Potential)</div>
            {['Cao', 'Trung bình', 'Thấp'].map((label, row) => (
              <div className="head-nine-row-label" key={label} style={{ gridRow: row + 1 }}>{label}</div>
            ))}
            {boxes.map((box, index) => (
              <button
                key={box}
                type="button"
                className="head-nine-cell"
                data-box={box}
                data-testid={`nine-box-cell-${box}`}
                aria-pressed={activeBox === box}
                style={{ gridColumn: index % 3 + 3, gridRow: Math.floor(index / 3) + 1 }}
                onClick={() => setActiveBox(box)}
              >
                <strong>Box {box}</strong>
                <span>{names[box]}</span>
                <b>{cells.get(box)?.count ?? 0}</b>
              </button>
            ))}
            {['Thấp', 'Trung bình', 'Cao'].map((label, column) => (
              <div className="head-nine-column-label" key={label} style={{ gridColumn: column + 3 }}>{label}</div>
            ))}
            <div className="head-nine-x-axis">Hiệu suất (Performance)</div>
          </div>
        </section>
        <section className="head-nine-card head-nine-detail">
          <h2>Box {activeBox} - {names[activeBox]}</h2>
          <p><strong>{active?.count ?? 0}</strong> nhân viên ({percent(active?.count ?? 0, total)}% nhân sự đã phân loại)</p>
          <div className="head-nine-description"><StarOutlined /><span>{activeBox === 9 ? 'Hiệu suất cao và tiềm năng cao. Là nguồn nhân sự kế cận cho các vị trí chủ chốt.' : BOX_LABELS[activeBox].description}</span></div>
          <h3>Đề xuất hành động</h3>
          <ul>
            {(activeBox === 9 ? [
              'Đưa vào danh sách kế thừa (succession)',
              'Giao nhiệm vụ thử thách, dự án quan trọng',
              'Xây dựng lộ trình phát triển 6–12 tháng',
            ] : active?.idpSuggestion ? [active.idpSuggestion] : []).map((action) => <li key={action}>{action}</li>)}
          </ul>
          <Button block disabled={!active} onClick={() => active && props.onEmployees(active)}>Xem danh sách nhân viên <ArrowRightOutlined /></Button>
          {data.insufficientCount > 0 && <Button type="link" onClick={props.onInsufficient}>Chưa đủ dữ liệu đánh giá ({data.insufficientCount})</Button>}
        </section>
      </div>
      <div className="head-nine-bottom">
        <section className="head-nine-card">
          <h2>Phân bố nhân sự theo 9-Box</h2>
          <div className="head-nine-distribution">
            <div className="head-nine-donut" style={{ background: segments.length ? `conic-gradient(${segments.join(',')})` : '#e8eef7' }}>
              <div><strong>{total}</strong><span>nhân sự</span></div>
            </div>
            <ul>{distribution.map(({ box, count }) => (
              <li key={box}><i style={{ background: colors[box] }} /><span>Box {box}</span><b>{count}</b><span>({percent(count, total)}%)</span></li>
            ))}</ul>
          </div>
        </section>
        <section className="head-nine-card">
          <h2>Biến động so với kỳ trước{previous && ` (${previous.cycleName} → ${data.cycleName})`}</h2>
          {compared > 0 ? (
            <div className="head-nine-movements" aria-label="So sánh tổng điểm hiệu suất và tiềm năng của nhân sự có kết quả ở cả hai kỳ">
              {[
                { label: 'Cải thiện', icon: <ArrowUpOutlined />, color: 'green' },
                { label: 'Không đổi', icon: '=', color: 'neutral' },
                { label: 'Suy giảm', icon: <ArrowDownOutlined />, color: 'red' },
              ].map(({ label, icon, color }, index) => (
                <div key={label} data-tone={color}>
                  <strong><i>{icon}</i>{movements[index]}</strong>
                  <span>{label}</span>
                  <span>({percent(movements[index], compared)}%)</span>
                </div>
              ))}
            </div>
          ) : <p className="head-nine-empty">{previous ? 'Chưa có nhân sự đủ dữ liệu ở cả hai kỳ.' : props.comparisonStatus}</p>}
        </section>
      </div>
    </div>
  );
}
