import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', bio: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      await register(form.username, form.email, form.password, form.bio);
      toast.success('Account created — welcome to Bloom! 🌸');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-icon">🌱</div>
        <h1 className="auth-title">Join Bloom</h1>
        <p className="auth-sub">Create your account and start sharing ideas</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" value={form.username} onChange={set('username')}
              placeholder="yourname" required minLength={3} maxLength={30} autoFocus
            />
            <div style={{ fontSize: '0.75rem', color: 'var(--text3)', marginTop: 4 }}>
              Letters, numbers and underscores only. 3–30 chars.
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password} onChange={set('password')} placeholder="At least 6 characters" required minLength={6} />
          </div>
          <div className="form-group">
            <label className="form-label">
              Bio <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400, color: 'var(--text3)' }}>(optional)</span>
            </label>
            <input className="form-input" value={form.bio} onChange={set('bio')} placeholder="Tell the world what you write about…" maxLength={200} />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-4" style={{ justifyContent: 'center', padding: '12px 24px' }} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Create Account →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 22, fontSize: '0.875rem', color: 'var(--text3)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--brand)', fontWeight: 600 }}>Sign in →</Link>
        </p>
      </div>
    </div>
  );
}
