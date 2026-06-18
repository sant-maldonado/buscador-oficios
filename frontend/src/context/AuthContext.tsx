import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '../services/api';

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  trade?: string;
  province?: string;
  city?: string;
}

interface AuthContextType {
  user: User | null;
  userType: 'professional' | 'client' | null;
  loading: boolean;
  login: (email: string, password: string, type: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userType, setUserType] = useState<'professional' | 'client' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedType = localStorage.getItem('userType') as 'professional' | 'client' | null;
    if (token && savedType) {
      api.setToken(token);
      setUserType(savedType);
      api.getMe().then(setUser).catch(() => {
        api.setToken(null);
        localStorage.removeItem('userType');
        setUserType(null);
      }).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string, type: string) => {
    const res = await api.login(email, password, type);
    api.setToken(res.token);
    localStorage.setItem('userType', type);
    setUserType(type as 'professional' | 'client');
    setUser(res.user);
  };

  const logout = () => {
    api.setToken(null);
    localStorage.removeItem('userType');
    setUser(null);
    setUserType(null);
  };

  return (
    <AuthContext.Provider value={{ user, userType, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
