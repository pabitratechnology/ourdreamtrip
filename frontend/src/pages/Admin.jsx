import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaEye, FaEyeSlash, FaArrowLeft } from 'react-icons/fa';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '../context/AuthContext.jsx';
import AdminDashboard from './AdminDashboard.tsx';

function AdminPortalInner() {
  const { token, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });
      const data = await res.json();
      if (data.success && data.token) {
        login(data.token, data.user);
      } else {
        setLoginError(data.error || 'Invalid credentials. Access denied.');
      }
    } catch {
      setLoginError('Could not reach backend API server. Please verify the backend service is running.');
    } finally {
      setLoginLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="admin-login-wrapper">
        <div className="admin-login-card glass-card">
          <div className="login-brand-head">
            <div className="login-shield-icon">
              <FaShieldAlt />
            </div>
            <h2>OurDreamTrip</h2>
            <span className="login-sub">Internal DMC Operations &amp; Administration</span>
          </div>

          {loginError && (
            <div className="admin-error-box" role="alert">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="admin-form">
            <div className="form-field-group">
              <label>Administrator Username</label>
              <div className="input-with-icon">
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter administrator username"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="form-field-group">
              <label>Password</label>
              <div className="input-with-icon password-wrap" style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-yellow btn-full btn-lg" disabled={loginLoading}>
              {loginLoading ? 'Authenticating...' : 'Sign In to Admin Portal'}
            </button>
          </form>

          <div className="text-center" style={{ marginTop: '1.5rem' }}>
            <Link to="/" className="back-link"><FaArrowLeft /> Return to Website</Link>
          </div>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}

export default function Admin() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors />
      <AdminPortalInner />
    </AuthProvider>
  );
}
