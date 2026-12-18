import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const REPORTED = '#f08a24';
const RESOLVED = '#2f9e63';

export default function TrendChart({ data }) {
  return (
    // ResponsiveContainer makes the chart fill its parent, so it shrinks on phones
    <ResponsiveContainer width="100%" height={290}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="gReported" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={REPORTED} stopOpacity={0.3} />
            <stop offset="95%" stopColor={REPORTED} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gResolved" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={RESOLVED} stopOpacity={0.3} />
            <stop offset="95%" stopColor={RESOLVED} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e7e2d6" vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7a72' }} minTickGap={24} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7a72' }} />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e7e2d6', fontSize: 13 }} />
        <Legend iconType="circle" verticalAlign="top" align="right" height={32} />
        <Area type="monotone" dataKey="created" name="Reported" stroke={REPORTED} strokeWidth={2.5} fill="url(#gReported)" />
        <Area type="monotone" dataKey="resolved" name="Resolved" stroke={RESOLVED} strokeWidth={2.5} fill="url(#gResolved)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}