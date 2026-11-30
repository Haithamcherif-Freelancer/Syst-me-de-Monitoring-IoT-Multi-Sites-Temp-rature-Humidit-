import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { createNavigationContainerRef } from '@react-navigation/native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { AlertsProvider } from './src/context/AlertsContext';
import AppNavigator from './src/navigation/AppNavigator';

const DEFAULT_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export const navigationRef = createNavigationContainerRef();

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics || DEFAULT_METRICS}>
      <AuthProvider>
        <AlertsProvider navigationRef={navigationRef}>
          <AppNavigator navigationRef={navigationRef} />
          <StatusBar style="auto" />
        </AlertsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
