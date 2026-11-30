import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { setAuthToken } from '../services/apiClient';
import { loginRequest } from '../services/authService';
import { initFcmAndRegister } from '../services/fcmService';

const SESSION_STORAGE_KEY = 'iot_auth_session';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [fcmStatus, setFcmStatus] = useState(null);

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        const raw = await SecureStore.getItemAsync(SESSION_STORAGE_KEY);
        if (raw && mounted) {
          const parsed = JSON.parse(raw);
          if (parsed?.token) {
            setAuthToken(parsed.token);
            setUser(parsed);
          }
        }
      } catch {
        // Ignorer une session corrompue et repartir déconnecté
      } finally {
        if (mounted) {
          setIsRestoring(false);
        }
      }
    };

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email, password) => {
    const session = await loginRequest(email, password);
    setAuthToken(session.token);
    await SecureStore.setItemAsync(SESSION_STORAGE_KEY, JSON.stringify(session));
    setUser(session);

    try {
      const fcmResult = await initFcmAndRegister();
      setFcmStatus(fcmResult);
    } catch (fcmError) {
      // Ne bloque pas l'accès si l'enregistrement FCM échoue (ex: émulateur sans GMS)
      setFcmStatus({
        token: null,
        registered: false,
        error: fcmError?.message || 'FCM registration failed',
      });
    }

    return session;
  };

  const logout = async () => {
    setAuthToken(null);
    setUser(null);
    setFcmStatus(null);
    try {
      await SecureStore.deleteItemAsync(SESSION_STORAGE_KEY);
    } catch {
      // Ignorer erreur de suppression stockage
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user?.token),
        isRestoring,
        fcmStatus,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
