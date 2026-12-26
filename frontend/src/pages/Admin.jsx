import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaEye, FaEyeSlash, FaArrowLeft, FaDownload, FaCheckCircle, FaMobileAlt } from 'react-icons/fa';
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
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean(window.navigator.standalone);
    if (standalone) setIsInstalled(true);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowInstallGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowInstallGuide((prev) => !prev);
  };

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

          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(148, 163, 184, 0.25)' }}>
            {isInstalled ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  padding: '0.65rem 1rem',
                  borderRadius: '0.85rem',
                  background: 'rgba(16, 185, 129, 0.14)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  color: '#047857',
                  fontSize: '0.82rem',
                  fontWeight: 700
                }}
              >
                <FaCheckCircle /> Admin App Installed on Device
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.55rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '0.85rem',
                    background: 'linear-gradient(135deg, #06245f 0%, #0d3885 100%)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <FaDownload /> Install OurDreamTrip Admin App
                </button>
                {showInstallGuide && (
                  <div
                    style={{
                      marginTop: '0.65rem',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '0.75rem',
                      background: 'rgba(15, 23, 42, 0.06)',
                      border: '1px solid rgba(148, 163, 184, 0.3)',
                      fontSize: '0.76rem',
                      lineHeight: 1.5,
                      color: '#334155',
                      textAlign: 'left'
                    }}
                  >
                    <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#06245f', marginBottom: '0.25rem' }}>
                      <FaMobileAlt /> Quick App Install Steps:
                    </strong>
                    <div>• <strong>Desktop (Chrome/Edge):</strong> Click the <strong>Install (⊕)</strong> icon in the top-right address bar.</div>
                    <div>• <strong>Android (Chrome):</strong> Tap <strong>⋮ Menu → Add to Home screen / Install app</strong>.</div>
                    <div>• <strong>iPhone/iPad (Safari):</strong> Tap <strong>Share (↑) → Add to Home Screen</strong>.</div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="text-center" style={{ marginTop: '1.25rem' }}>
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
