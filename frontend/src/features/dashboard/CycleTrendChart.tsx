import { Empty, Grid } from 'antd';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardCycleTrendDto } from '@/shared/types/api';

export default function CycleTrendChart({ trends }: { trends: DashboardCycleTrendDto[] }) {
  const { xl } = Grid.useBreakpoint();
  if (!trends.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có kết quả để hiển thị xu hướng" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart key={xl ? 'wide' : 'compact'} data={trends} margin={{ top: 8, right: 10, bottom: 4, left: 0 }}>
        <CartesianGrid stroke="#dce3ef" vertical={false} />
        <XAxis dataKey="cycleName" tickLine={false} tick={{ fontSize: 12 }} minTickGap={22} />
        <YAxis width={34} domain={[1, 5]} tickCount={9} tickLine={false} tick={{ fontSize: 12 }} />
        <Tooltip contentStyle={{ maxWidth: 200, whiteSpace: 'normal' }} />
        <Legend iconType="plainline" layout={xl ? 'vertical' : 'horizontal'} align={xl ? 'right' : 'center'} verticalAlign={xl ? 'middle' : 'bottom'} />
        <Line type="linear" dataKey="avgPerformance" name="Performance TB" stroke="#256bd8" strokeWidth={3} dot={{ r: 5, fill: '#256bd8' }} />
        <Line type="linear" dataKey="avgPotential" name="Potential TB" stroke="#4bc67e" strokeWidth={3} dot={{ r: 5, fill: '#4bc67e' }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
