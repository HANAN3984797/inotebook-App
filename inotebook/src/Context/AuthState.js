import React, { useState, useEffect, useCallback } from 'react';
import AuthContext from './AuthContext';

const AuthState = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Base URL for API calls
  const host = "http://localhost:5000";

  // Function to get current user details
  const getUser = useCallback(async () => {
    try {
      const response = await fetch(`${host}/api/auth/getuser`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('token')
        }
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data);
      } else {
        // Token invalid, logout
        logout();
      }
    } catch (error) {
      console.error('Get user error:', error);
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  // Check if user is logged in on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token with backend
      getUser();
    } else {
      setLoading(false);
    }
  }, [getUser]);

  // Function to login user
  const login = async (email, password) => {
    try {
      const response = await fetch(`${host}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.authToken);
        setUser(data.user);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error' };
    }
  };

  // Function to signup user
  const signup = async (name, email, password) => {
    try {
      const response = await fetch(`${host}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.authToken);
        setUser(data.user);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Signup failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: 'Network error' };
    }
  };



  // Function to logout user
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const contextValue = {
    user,
    loading,
    login,
    signup,
    logout,
    getUser
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthState;
