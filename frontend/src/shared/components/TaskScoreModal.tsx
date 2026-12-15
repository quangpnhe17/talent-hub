import type { ReactNode } from 'react';
import { Alert, Button, Modal, Tabs } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { StatusBadge, type StatusTone } from '@/shared/list';

export type TaskScoreView = {
  sourceLabel: ReactNode;
  evaluatorName: string;
  evaluateeLabel: string;
  evaluateeGrade?: string;
  project?: string | null;
  projectRole?: ReactNode;
  period: string;
  allocationPercent?: number | null;
  statusLabel: string;
  statusTone: StatusTone;
  total?: number | null;
  comment?: string | null;
  evidenceLinks?: string[];
  criteria: { key: string; label: string; weight?: number; score: number; comment?: string | null }[];
  /** Người xem không có quyền xem điểm/nhận xét riêng: chỉ hiện thông tin chung. */
  restricted?: boolean;
};

const bar = (score: number) => <span className="tsm-bar"><i style={{ width: `${Math.min(100, (score / 5) * 100)}%` }} /></span>;

/** Popup chỉ đọc: phiếu đánh giá theo tab Tổng quan / Chi tiết tiêu chí / Nhận xét / Minh chứng. Dùng chung cho màn kỳ đánh giá và hồ sơ nhân sự. */
export default function TaskScoreModal({ open, onClose, onBack, loading, error, view }: {
  open: boolean;
  onClose: () => void;
  /** Có thì hiện nút quay lại danh sách phiếu. */
  onBack?: () => void;
  loading?: boolean;
  error?: boolean;
  view?: TaskScoreView;
}) {
  const body = (v: TaskScoreView) => (v.restricted
    ? <Alert type="info" showIcon message="Nội dung chi tiết điểm và nhận xét riêng của người đánh giá được bảo mật." />
    : (
      <Tabs
        items={[
          {
            key: 'overview', label: 'Tổng quan',
            children: (
              <div className="tsm-grid">
                <div className="tsm-col">
                  <div className="tsm-box">
                    <h4>Điểm tổng hợp</h4>
                    <div className="tsm-total"><b>{v.total != null ? v.total.toFixed(2) : '—'}</b> / 5.00</div>
                  </div>
                  <div className="tsm-box tsm-line"><span>Phân bổ</span><b className="th-num">{v.allocationPercent != null ? v.allocationPercent + '%' : '—'}</b></div>
                  <div className="tsm-box"><h4>Đánh giá chung</h4><div className="tsm-text">{v.comment || 'Không có nhận xét chung.'}</div></div>
                </div>
                <div className="tsm-box">
                  <h4>Kết quả theo nhóm năng lực</h4>
                  {v.criteria.length === 0 && <div className="tsm-text">Phiếu chưa có điểm tiêu chí.</div>}
                  {v.criteria.map((c) => (
                    <div className="tsm-crit" key={c.key}><span>{c.label}</span>{bar(c.score)}<b className="th-num">{c.score.toFixed(2)}<small> / 5.00</small></b></div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            key: 'criteria', label: 'Chi tiết tiêu chí',
            children: v.criteria.map((c) => (
              <div className="tsm-box" key={c.key}>
                <div className="tsm-crit"><span><b>{c.label}</b>{c.weight ? <small> · Trọng số {Math.round(c.weight * 100)}%</small> : null}</span>{bar(c.score)}<b className="th-num">{c.score}/5</b></div>
                <div className="tsm-text">{c.comment || 'Không có nhận xét.'}</div>
              </div>
            )),
          },
          {
            key: 'comments', label: 'Nhận xét & Phát triển',
            children: (
              <div className="tsm-box">
                <h4>Nhận xét chung</h4>
                <div className="tsm-text">{v.comment || 'Không có nhận xét chung.'}</div>
                {v.criteria.filter((c) => c.comment).map((c) => <div key={c.key}><h4>{c.label}</h4><div className="tsm-text">{c.comment}</div></div>)}
              </div>
            ),
          },
          {
            key: 'evidence', label: 'Minh chứng',
            children: v.evidenceLinks?.length
              ? <div className="tsm-box tsm-links">{v.evidenceLinks.map((l, i) => <a key={i} href={l} target="_blank" rel="noreferrer">Liên kết {i + 1}: {l}</a>)}</div>
              : <div className="tsm-box tsm-text">Không có minh chứng đính kèm.</div>,
          },
        ]}
      />
    ));
  return (
    <Modal
      open={open}
      onCancel={onClose}
      centered
      width={1100}
      className="tsm"
      destroyOnClose
      loading={loading}
      title={<span className="tsm-title">{onBack && <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} aria-label="Quay lại danh sách phiếu" />}Chi tiết phiếu đánh giá</span>}
      footer={<>{onBack && <Button onClick={onBack}>Quay lại</Button>}<Button type="primary" onClick={onClose}>Đóng</Button></>}
    >
      {error && <Alert type="error" showIcon message="Không thể tải phiếu đánh giá. Vui lòng thử lại." />}
      {view && (
        <>
          <div className="tsm-head">
            <div><span className="tsm-src">{view.sourceLabel}</span><b>{view.evaluatorName}</b></div>
            <div><small>Đánh giá cho</small><b>{view.evaluateeLabel}</b>{view.evaluateeGrade && <small>{view.evaluateeGrade}</small>}</div>
            <div><small>Dự án</small><b>{view.project || '—'}</b>{view.projectRole && <small>Vai trò: {view.projectRole}</small>}</div>
            <div><small>Giai đoạn</small><b className="th-num">{view.period}</b></div>
            <StatusBadge tone={view.statusTone}>{view.statusLabel}</StatusBadge>
          </div>
          {body(view)}
        </>
      )}
    </Modal>
  );
}
