import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserRole, UserSession } from '../types';

interface AuthContextType {
  user: UserSession | null;
  token: string | null;
  role: UserRole;
  demoUsers: UserSession[];
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (payload: { name: string; email: string; password: string; role?: UserRole }) => Promise<boolean>;
  logout: () => void;
  switchDemoUser: (userId: string) => Promise<void>;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'urbanpulse_auth_token';
const USER_KEY = 'urbanpulse_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem(TOKEN_KEY);
  });

  const [demoUsers, setDemoUsers] = useState<UserSession[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch demo users from backend for seamless persona switching
  const fetchDemoUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/demo-users');
      if (res.ok) {
        const users = await res.json();
        setDemoUsers(users);
        // If no user is logged in, default to Citizen for first-time visits
        if (!user && users.length > 0) {
          const defaultCitizen = users.find((u: UserSession) => u.role === 'CITIZEN') || users[0];
          // Auto login with default citizen
          login(defaultCitizen.email, 'citizen123');
        }
      }
    } catch (e) {
      console.error('Failed to fetch demo personas:', e);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDemoUsers();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) return false;

      const data = await res.json();
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      localStorage.setItem(TOKEN_KEY, data.token);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    }
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
  }): Promise<boolean> => {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) return false;

      const data = await res.json();
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      localStorage.setItem(TOKEN_KEY, data.token);
      return true;
    } catch (err) {
      console.error('Registration error:', err);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  };

  const switchDemoUser = async (userId: string) => {
    const target = demoUsers.find((u) => u.id === userId);
    if (!target) return;

    // Login with corresponding demo password
    const password =
      target.role === 'ADMIN'
        ? 'admin123'
        : target.role === 'OFFICER'
        ? 'officer123'
        : 'citizen123';

    await login(target.email, password);
  };

  // Helper fetch with auth token attached
  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}): Promise<Response> => {
      const headers = new Headers(init.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return fetch(url, { ...init, headers });
    },
    [token]
  );

  const role: UserRole = user?.role || 'CITIZEN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        demoUsers,
        isLoading,
        login,
        register,
        logout,
        switchDemoUser,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
