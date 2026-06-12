/**
 * @fileoverview AuthContext.tsx manages global user authentication state, token storage, and registration/login sessions.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';
import { disconnectSocket } from '../utils/socket';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'CLIENT' | 'FREELANCER';
  country: string;
  profile?: any;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (data: any) => Promise<any>;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Attempt to load user from local storage
    const storedUser = localStorage.getItem('afripay_user');
    const token = localStorage.getItem('afripay_token');
    
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { accessToken, refreshToken, user: loggedUser } = response.data;
      
      localStorage.setItem('afripay_token', accessToken);
      localStorage.setItem('afripay_refresh_token', refreshToken);
      localStorage.setItem('afripay_user', JSON.stringify(loggedUser));
      
      setUser(loggedUser);
      return loggedUser;
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: any) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/register', data);
      const { accessToken, refreshToken } = response.data;
      
      localStorage.setItem('afripay_token', accessToken);
      localStorage.setItem('afripay_refresh_token', refreshToken);
      
      // After registration, auto-login by fetching their newly created profile
      const profileResponse = await api.get('/users/profile');
      const registeredUser = profileResponse.data;
      
      localStorage.setItem('afripay_user', JSON.stringify(registeredUser));
      setUser(registeredUser);
      return registeredUser;
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('afripay_token');
    localStorage.removeItem('afripay_refresh_token');
    localStorage.removeItem('afripay_user');
    disconnectSocket();
    setUser(null);
  };

  const updateUser = (updatedUser: Partial<User>) => {
    if (user) {
      const newUser = { ...user, ...updatedUser };
      localStorage.setItem('afripay_user', JSON.stringify(newUser));
      setUser(newUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
