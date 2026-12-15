import { Grid, Tag } from 'antd';
import { BOX_LABELS } from '@/shared/utils/labels';

const ROWS: { label: string; shortLabel: string; boxes: number[] }[] = [
  { label: 'Tiềm năng Cao (≥3.75)', shortLabel: 'TN Cao', boxes: [7, 8, 9] },
  { label: 'Tiềm năng TB (2.5–3.74)', shortLabel: 'TN TB', boxes: [4, 5, 6] },
  { label: 'Tiềm năng Thấp (<2.5)', shortLabel: 'TN Thấp', boxes: [1, 2, 3] },
];

const COLS = [
  { label: 'Hiệu suất Thấp (<2.5)', shortLabel: 'HS Thấp' },
  { label: 'Hiệu suất TB (2.5–3.74)', shortLabel: 'HS TB' },
  { label: 'Hiệu suất Cao (≥3.75)', shortLabel: 'HS Cao' },
];

export default function PersonalNineBoxMatrix({
  finalBox,
  rawBox,
  compact = false,
}: {
  finalBox?: number | null;
  rawBox?: number | null;
  compact?: boolean;
}) {
  const screens = Grid.useBreakpoint();
  const isNarrow = compact || !screens.sm;
  const moved = Boolean(rawBox && finalBox && rawBox !== finalBox);

  return (
    <div style={{ width: '100%' }}>
      {moved && (
        <div style={{ marginBottom: 8, fontSize: 12.5, color: '#475569' }}>
          Hiệu chỉnh vị trí: <Tag color="default">Trước: Ô {rawBox}</Tag> → <Tag color="blue">Sau: Ô {finalBox}</Tag>
        </div>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isNarrow ? '58px repeat(3, minmax(0, 1fr))' : '120px repeat(3, minmax(0, 1fr))',
          gap: isNarrow ? 4 : 6,
          alignItems: 'stretch',
        }}
      >
        {ROWS.map((row) => (
          <div key={row.label} style={{ display: 'contents' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: isNarrow ? 4 : 6,
                fontSize: isNarrow ? 10.5 : 11.5,
                fontWeight: 600,
                color: '#475569',
                textAlign: 'right',
                lineHeight: 1.2,
              }}
            >
              {isNarrow ? row.shortLabel : row.label}
            </div>
            {row.boxes.map((box) => {
              const isFinal = finalBox === box;
              const isRaw = moved && rawBox === box;
              const meta = BOX_LABELS[box];
              const bg = isFinal ? '#e8f1ff' : isRaw ? '#fff7e6' : '#f8fafc';
              const border = isFinal ? '2px solid #0754f7' : isRaw ? '2px dashed #d97706' : '1px solid #e2e8f0';

              return (
                <div
                  key={box}
                  data-testid={`nine-box-cell-${box}`}
                  data-active={isFinal ? 'true' : 'false'}
                  style={{
                    background: bg,
                    border,
                    borderRadius: 8,
                    padding: isNarrow ? '6px 6px' : '10px 10px',
                    minHeight: isNarrow ? 54 : 68,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 3,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 3,
                    }}
                  >
                    <strong style={{ fontSize: isNarrow ? 11.5 : 12.5, color: isFinal ? '#0648d0' : '#334155', whiteSpace: 'nowrap' }}>
                      Ô {box}
                    </strong>
                    {isFinal && (
                      <span
                        style={{
                          fontSize: isNarrow ? 9.5 : 10.5,
                          fontWeight: 700,
                          background: '#0754f7',
                          color: '#fff',
                          borderRadius: 99,
                          padding: isNarrow ? '1px 5px' : '1px 7px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Hiện tại
                      </span>
                    )}
                    {isRaw && (
                      <span
                        style={{
                          fontSize: isNarrow ? 9.5 : 10.5,
                          fontWeight: 600,
                          background: '#fef3c7',
                          color: '#92400e',
                          borderRadius: 99,
                          padding: '1px 5px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Gốc
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: isNarrow ? 10.5 : 11.5, color: isFinal ? '#0f172a' : '#64748b', lineHeight: 1.25 }}>
                    {meta?.shortName}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div />
        {COLS.map((col) => (
          <div
            key={col.label}
            style={{
              textAlign: 'center',
              fontSize: isNarrow ? 10.5 : 11.5,
              fontWeight: 600,
              color: '#475569',
              paddingTop: 2,
            }}
          >
            {isNarrow ? col.shortLabel : col.label}
          </div>
        ))}
      </div>
    </div>
  );
}
