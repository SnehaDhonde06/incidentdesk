export default function StatCard({ label, value, hint, tone = 'ok', icon: Icon }) {
  return (
    <div className={`stat stat-${tone}`}>
      <div className="stat-icon"><Icon size={20} /></div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        <span className="stat-hint">{hint}</span>
      </div>
    </div>
  );
}