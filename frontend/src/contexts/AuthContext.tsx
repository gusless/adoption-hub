import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AuthResponse } from '../types/api';

interface AuthContextData {
  user: AuthResponse | null;
  isAuthenticated: boolean;
  login: (data: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => {
    const stored = localStorage.getItem('@AdoptionHub:user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = (data: AuthResponse) => {
    localStorage.setItem('@AdoptionHub:token', data.token);
    localStorage.setItem('@AdoptionHub:user', JSON.stringify(data));
    setUser(data);
  };

  const logout = () => {
    localStorage.removeItem('@AdoptionHub:token');
    localStorage.removeItem('@AdoptionHub:user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);