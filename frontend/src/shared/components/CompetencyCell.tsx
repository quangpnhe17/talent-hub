import { Tag } from 'antd';
import type { CompetencyType, ProficiencyLevel } from '@/shared/types/api';
import { COMPETENCY_TYPE_META, competencyLevelText } from '@/shared/utils/competency';

/** Hiển thị năng lực: tên + loại + mức hiện tại → mục tiêu; hoạt động thực hành (nếu có) ở dòng phụ. */
export default function CompetencyCell({
  type,
  name,
  current,
  target,
  activity,
}: {
  type?: CompetencyType | null;
  name?: string | null;
  current?: ProficiencyLevel | null;
  target?: ProficiencyLevel | null;
  activity?: React.ReactNode;
}) {
  const meta = type ? COMPETENCY_TYPE_META[type] : undefined;
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <strong>{name || 'Chưa nêu năng lực'}</strong>
        {meta && <Tag color={meta.color} style={{ marginInlineEnd: 0 }}>{meta.label}</Tag>}
      </div>
      <div style={{ color: '#475569', fontSize: 12 }}>{competencyLevelText(current, target)}</div>
      {activity && <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>Hoạt động: {activity}</div>}
    </div>
  );
}
