'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Simplified user type since we're not using Amplify types for middleware auth
interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  refreshUserData: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Simplified function to get user data for UI purposes only
  // Middleware handles all access control
  const refreshUserData = async () => {
    try {
      const response = await fetch('/api/auth/session');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  };

  // Logout only clears cookies - middleware handles redirect
  const logout = async () => {
    try {
      // Clear user state immediately
      setUser(null);
      
      // Call logout API to clear server-side cookies
      await fetch('/api/auth/logout', {
        method: 'POST',
      });
      
      // Trigger page reload to let middleware handle redirect
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear user state and redirect even if API call fails
      setUser(null);
      window.location.href = '/login';
    }
  };

  // Load user data on mount (only for UI purposes)
  useEffect(() => {
    refreshUserData();
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    refreshUserData,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}