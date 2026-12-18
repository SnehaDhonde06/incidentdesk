import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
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
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to your incident console.">
      <form onSubmit={handleSubmit} noValidate className="form">
        {serverError && <div className="alert">{serverError}</div>}

        <label>Email
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@company.com" />
          {errors.email && <small className="err">{errors.email}</small>}
        </label>

        <label>Password
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••" />
          {errors.password && <small className="err">{errors.password}</small>}
        </label>

        <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in...' : 'Login'}</button>
        <p className="muted small">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthLayout>
  );
}