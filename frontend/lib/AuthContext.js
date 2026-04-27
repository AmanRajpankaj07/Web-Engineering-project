'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import api from '@/lib/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get('resqnet_token');
    const savedUser = Cookies.get('resqnet_user');
    if (token && savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch {}
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    Cookies.set('resqnet_token', data.token, { expires: 30 });
    Cookies.set('resqnet_user', JSON.stringify(data.user), { expires: 30 });
    setUser(data.user);
    return data;
  };

  const register = async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    Cookies.set('resqnet_token', data.token, { expires: 30 });
    Cookies.set('resqnet_user', JSON.stringify(data.user), { expires: 30 });
    setUser(data.user);
    return data;
  };

  const logout = () => {
    Cookies.remove('resqnet_token');
    Cookies.remove('resqnet_user');
    setUser(null);
    window.location.href = '/auth/login';
  };

  const refreshUser = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      Cookies.set('resqnet_user', JSON.stringify(data.user), { expires: 30 });
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
