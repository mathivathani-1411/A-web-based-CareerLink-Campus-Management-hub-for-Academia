import { useState } from 'react';
import { useApp } from '../context/AppContext';
import './LoginPage.css';

const DEMO = {
  student: { email: 'student@college.edu', password: 'student123' },
  faculty: { email: 'faculty@college.edu', password: 'faculty123' },
};

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_META = {
  student: { icon: '💻', label: 'Student Portal',  color: '#4f46e5', grad: 'linear-gradient(135deg,#1e3a8a,#4f46e5)' },
  faculty: { icon: '🏫', label: 'Faculty Portal',  color: '#0891b2', grad: 'linear-gradient(135deg,#0f172a,#0891b2)' },
};

export default function LoginPage({ role = 'student', onBack }) {
  const { login } = useApp();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const meta = ROLE_META[role];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !EMAIL_RE.test(email)) { setError('Enter a valid email address.'); return; }
    if (!password.trim()) { setError('Password is required.'); return; }
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err?.data?.error || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const autofill = () => { setEmail(DEMO[role].email); setPassword(DEMO[role].password); setError(''); };

  return (
    <div className="lp-root">
      <div className="lp-right">
        <div className="lp-card">

          {/* Back button */}
          <button className="lp-back-btn" onClick={onBack}>
            ← Back to Role Selection
          </button>

          <div className="lp-card-head">
            <div className="lp-card-emoji">{meta.icon}</div>
            <h2 className="lp-card-title">Welcome Back</h2>
            <p className="lp-card-sub">Sign in as <strong>{role === 'student' ? 'Student' : 'Faculty'}</strong> to continue</p>
          </div>

          {error && (
            <div className="lp-error">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="lp-form">
            <div className="lp-field">
              <label className="lp-label">Email Address</label>
              <div className="lp-input-wrap">
                <span className="lp-input-icon">✉️</span>
                <input
                  className="lp-input"
                  type="email"
                  placeholder={`${role}@college.edu`}
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  required
                />
              </div>
            </div>

            <div className="lp-field">
              <div className="lp-label-row">
                <label className="lp-label">Password</label>
                <button type="button" className="lp-forgot">Forgot Password?</button>
              </div>
              <div className="lp-input-wrap">
                <span className="lp-input-icon">🔒</span>
                <input
                  className="lp-input"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  required
                />
                <button type="button" className="lp-eye" onClick={() => setShowPwd(v => !v)}>
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" className="lp-signin-btn" disabled={loading}
              style={{ background: meta.grad }}>
              {loading
                ? <><span className="lp-spinner" /> Signing in...</>
                : <>Sign In <span className="lp-arrow">→</span></>
              }
            </button>
          </form>

          <div className="lp-demo">
            <div className="lp-demo-head">
              <span className="lp-demo-pulse" />
              <span className="lp-demo-label">DEMO CREDENTIALS</span>
            </div>
            <div className="lp-demo-row">
              <span>Email</span>
              <code>{DEMO[role].email}</code>
            </div>
            <div className="lp-demo-row">
              <span>Password</span>
              <code>{DEMO[role].password}</code>
            </div>
            <button type="button" className="lp-autofill-btn" onClick={autofill}>
              ⚡ Auto-fill Demo
            </button>
          </div>

          <p className="lp-footer">🔐 Secure login for students and faculty</p>
        </div>
      </div>
    </div>
  );
}

