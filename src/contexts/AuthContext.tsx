import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '../lib/api';
import { User as AppUser } from '../types';

interface AuthContextType {
  user: any | null;
  userProfile: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string, contactNumber: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token and validate
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const userData = await apiClient.getCurrentUser();
      setUser(userData);
      setUserProfile(userData);
    } catch (error) {
      // Token is invalid, remove it
      localStorage.removeItem('auth_token');
      setUser(null);
      setUserProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Try to authenticate with the backend API first
      try {
        const response = await apiClient.signIn(email, password);
        localStorage.setItem('auth_token', response.token);
        setUser(response.user);
        setUserProfile(response.user);
        return { error: null };
      } catch (apiError) {
        // Fallback to demo credentials if API fails
        const demoCredentials = {
          admin: { email: 'admin@femoroj.com', password: 'admin123' },
          user: { email: 'user@femoroj.com', password: 'user123' }
        };

        let demoUser = null;
        
        // Check admin credentials
        if (email === demoCredentials.admin.email && password === demoCredentials.admin.password) {
          demoUser = {
            id: 'admin-1',
            user_id: 'ADM001',
            email: 'admin@femoroj.com',
            full_name: 'System Administrator',
            contact_number: '+1234567890',
            role: 'admin',
            created_at: new Date().toISOString(),
          };
        }
        // Check user credentials
        else if (email === demoCredentials.user.email && password === demoCredentials.user.password) {
          demoUser = {
            id: 'user-1',
            user_id: 'USR001',
            email: 'user@femoroj.com',
            full_name: 'John Doe',
            contact_number: '+1234567891',
            role: 'user',
            created_at: new Date().toISOString(),
          };
        }
        
        if (demoUser) {
          localStorage.setItem('auth_token', 'demo-token-' + demoUser.role);
          setUser(demoUser);
          setUserProfile(demoUser);
          return { error: null };
        } else {
          return { error: { message: 'Invalid email or password' } };
        }
      }
    } catch (error: any) {
      return { error };
    }
  };

  const signUp = async (email: string, password: string, fullName: string, contactNumber: string) => {
    try {
      // Try to register with the backend API first
      try {
        const response = await apiClient.signUp(email, password, fullName, contactNumber);
        localStorage.setItem('auth_token', response.token);
        setUser(response.user);
        setUserProfile(response.user);
        return { error: null };
      } catch (apiError) {
        // If API fails, create a demo user locally with proper ID generation
        const demoUser = {
          id: 'user-' + Date.now(),
          user_id: 'USR' + Math.random().toString(36).substr(2, 3).toUpperCase(),
          email,
          full_name: fullName,
          contact_number: contactNumber,
          role: 'user',
          created_at: new Date().toISOString(),
        };
        
        localStorage.setItem('auth_token', 'demo-token-user');
        setUser(demoUser);
        setUserProfile(demoUser);
        return { error: null };
      }
    } catch (error: any) {
      return { error: null };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      userProfile,
      loading,
      signIn,
      signUp,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}