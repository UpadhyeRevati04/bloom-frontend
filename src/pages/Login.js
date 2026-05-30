import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.username}! 🌸`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  const demo = async () => {
    setLoading(true); setError('');
    try {
      const user = await login('maya@bloom.com', 'demo1234');
      toast.success(`Logged in as ${user.username}! 🌸`);
      navigate('/');
    } catch {
      setError('Demo login failed. Make sure the backend is running.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-icon">🌸</div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in to continue your creative journey</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password} onChange={set('password')} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-4" style={{ justifyContent: 'center', padding: '12px 24px' }} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button onClick={demo} className="btn btn-outline w-full" style={{ justifyContent: 'center' }} disabled={loading}>
          <span>🎭</span> Try Demo Account
        </button>

        <p style={{ textAlign: 'center', marginTop: 22, fontSize: '0.875rem', color: 'var(--text3)' }}>
          New to Bloom? <Link to="/register" style={{ color: 'var(--brand)', fontWeight: 600 }}>Create an account →</Link>
        </p>

        <div style={{ marginTop: 20, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 10, fontSize: '0.78rem', color: 'var(--text3)', textAlign: 'center', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text2)' }}>Demo accounts</strong><br/>
          maya / liam / priya <span style={{ margin: '0 4px' }}>·</span> password: <strong>demo1234</strong>
        </div>
      </div>
    </div>
  );
}
