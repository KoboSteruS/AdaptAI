import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './TrendChart.css';

interface TrendChartProps {
  data: Array<{ name: string; total: number; agent: number }>;
}

export function TrendChart({ data }: TrendChartProps) {
  return (
    <div className="trend-chart">
      <div className="trend-chart__header">
        <div>
          <h3>Analytic</h3>
          <span>Conversation volume over time</span>
        </div>
        <button type="button">Download</button>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ left: 0, top: 10, right: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#9e7bff" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#9e7bff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorAgent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff66c4" stopOpacity={0.5} />
              <stop offset="95%" stopColor="#ff66c4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="name" stroke="rgba(235, 222, 255, 0.55)" tickLine={false} axisLine={false} />
          <YAxis stroke="rgba(235, 222, 255, 0.35)" tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ stroke: 'rgba(158, 123, 255, 0.25)', strokeWidth: 2 }}
            contentStyle={{
              background: '#1d1130',
              borderRadius: 16,
              border: '1px solid rgba(158, 123, 255, 0.4)',
              color: '#f4edff',
            }}
          />
          <Area type="monotone" dataKey="total" stroke="#b097ff" fill="url(#colorTotal)" strokeWidth={2} />
          <Area type="monotone" dataKey="agent" stroke="#ff66c4" fill="url(#colorAgent)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default TrendChart;
