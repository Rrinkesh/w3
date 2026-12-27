import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    api
      .me(token)
      .then((res) => {
        if (res?.user) setUser(res.user);
        else {
          setToken(null);
          setUser(null);
        }
      })
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveAuth = ({ token, user: nextUser }) => {
    setToken(token);
    setUser(nextUser);
  };

  const login = async (credentials) => {
    const data = await api.login(credentials);
    saveAuth(data);
    return data.user;
  };

  const signup = async (payload) => {
    const data = await api.signup(payload);
    saveAuth(data);
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuth: Boolean(user), login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
