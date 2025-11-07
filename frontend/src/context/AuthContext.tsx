import React, { createContext, useState, useContext, useEffect } from 'react';
import type { User, LoginCredentials, RegisterData, AuthContextType } from '../types';
import { authAPI } from '../services/api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  //  it checks the token when the app first loads and fetches the current user if a token is found.
  // if the token is invalid or expires, it removes it from localStorage. and setting loading to false once the check is complete.
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI
        .getCurrentUser()
        .then((userData) => setUser(userData))
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const data = await authAPI.login(credentials);
    localStorage.setItem('token', data.access_token);
    const userData = await authAPI.getCurrentUser();
    setUser(userData);
  };

  const register = async (data: RegisterData) => {
    await authAPI.register(data);
    await login({ username: data.username, password: data.password });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
