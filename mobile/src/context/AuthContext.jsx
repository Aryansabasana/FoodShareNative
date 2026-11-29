import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import {
  getCurrentUser,
  loginUser,
  registerUser,
  wakeUpServer,
} from '../services/api';

const AuthContext = createContext();
const TOKEN_KEY = 'foodshare_token';

async function saveToken(token) {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }
}

async function getStoredToken() {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(TOKEN_KEY);
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function deleteToken() {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedInUser = async () => {
      try {
        const savedToken = await getStoredToken();
        if (savedToken) {
          const data = await getCurrentUser(savedToken);
          setToken(savedToken);
          setUser(data.user);
        } else {
          wakeUpServer();
        }
      } catch (error) {
        if (error.status === 401) {
          await deleteToken();
        }
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkLoggedInUser();
  }, []);

  const login = async (email, password) => {
    const data = await loginUser(email.trim().toLowerCase(), password);
    await saveToken(data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const register = async (userData) => {
    const data = await registerUser(userData);
    await saveToken(data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const logout = async () => {
    await deleteToken();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
