import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getMeRequest,
  loginRequest,
  registerRequest,
} from '../services/authService';
import { getToken, removeToken, saveToken } from '../utils/tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = await getToken();
        if (!storedToken) {
          return;
        }

        const response = await getMeRequest(storedToken);
        setToken(storedToken);
        setUser(response.user);
      } catch (error) {
        // Clear stale or invalid tokens if session verification fails
        await removeToken();
        setToken(null);
        setUser(null);
      } finally {
        setIsRestoringSession(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    const response = await loginRequest({
      email: String(email).trim().toLowerCase(),
      password,
    });

    await saveToken(response.token);
    setToken(response.token);
    setUser(response.user);
    return response.user;
  };

  const register = async (formData) => {
    const response = await registerRequest(formData);

    await saveToken(response.token);
    setToken(response.token);
    setUser(response.user);
    return response.user;
  };

  const logout = async () => {
    await removeToken();
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (!token) {
      return null;
    }
    const response = await getMeRequest(token);
    setUser(response.user);
    return response.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isRestoringSession,
        login,
        register,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
