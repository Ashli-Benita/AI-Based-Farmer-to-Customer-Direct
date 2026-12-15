import { useEffect, useRef, useState } from 'react';
import { authApi } from '../services/api';
import { AuthContext } from './authStore';

const TOKEN_KEY = 'farmlink_token';

function isJwtExpired(jwt) {
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1]));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/**
 * Manages authenticated user session, JWT persistence, login, registration, and logout.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved && isJwtExpired(saved)) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return saved;
  });
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(token));
  const skipNextFetchRef = useRef(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      setLoading(false);
      return;
    }

    let active = true;
    authApi
      .me(token)
      .then((userData) => {
        if (active) {
          setUser(userData);
        }
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const saveSession = (authData) => {
    skipNextFetchRef.current = true;
    localStorage.setItem(TOKEN_KEY, authData.token);
    setToken(authData.token);
    setUser(authData.user);
    return authData.user;
  };

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    return saveSession(data);
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    return saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
