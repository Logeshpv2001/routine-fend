import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMeApi, loginApi, registerApi } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('routine_token');
      if (token) {
        try {
          const res = await getMeApi();
          if (res.success) {
            setUser(res.data.user);
            setSettings(res.data.settings);
          }
        } catch (err) {
          console.error('Failed to authenticate stored token:', err);
          localStorage.removeItem('routine_token');
        }
      }
      setLoading(false);
    };
    checkLoggedIn();
  }, []);

  const login = async (credentials) => {
    const res = await loginApi(credentials);
    if (res.success) {
      localStorage.setItem('routine_token', res.data.token);
      setUser({ _id: res.data._id, name: res.data.name, email: res.data.email });
      // Fetch full settings
      const meRes = await getMeApi();
      if (meRes.success) {
        setSettings(meRes.data.settings);
      }
    }
    return res;
  };

  const register = async (userData) => {
    const res = await registerApi(userData);
    if (res.success) {
      localStorage.setItem('routine_token', res.data.token);
      setUser({ _id: res.data._id, name: res.data.name, email: res.data.email });
      const meRes = await getMeApi();
      if (meRes.success) {
        setSettings(meRes.data.settings);
      }
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('routine_token');
    setUser(null);
    setSettings(null);
  };

  const updateLocalSettings = (newSettings) => {
    setSettings(newSettings);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        loading,
        login,
        register,
        logout,
        updateLocalSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
