import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Storage } from '@ionic/storage';
import { api } from '../services/api';

interface User {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'manager' | 'admin';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // Initialize storage and check for existing auth
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storage = new Storage();
        await storage.create();
        
        const storedToken = await storage.get('auth_token');
        const storedUser = await storage.get('user_data');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser);
          
          // Verify token is still valid
          try {
            const response = await api.get('/auth/verify', {
              headers: { Authorization: `Bearer ${storedToken}` }
            });
            
            if (response.data.valid) {
              setUser(response.data.user);
            } else {
              // Token is invalid, clear storage
              await storage.remove('auth_token');
              await storage.remove('user_data');
              setToken(null);
              setUser(null);
            }
          } catch (error) {
            // Token verification failed, clear storage
            await storage.remove('auth_token');
            await storage.remove('user_data');
            setToken(null);
            setUser(null);
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (newToken: string, newUser: User) => {
    try {
      const storage = new Storage();
      await storage.create();
      
      await storage.set('auth_token', newToken);
      await storage.set('user_data', newUser);
      
      setToken(newToken);
      setUser(newUser);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      const storage = new Storage();
      await storage.create();
      
      await storage.remove('auth_token');
      await storage.remove('user_data');
      
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const refreshUser = async () => {
    if (!token) return;

    try {
      const response = await api.get('/users/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const updatedUser = response.data.user;
      setUser(updatedUser);
      
      // Update stored user data
      const storage = new Storage();
      await storage.create();
      await storage.set('user_data', updatedUser);
    } catch (error) {
      console.error('Refresh user error:', error);
      // If refresh fails, user might be logged out
      await logout();
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
