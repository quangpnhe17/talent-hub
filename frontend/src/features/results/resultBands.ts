export const bands = [
  { label: 'Xuất sắc', range: '≥ 4.50', min: 4.5, color: '#079b39' },
  { label: 'Tốt', range: '4.00 – 4.49', min: 4, color: '#086aff' },
  { label: 'Đạt', range: '3.00 – 3.99', min: 3, color: '#ffbf00' },
  { label: 'Cần cải thiện', range: '< 3.00', min: 0, color: '#f22929' },
];
export function classify(score?: number | null) {
  return score == null ? -1 : bands.findIndex((b) => score >= b.min);
}
export function mean(values: (number | null | undefined)[]) {
  const scores = values.filter((v): v is number => v != null);
  return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
}
