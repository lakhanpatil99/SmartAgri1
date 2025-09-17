'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface Farmer {
  _id: string;
  name: string;
  phone: string;
  language: string;
  createdAt: string;
}

interface AuthContextType {
  farmer: Farmer | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (name: string, phone: string, password: string, language?: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateLanguage: (language: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [farmer, setFarmer] = useState<Farmer | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing token on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('farmer_token');
    const storedFarmer = localStorage.getItem('farmer_data');
    
    if (storedToken && storedFarmer) {
      try {
        setToken(storedToken);
        setFarmer(JSON.parse(storedFarmer));
        
        // Set default axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } catch (error) {
        console.error('Error parsing stored farmer data:', error);
        localStorage.removeItem('farmer_token');
        localStorage.removeItem('farmer_data');
      }
    }
    
    setIsLoading(false);
  }, []);

  const login = async (phone: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await axios.post('/api/farmer/login', { phone, password });
      
      if (response.data.success) {
        const { data: farmerData, token: newToken } = response.data;
        
        // Store in state
        setFarmer(farmerData);
        setToken(newToken);
        
        // Store in localStorage
        localStorage.setItem('farmer_token', newToken);
        localStorage.setItem('farmer_data', JSON.stringify(farmerData));
        
        // Set default axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        
        return { success: true, message: 'Login successful' };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed. Please try again.';
      return { success: false, message };
    }
  };

  const signup = async (name: string, phone: string, password: string, language: string = 'en'): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await axios.post('/api/farmer/signup', { name, phone, password, language });
      
      if (response.data.success) {
        const { data: farmerData, token: newToken } = response.data;
        
        // Store in state
        setFarmer(farmerData);
        setToken(newToken);
        
        // Store in localStorage
        localStorage.setItem('farmer_token', newToken);
        localStorage.setItem('farmer_data', JSON.stringify(farmerData));
        
        // Set default axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        
        return { success: true, message: 'Account created successfully' };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Signup failed. Please try again.';
      return { success: false, message };
    }
  };

  const logout = () => {
    // Clear state
    setFarmer(null);
    setToken(null);
    
    // Clear localStorage
    localStorage.removeItem('farmer_token');
    localStorage.removeItem('farmer_data');
    
    // Clear axios header
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateLanguage = (language: string) => {
    if (farmer) {
      const updatedFarmer = { ...farmer, language };
      setFarmer(updatedFarmer);
      localStorage.setItem('farmer_data', JSON.stringify(updatedFarmer));
    }
  };

  const value: AuthContextType = {
    farmer,
    token,
    isAuthenticated: !!farmer && !!token,
    isLoading,
    login,
    signup,
    logout,
    updateLanguage
  };

  return (
    <AuthContext.Provider value={value}>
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
