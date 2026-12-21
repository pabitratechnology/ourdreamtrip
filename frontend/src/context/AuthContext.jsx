import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('odt_admin_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('odt_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (token && !user) {
      fetch('/api/admin/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => {
          if (d.success && d.user) {
            const u = { ...d.user, role: d.user.role === 'superadmin' ? 'admin' : d.user.role };
            setUser(u);
            localStorage.setItem('odt_admin_user', JSON.stringify(u));
            localStorage.setItem('auth_token', token);
            localStorage.setItem('auth_user', JSON.stringify(u));
          }
        })
        .catch(() => {});
    }
  }, [token, user]);

  const login = (newToken, newUser) => {
    const normalizedUser = {
      ...(newUser || { id: 'admin-1', name: 'Our Dream Trip Admin', email: 'ourdreamtrip1@gmail.com' }),
      role: !newUser?.role || newUser.role === 'superadmin' ? 'admin' : newUser.role
    };
    localStorage.setItem('odt_admin_token', newToken);
    localStorage.setItem('odt_admin_user', JSON.stringify(normalizedUser));
    localStorage.setItem('auth_token', newToken);
    localStorage.setItem('auth_user', JSON.stringify(normalizedUser));
    setToken(newToken);
    setUser(normalizedUser);
  };

  const logout = () => {
    localStorage.removeItem('odt_admin_token');
    localStorage.removeItem('odt_admin_user');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, setUser, isAuthenticated: Boolean(token) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      token: localStorage.getItem('odt_admin_token') || '',
      user: { id: 'admin-1', name: 'Our Dream Trip Admin', email: 'ourdreamtrip1@gmail.com', role: 'admin' },
      login: () => {},
      logout: () => {}
    };
  }
  return ctx;
}
