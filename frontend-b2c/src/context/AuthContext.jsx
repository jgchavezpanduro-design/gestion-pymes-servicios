import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const adminToken = localStorage.getItem('token');
    const adminUser = localStorage.getItem('usuario');
    const b2cToken = localStorage.getItem('b2c_token');
    const b2cUser = localStorage.getItem('b2c_user');

    if (adminToken && adminUser) {
      setUser({ ...JSON.parse(adminUser), isAdmin: true });
    } else if (b2cToken && b2cUser) {
      setUser({ ...JSON.parse(b2cUser), isB2C: true });
    }
    setLoading(false);
  }, []);

  const loginAdmin = async (email, password) => {
    try {
      // Usar la ruta original de admin login
      const res = await api.post('/login', { email, password });
      localStorage.setItem('token', res.token);
      localStorage.setItem('usuario', JSON.stringify(res.usuario));
      setUser({ ...res.usuario, isAdmin: true });
      return res;
    } catch (error) {
      throw error;
    }
  };

  const loginB2C = async (email, password, negocioId) => {
    try {
      const res = await api.post('/b2c/login', { email, password, negocio_id: negocioId });
      localStorage.setItem('b2c_token', res.token);
      localStorage.setItem('b2c_user', JSON.stringify(res.cliente));
      setUser({ ...res.cliente, isB2C: true });
      return res;
    } catch (error) {
      throw error;
    }
  };

  const login = loginB2C; // Mantener la compatibilidad con componentes existentes

  const register = async (data) => {
    try {
      const res = await api.post('/b2c/register', data);
      localStorage.setItem('b2c_token', res.token);
      localStorage.setItem('b2c_user', JSON.stringify(res.cliente));
      setUser({ ...res.cliente, isB2C: true });
      return res;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('b2c_token');
    localStorage.removeItem('b2c_user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
