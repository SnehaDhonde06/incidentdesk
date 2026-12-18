import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Activity, CheckCircle2, Flame, Lightbulb, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import TrendChart from '../components/TrendChart';
import SeverityChart from '../components/SeverityChart';

const RANGES = [7, 30, 90];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// "+25% vs previous period" style text
const change = (now, prev) => {
  if (prev === 0) return now > 0 ? 'new activity' : 'no change';
  const pct = Math.round(((now - prev) / prev) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}% vs previous period`;
};

const formatHours = (h) => {
  if (h == null) return '—';
  if (h < 1) return `${Math.round(h * 60)} min`;
  if (h < 48) return `${h.toFixed(1)} h`;
  return `${(h / 24).toFixed(1)} days`;
};

export default function Overview() {
  const { user } = useAuth();
  const [range, setRange] = useState(7);
  const [data, setData] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  // Re-fetch analytics whenever the range (7/30/90) changes
  useEffect(() => {
    api.get('/incidents/analytics', { params: { range } })
      .then((res) => { setData(res.data.data); setError(''); })
      .catch((err) => setError(getErrorMessage(err)));
  }, [range]);

  useEffect(() => {
    api.get('/incidents', { params: { limit: 5, sort: 'newest' } })
      .then((res) => setRecent(res.data.data))
      .catch(() => {});
  }, []);

  const t = data?.totals;
  const p = data?.period;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>{greeting()}, {user.name.split(' ')[0]}. Here is your incident overview.</p>
        </div>
        <div className="seg" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <button key={r} className={r === range ? 'active' : ''} onClick={() => setRange(r)}>{r}D</button>
          ))}
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <section className="stats">
        <StatCard tone="dark" icon={Layers} label="Total incidents" value={t ? t.all : '—'}
          hint={p ? `${p.created} new in ${range} days` : ' '} />
        <StatCard tone="warn" icon={Activity} label="Active" value={t ? t.active : '—'}
          hint={t ? `${t.open} open · ${t.investigating} investigating` : ' '} />
        <StatCard tone="ok" icon={CheckCircle2} label={`Resolved · ${range}d`} value={p ? p.resolved : '—'}
          hint={p ? change(p.resolved, p.prevResolved) : ' '} />
        <StatCard tone="danger" icon={Flame} label="Critical active" value={t ? t.criticalActive : '—'}
          hint={t ? (t.criticalActive === 0 ? 'All clear' : 'Needs attention') : ' '} />
      </section>

      <section className="grid-2">
        <div className="panel">
          <div className="panel-head"><h2>Reported vs resolved</h2></div>
          {data ? <TrendChart data={data.timeline} /> : <div className="empty">Loading...</div>}
        </div>
        <div className="panel">
          <div className="panel-head"><h2>By severity</h2></div>
          {data ? <SeverityChart data={data.bySeverity} /> : <div className="empty">Loading...</div>}
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h2>Recent incidents</h2>
            <Link to="/incidents" className="link-arrow">View all <ArrowRight size={15} /></Link>
          </div>
          {recent.length === 0 ? (
            <div className="empty">No incidents yet.</div>
          ) : (
            <ul className="recent">
              {recent.map((inc) => (
                <li key={inc._id}>
                  <span className={`dot dot-${inc.severity}`} />
                  <div className="recent-main">
                    <strong>{inc.title}</strong>
                    <small>
                      {inc.service} · {new Date(inc.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </small>
                  </div>
                  <span className={`badge badge-${inc.severity}`}>{inc.severity}</span>
                  <span className={`pill pill-${inc.status}`}>{inc.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel insight">
          <div className="insight-head"><Lightbulb size={18} /> Insight</div>
          <p>{data ? data.insight : 'Loading...'}</p>
          <div className="insight-metrics">
            <div>
              <small>Avg. resolution time</small>
              <strong>{formatHours(data?.avgResolutionHours)}</strong>
            </div>
            <div>
              <small>Busiest service</small>
              <strong>{data?.byService[0]?.name || '—'}</strong>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}