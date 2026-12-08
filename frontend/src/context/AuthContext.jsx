import { useEffect, useState } from 'react';
import { authApi } from '../services/api';
import { AuthContext } from './authStore';

const TOKEN_KEY = 'farmlink_token';

/**
 * Manages authenticated user session, JWT persistence, login, registration, and logout.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!token) {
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
