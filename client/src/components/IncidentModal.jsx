import { useState } from 'react';
import api, { getErrorMessage } from '../api/axios';

const empty = { title: '', description: '', service: '', severity: 'medium', status: 'open', assignee: '' };

export default function IncidentModal({ incident, users, onClose, onSaved }) {
  const editing = Boolean(incident);
  const [form, setForm] = useState(
    editing ? { ...incident, assignee: incident.assignee?._id || '' } : empty
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Title must be at least 3 characters';
    if (form.service.trim().length === 0) e.service = 'Service name is required';
    if (form.description.trim().length < 10) e.description = 'Description must be at least 10 characters';
    return e;
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      title: form.title, description: form.description, service: form.service,
      severity: form.severity, status: form.status, assignee: form.assignee,
    };

    try {
      setBusy(true);
      setServerError('');
      if (editing) await api.put(`/incidents/${incident._id}`, payload);
      else await api.post('/incidents', payload);
      onSaved();
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{editing ? 'Update incident' : 'Log new incident'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="form">
          {serverError && <div className="alert">{serverError}</div>}

          <label>Title
            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Checkout API returning 500" />
            {errors.title && <small className="err">{errors.title}</small>}
          </label>

          <label>Affected service
            <input name="service" value={form.service} onChange={handleChange} placeholder="e.g. payments-api" />
            {errors.service && <small className="err">{errors.service}</small>}
          </label>

          <label>Description
            <textarea name="description" rows="4" value={form.description} onChange={handleChange} placeholder="What happened? What is the impact?" />
            {errors.description && <small className="err">{errors.description}</small>}
          </label>

          <div className="row-3">
            <label>Severity
              <select name="severity" value={form.severity} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </label>
            <label>Status
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
            <label>Assignee
              <select name="assignee" value={form.assignee} onChange={handleChange}>
                <option value="">Unassigned</option>
                {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={busy}>
              {busy ? 'Saving...' : editing ? 'Save changes' : 'Create incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}