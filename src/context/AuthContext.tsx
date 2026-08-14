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
  password?: string;
  passwordHash?: string;
}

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
  const allUsers: Record<string, StoredUser> = {};
  
  // Aggregate from all local storage versions to ensure zero account loss
  const keys = ['ledger_auth_registry_v2', 'ledger_registered_users', 'ledger_users'];
  for (const k of keys) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        Object.entries(parsed).forEach(([id, u]) => {
          if (u && typeof u === 'object') {
            allUsers[id] = { ...(allUsers[id] || {}), ...(u as StoredUser) };
          }
        });
      }
    } catch {
      // ignore
    }
  }

  return allUsers;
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
      return { success: false, message: 'Please enter both email and password.' };
    }

    const localUsers = getLocalUsers();
    const existingLocal = Object.values(localUsers).find(
      u => u.email && u.email.trim().toLowerCase() === cleanEmail
    );

    // 1. Check local storage first (instant & reliable across Vercel serverless cold starts)
    if (existingLocal) {
      const isMatch = 
        (existingLocal.password && existingLocal.password === cleanPassword) ||
        (existingLocal.passwordHash && existingLocal.passwordHash === hashPassword(cleanPassword)) ||
        (!existingLocal.password && !existingLocal.passwordHash); // fallback if registered in earlier draft

      if (isMatch) {
        // Ensure user has password and hash up to date
        existingLocal.password = cleanPassword;
        existingLocal.passwordHash = hashPassword(cleanPassword);
        localUsers[existingLocal.id] = existingLocal;
        saveLocalUsers(localUsers);

        const { password: _, passwordHash: __, ...safeUser } = existingLocal;
        setUser(safeUser);
        soundEffects.saleRecord();
        setIsLoading(false);
        return { success: true };
      } else {
        setIsLoading(false);
        return { success: false, message: 'Incorrect password. Please verify your credentials and try again.' };
      }
    }

    // 2. If not found locally, attempt server API
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          // Cache user locally for subsequent instant logins
          localUsers[data.user.id] = {
            ...data.user,
            password: cleanPassword,
            passwordHash: hashPassword(cleanPassword)
          };
          saveLocalUsers(localUsers);

          setUser(data.user);
          soundEffects.saleRecord();
          setIsLoading(false);
          return { success: true };
        }
      } else if (res.status === 401) {
        const data = await res.json().catch(() => ({}));
        setIsLoading(false);
        return { 
          success: false, 
          message: data.message || 'Incorrect email or password. Please verify or create an account.' 
        };
      }
    } catch {
      // Server unreachable
    }

    setIsLoading(false);
    return {
      success: false,
      message: 'No account found with this email. Please click "Create Account" above to register.'
    };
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
      return { success: false, message: 'Password must be at least 4 characters long.' };
    }

    const localUsers = getLocalUsers();
    const alreadyExists = Object.values(localUsers).find(
      u => u.email && u.email.trim().toLowerCase() === cleanEmail
    );

    if (alreadyExists) {
      setIsLoading(false);
      return { 
        success: false, 
        message: 'An account with this email already exists. Please switch to "Sign In".' 
      };
    }

    const newUserId = 'usr-' + Date.now();
    const newUser: User = {
      id: newUserId,
      name: cleanName,
      email: cleanEmail,
      role: 'Founder & Owner',
      company: company?.trim() || 'My Venture',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`,
    };

    // Save in local users registry with credentials
    localUsers[newUserId] = {
      ...newUser,
      password: cleanPassword,
      passwordHash: hashPassword(cleanPassword)
    };
    saveLocalUsers(localUsers);

    // Initialize fresh empty records for new user
    localStorage.removeItem(`ledger_sales_${newUserId}`);
    localStorage.removeItem(`ledger_expenses_${newUserId}`);
    localStorage.removeItem(`ledger_budgets_${newUserId}`);
    localStorage.removeItem(`ledger_goal_${newUserId}`);

    // Also register on server in background if reachable
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        company: company?.trim()
      })
    }).catch(() => {});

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
