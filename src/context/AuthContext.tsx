import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { User } from '../types';
import { api, tokenStorage } from '../lib/api';

interface AuthContextType {
  currentUser: User | null;
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<User>;
  registerStudent: (payload: { name: string; email: string; password: string; department: string }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const token = tokenStorage.get();

      if (!token) {
        setIsInitializing(false);
        return;
      }

      try {
        const { user } = await api.auth.me();
        setCurrentUser(user);
      } catch {
        tokenStorage.clear();
        setCurrentUser(null);
      } finally {
        setIsInitializing(false);
      }
    };

    void bootstrap();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const response = await api.auth.login(email, password);
    tokenStorage.set(response.token);
    setCurrentUser(response.user);
    return response.user;
  };

  const registerStudent = async (payload: { name: string; email: string; password: string; department: string }): Promise<User> => {
    const response = await api.auth.registerStudent(payload);
    tokenStorage.set(response.token);
    setCurrentUser(response.user);
    return response.user;
  };

  const logout = () => {
    tokenStorage.clear();
    setCurrentUser(null);
  };

  const refreshUser = async () => {
    const { user } = await api.auth.me();
    setCurrentUser(user);
  };

  const value = useMemo(
    () => ({ currentUser, isInitializing, login, registerStudent, logout, refreshUser }),
    [currentUser, isInitializing]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
