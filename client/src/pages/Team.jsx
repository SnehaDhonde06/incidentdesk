import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Team() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.get('/users', { params: { all: true } })
      .then((res) => setMembers(res.data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const changeRole = async (id, role) => {
    try {
      setError('');
      await api.patch(`/users/${id}/role`, { role });
      // update the screen without re-fetching everything
      setMembers((list) => list.map((m) => (m._id === id ? { ...m, role } : m)));
      setNotice('Role updated');
      setTimeout(() => setNotice(''), 2000);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Team</h1>
          <p>Manage who can create, edit or only view incidents.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}
      {notice && <div className="notice">{notice}</div>}

      <section className="panel flush">
        <div className="table-meta">{members.length} member{members.length !== 1 && 's'}</div>
        <table className="tbl">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Joined</th><th>Role</th></tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m._id}>
                <td data-label="Name"><strong>{m.name}</strong>{m._id === user._id && <span className="muted small"> (you)</span>}</td>
                <td data-label="Email" className="small">{m.email}</td>
                <td data-label="Joined" className="small">{new Date(m.createdAt).toLocaleDateString('en-IN')}</td>
                <td data-label="Role">
                  <select
                    className="role-select" value={m.role}
                    disabled={m._id === user._id} // cannot change your own role
                    onChange={(e) => changeRole(m._id, e.target.value)}
                  >
                    <option value="admin">Admin</option>
                    <option value="engineer">Engineer</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}