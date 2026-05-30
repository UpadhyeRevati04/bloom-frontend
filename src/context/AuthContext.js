import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../utils/api';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bloom_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = localStorage.getItem('bloom_token');
    if (!token) { setLoading(false); return; }
    try {
      const res = await API.get('/auth/me');
      setUser(res.data);
      localStorage.setItem('bloom_user', JSON.stringify(res.data));
    } catch {
      localStorage.removeItem('bloom_token');
      localStorage.removeItem('bloom_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('bloom_token', res.data.token);
    localStorage.setItem('bloom_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (username, email, password, bio) => {
    const res = await API.post('/auth/register', { username, email, password, bio });
    localStorage.setItem('bloom_token', res.data.token);
    localStorage.setItem('bloom_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('bloom_token');
    localStorage.removeItem('bloom_user');
    setUser(null);
  };

  const updateUser = (data) => {
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem('bloom_user', JSON.stringify(updated));
  };

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, updateUser, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
