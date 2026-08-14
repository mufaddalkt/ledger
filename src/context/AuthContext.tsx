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

interface StoredUser extends User {
  passwordHash?: string;
}

// Simple deterministic hash for password check
function hashPassword(pwd: string): string {
  let hash = 0;
  for (let i = 0; i < pwd.length; i++) {
    const char = pwd.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return 'h_' + Math.abs(hash).toString(36) + '_' + pwd.length;
}

function getLocalUsers(): Record<string, StoredUser> {
  try {
    const raw = localStorage.getItem('ledger_auth_registry_v2');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalUsers(users: Record<string, StoredUser>) {
  try {
    localStorage.setItem('ledger_auth_registry_v2', JSON.stringify(users));
  } catch {
    // ignore
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ledger_active_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('ledger_active_session', JSON.stringify(user));
    } else {
      localStorage.removeItem('ledger_active_session');
    }
  }, [user]);

  const login = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    soundEffects.click();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password || '';

    if (!cleanEmail || !cleanPassword) {
      setIsLoading(false);
      return { success: false, message: 'Please enter both your email address and password.' };
    }

    // 1. Try server API
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          soundEffects.saleRecord();
          setIsLoading(false);
          return { success: true };
        } else if (data.message) {
          setIsLoading(false);
          return { success: false, message: data.message };
        }
      }
    } catch {
      // Server offline/serverless cold start -> check local registered registry
    }

    // 2. Strict local verification
    const localUsers = getLocalUsers();
    const existing = Object.values(localUsers).find(u => u.email.toLowerCase() === cleanEmail);

    if (!existing) {
      setIsLoading(false);
      return { 
        success: false, 
        message: 'No account found with this email. Please click "Create Account" above to register.' 
      };
    }

    const expectedHash = hashPassword(cleanPassword);
    if (existing.passwordHash && existing.passwordHash !== expectedHash) {
      setIsLoading(false);
      return { 
        success: false, 
        message: 'Incorrect password. Please verify your credentials and try again.' 
      };
    }

    const { passwordHash: _, ...safeUser } = existing;
    setUser(safeUser);
    soundEffects.saleRecord();
    setIsLoading(false);
    return { success: true };
  };

  const signup = async (name: string, email: string, password?: string, company?: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    soundEffects.click();
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanPassword = password || '';

    if (!cleanName || !cleanEmail || !cleanPassword) {
      setIsLoading(false);
      return { success: false, message: 'Name, email, and password are all required.' };
    }

    if (cleanPassword.length < 4) {
      setIsLoading(false);
      return { success: false, message: 'Password must be at least 4 characters.' };
    }

    // 1. Check local registry first to prevent duplicate accounts
    const localUsers = getLocalUsers();
    const alreadyExists = Object.values(localUsers).find(u => u.email.toLowerCase() === cleanEmail);
    if (alreadyExists) {
      setIsLoading(false);
      return { 
        success: false, 
        message: 'An account with this email already exists. Please switch to "Sign In".' 
      };
    }

    // 2. Try server API
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password: cleanPassword,
          company: company?.trim()
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          // Initialize fresh data namespace
          localUsers[data.user.id] = { ...data.user, passwordHash: hashPassword(cleanPassword) };
          saveLocalUsers(localUsers);

          localStorage.removeItem(`ledger_sales_${data.user.id}`);
          localStorage.removeItem(`ledger_expenses_${data.user.id}`);
          localStorage.removeItem(`ledger_budgets_${data.user.id}`);
          localStorage.removeItem(`ledger_goal_${data.user.id}`);

          setUser(data.user);
          soundEffects.celebration();
          setIsLoading(false);
          return { success: true };
        } else if (data.message) {
          setIsLoading(false);
          return { success: false, message: data.message };
        }
      }
    } catch {
      // server offline
    }

    // 3. Client Registration
    const newUserId = 'usr-' + Date.now();
    const newUser: User = {
      id: newUserId,
      name: cleanName,
      email: cleanEmail,
      role: 'Founder & Owner',
      company: company?.trim() || 'My Venture',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`,
    };

    localUsers[newUserId] = { ...newUser, passwordHash: hashPassword(cleanPassword) };
    saveLocalUsers(localUsers);

    // Completely fresh start at 0
    localStorage.removeItem(`ledger_sales_${newUserId}`);
    localStorage.removeItem(`ledger_expenses_${newUserId}`);
    localStorage.removeItem(`ledger_budgets_${newUserId}`);
    localStorage.removeItem(`ledger_goal_${newUserId}`);

    setUser(newUser);
    soundEffects.celebration();
    setIsLoading(false);
    return { success: true };
  };

  const logout = () => {
    soundEffects.pop();
    setUser(null);
    localStorage.removeItem('ledger_active_session');
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);

    const localUsers = getLocalUsers();
    if (localUsers[user.id]) {
      localUsers[user.id] = { ...localUsers[user.id], ...data };
      saveLocalUsers(localUsers);
    }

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
