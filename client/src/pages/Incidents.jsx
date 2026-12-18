import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../hooks/useDebounce';
import IncidentModal from '../components/IncidentModal';

const initialFilters = { search: '', severity: '', status: '', sort: 'newest', page: 1 };

export default function Incidents() {
  const { user } = useAuth();
  const [filters, setFilters] = useState(initialFilters);
  const [incidents, setIncidents] = useState([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState({ open: false, incident: null });
  const [refreshKey, setRefreshKey] = useState(0);

  const debouncedSearch = useDebounce(filters.search);
  const canCreate = user.role !== 'viewer';

  // Same rule as the backend: admin, creator or assignee
  const canEdit = (inc) =>
    user.role === 'admin' || inc.createdBy?._id === user._id || inc.assignee?._id === user._id;

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await api.get('/incidents', {
          params: { ...filters, search: debouncedSearch, limit: 8 },
        });
        setIncidents(data.data);
        setPages(data.pages);
        setTotal(data.total);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, filters.severity, filters.status, filters.sort, filters.page, refreshKey]);

  useEffect(() => {
    if (canCreate) api.get('/users').then((res) => setUsers(res.data.data)).catch(() => {});
  }, [canCreate]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });

  const handleDelete = async (inc) => {
    if (!window.confirm(`Delete "${inc.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/incidents/${inc._id}`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const closeModal = () => setModal({ open: false, incident: null });
  const handleSaved = () => { closeModal(); setRefreshKey((k) => k + 1); };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Incidents</h1>
          <p>Search, filter and manage every incident.</p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => setModal({ open: true, incident: null })}>
            <Plus size={16} /> New incident
          </button>
        )}
      </div>

      <section className="toolbar">
        <div className="search-wrap">
          <Search size={16} />
          <input
            name="search" value={filters.search} placeholder="Search title or service..."
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          />
        </div>
        <select name="severity" value={filters.severity} onChange={handleFilter}>
          <option value="">All severity</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select name="status" value={filters.status} onChange={handleFilter}>
          <option value="">All status</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
        </select>
        <select name="sort" value={filters.sort} onChange={handleFilter}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="severity">Highest severity</option>
        </select>
      </section>

      {error && <div className="alert">{error}</div>}

      <section className="panel flush">
        <div className="table-meta">
          {total} incident{total !== 1 && 's'} {loading && <span>· loading...</span>}
        </div>

        {!loading && incidents.length === 0 ? (
          <div className="empty">No incidents match your filters.</div>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Incident</th><th>Service</th><th>Severity</th>
                <th>Status</th><th>Assignee</th><th>Created</th><th></th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => (
                <tr key={inc._id}>
                  <td data-label="Incident">
                    <strong>{inc.title}</strong>
                    <div className="muted small clamp">{inc.description}</div>
                  </td>
                  <td data-label="Service" className="mono small">{inc.service}</td>
                  <td data-label="Severity"><span className={`badge badge-${inc.severity}`}>{inc.severity}</span></td>
                  <td data-label="Status"><span className={`pill pill-${inc.status}`}>{inc.status}</span></td>
                  <td data-label="Assignee">{inc.assignee?.name || <span className="muted">Unassigned</span>}</td>
                  <td data-label="Created" className="small">{new Date(inc.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="actions">
                    {canCreate && canEdit(inc) && (
                      <button className="btn btn-small" onClick={() => setModal({ open: true, incident: inc })}>Edit</button>
                    )}
                    {user.role === 'admin' && (
                      <button className="btn btn-small btn-danger" onClick={() => handleDelete(inc)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="pager">
          <button className="btn btn-small" disabled={filters.page <= 1}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>← Prev</button>
          <span>Page {filters.page} of {pages}</span>
          <button className="btn btn-small" disabled={filters.page >= pages}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next →</button>
        </div>
      </section>

      {modal.open && (
        <IncidentModal incident={modal.incident} users={users} onClose={closeModal} onSaved={handleSaved} />
      )}
    </>
  );
}