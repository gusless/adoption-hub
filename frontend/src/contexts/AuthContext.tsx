import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AuthResponse } from '../types/api';

interface AuthContextData {
  user: AuthResponse | null;
  isAuthenticated: boolean;
  login: (data: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

function extractRoleFromToken(token?: string): string | undefined {
  if (!token) return undefined;
  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return undefined;
    const json = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json);

    if (typeof payload.role === 'string') return payload.role;
    if (Array.isArray(payload.roles) && payload.roles.length > 0) return String(payload.roles[0]);
    if (Array.isArray(payload.authorities) && payload.authorities.length > 0) {
      const first = payload.authorities[0];
      return typeof first === 'string' ? first : first?.authority;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function normalizeUser(data: AuthResponse): AuthResponse {
  const anyData = data as any;
  const resolvedRole =
      data.role ||
      (Array.isArray(anyData.roles) ? anyData.roles[0] : undefined) ||
      extractRoleFromToken(data.token) ||
      (anyData.cnpj || anyData.shelterName ? 'ROLE_SHELTER' : undefined);

  return {
    ...data,
    ...(resolvedRole ? { role: resolvedRole } : {}),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => {
    const stored = localStorage.getItem('@AdoptionHub:user');
    if (!stored) return null;
    try {
      return normalizeUser(JSON.parse(stored));
    } catch {
      return null;
    }
  });

  const login = (data: AuthResponse) => {
    const normalized = normalizeUser(data);
    localStorage.setItem('@AdoptionHub:token', normalized.token);
    localStorage.setItem('@AdoptionHub:user', JSON.stringify(normalized));
    setUser(normalized);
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