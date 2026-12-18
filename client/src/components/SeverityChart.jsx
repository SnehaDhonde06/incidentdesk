import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const COLORS = { critical: '#e5484d', high: '#f08a24', medium: '#e9b52f', low: '#3b94d9' };

export default function SeverityChart({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (!total) return <div className="empty">No incidents in this period.</div>;

  return (
    <div className="donut">
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            {/* innerRadius > 0 turns a pie into a donut */}
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3} stroke="none">
              {data.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{total}</strong>
          <small>incidents</small>
        </div>
      </div>

      <ul className="legend">
        {data.map((d) => (
          <li key={d.name}>
            <span className="swatch" style={{ background: COLORS[d.name] }} />
            <span className="cap">{d.name}</span>
            <b>{d.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}