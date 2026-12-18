import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'engineer' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      setBusy(true);
      setServerError('');
      await register(form);
      navigate('/');
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Create account" subtitle="Join your team's incident console.">
      <form onSubmit={handleSubmit} noValidate className="form">
        {serverError && <div className="alert">{serverError}</div>}

        <label>Full name
          <input name="name" value={form.name} onChange={handleChange} placeholder="Sneha Dhonde" />
          {errors.name && <small className="err">{errors.name}</small>}
        </label>

        <label>Email
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@company.com" />
          {errors.email && <small className="err">{errors.email}</small>}
        </label>

        <label>Password
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="min 6 characters" />
          {errors.password && <small className="err">{errors.password}</small>}
        </label>

        <label>Role
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="engineer">Engineer (create and update incidents)</option>
            <option value="viewer">Viewer (read-only)</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating...' : 'Register'}</button>
        <p className="muted small">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </AuthLayout>
  );
}