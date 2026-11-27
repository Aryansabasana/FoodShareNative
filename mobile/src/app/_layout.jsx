import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/AuthContext';
import { setupNotificationHandler } from '../services/notifications';

// Global app wrapper providing safe-area insets and authentication state.
export default function AppLayout({ children }) {
  useEffect(() => {
    setupNotificationHandler();
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        {children}
      </AuthProvider>
    </SafeAreaProvider>
  );
}
