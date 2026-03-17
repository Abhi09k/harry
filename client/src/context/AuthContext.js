import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  // Initialize axios interceptor for token
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => axios.interceptors.request.eject(interceptor);
  }, []);

  // Check for existing session
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (token && refreshToken) {
        try {
          // Verify token and get user
          const response = await axios.get(`${process.env.REACT_APP_API_URL}/auth/me`);
          setUser(response.data.user);
          setIsAuthenticated(true);
          setIsAdmin(response.data.user.role === 'admin');
        } catch (error) {
          // Token expired, try to refresh
          if (error.response?.status === 401) {
            await refreshAccessToken();
          } else {
            logout();
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const refreshAccessToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/auth/refresh-token`, {
        refreshToken
      });
      
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      // Get user data
      const userResponse = await axios.get(`${process.env.REACT_APP_API_URL}/auth/me`);
      setUser(userResponse.data.user);
      setIsAuthenticated(true);
      setIsAdmin(userResponse.data.user.role === 'admin');
      
      return true;
    } catch (error) {
      logout();
      return false;
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/auth/login`, {
        email,
        password
      });

      const { user, accessToken, refreshToken } = response.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      
      setUser(user);
      setIsAuthenticated(true);
      setIsAdmin(user.role === 'admin');
      
      toast.success('Login successful!');
      
      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
      
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response?.data?.code === 'ACCOUNT_LOCKED') {
        toast.error('Account is locked. Please try again later.');
      } else if (error.response?.data?.code === 'INVALID_CREDENTIALS') {
        toast.error('Invalid email or password');
      } else {
        toast.error(error.response?.data?.error || 'Login failed');
      }
      
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed'
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/auth/register`, userData);
      
      toast.success('Registration successful! Please check your email to verify your account.');
      navigate('/login', { state: { message: 'Please verify your email before logging in' } });
      
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.response?.data?.code === 'EMAIL_EXISTS') {
        toast.error('Email already exists');
      } else {
        toast.error(error.response?.data?.error || 'Registration failed');
      }
      
      return { 
        success: false, 
        error: error.response?.data?.error || 'Registration failed'
      };
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await axios.post(`${process.env.REACT_APP_API_URL}/auth/logout`, { refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
      setIsAuthenticated(false);
      setIsAdmin(false);
      toast.success('Logged out successfully');
      navigate('/');
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put(`${process.env.REACT_APP_API_URL}/auth/profile`, profileData);
      setUser(response.data.user);
      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error(error.response?.data?.error || 'Failed to update profile');
      return { success: false };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/auth/change-password`, {
        currentPassword,
        newPassword,
        refreshToken: localStorage.getItem('refreshToken')
      });
      
      toast.success('Password changed successfully');
      return { success: true };
    } catch (error) {
      console.error('Change password error:', error);
      toast.error(error.response?.data?.error || 'Failed to change password');
      return { success: false };
    }
  };

  const forgotPassword = async (email) => {
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/auth/forgot-password`, { email });
      toast.success('Password reset email sent');
      return { success: true };
    } catch (error) {
      console.error('Forgot password error:', error);
      toast.error(error.response?.data?.error || 'Failed to send reset email');
      return { success: false };
    }
  };

  const resetPassword = async (token, password) => {
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/auth/reset-password/${token}`, {
        password,
        confirmPassword: password
      });
      
      toast.success('Password reset successful');
      navigate('/login');
      return { success: true };
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error(error.response?.data?.error || 'Failed to reset password');
      return { success: false };
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};