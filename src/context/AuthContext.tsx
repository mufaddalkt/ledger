import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { soundEffects } from '../utils/audio';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  signup: (name: string, email: string, password?: string, company?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ledger_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null; // Starts logged out so user registers or logs in with their own account
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('ledger_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ledger_auth_user');
    }
  }, [user]);

  const login = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    soundEffects.click();
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: password || '' })
      });

      const data = await res.json();

      if (res.ok && data.success && data.user) {
        setUser(data.user);
        soundEffects.saleRecord();
        setIsLoading(false);
        return { success: true };
      } else {
        setIsLoading(false);
        return { success: false, message: data.message || 'Invalid email or password' };
      }
    } catch {
      // Offline fallback
      setIsLoading(false);
      return { success: false, message: 'Could not reach auth server. Please check your connection.' };
    }
  };

  const signup = async (name: string, email: string, password?: string, company?: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    soundEffects.click();

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password: password || '',
          company: company?.trim()
        })
      });

      const data = await res.json();

      if (res.ok && data.success && data.user) {
        // Clear local storage data from previous session so new user starts completely fresh at 0
        localStorage.removeItem('ledger_sales');
        localStorage.removeItem('ledger_expenses');
        localStorage.removeItem('ledger_budgets');
        localStorage.removeItem('ledger_goal');

        setUser(data.user);
        soundEffects.celebration();
        setIsLoading(false);
        return { success: true };
      } else {
        setIsLoading(false);
        return { success: false, message: data.message || 'Could not register account' };
      }
    } catch {
      setIsLoading(false);
      return { success: false, message: 'Server connection error.' };
    }
  };

  const logout = () => {
    soundEffects.pop();
    setUser(null);
    localStorage.removeItem('ledger_auth_user');
    localStorage.removeItem('ledger_sales');
    localStorage.removeItem('ledger_expenses');
    localStorage.removeItem('ledger_budgets');
    localStorage.removeItem('ledger_goal');
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    soundEffects.click();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
