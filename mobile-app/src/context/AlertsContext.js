import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getAlerts, markAlertAsRead } from '../services/alertsService';
import { subscribeFcmListeners } from '../services/fcmService';
import { useAuth } from './AuthContext';

const AlertsContext = createContext(null);

const sortAlertsDesc = (list) =>
  [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

export const AlertsProvider = ({ children, navigationRef }) => {
  const { isAuthenticated } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastPushNotification, setLastPushNotification] = useState(null);

  const refreshAlerts = useCallback(async () => {
    if (!isAuthenticated) {
      setAlerts([]);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await getAlerts();
      setAlerts(Array.isArray(data) ? sortAlertsDesc(data) : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Impossible de charger les alertes.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const markAsRead = useCallback(async (alertId) => {
    await markAlertAsRead(alertId);
    setAlerts((prev) =>
      prev.map((item) => (item.id === alertId ? { ...item, isRead: true } : item))
    );
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setAlerts([]);
      setLastPushNotification(null);
      return undefined;
    }

    refreshAlerts();

    const unsubscribe = subscribeFcmListeners({
      onForegroundNotification: (notification) => {
        const content = notification?.request?.content || {};
        setLastPushNotification({
          title: content.title || 'Nouvelle alerte IoT',
          body: content.body || '',
          data: content.data || {},
          receivedAt: new Date().toISOString(),
        });
        refreshAlerts();
      },
      onNotificationResponse: (response) => {
        const content = response?.notification?.request?.content || {};
        setLastPushNotification({
          title: content.title || 'Alerte IoT',
          body: content.body || '',
          data: content.data || {},
          receivedAt: new Date().toISOString(),
        });
        refreshAlerts();

        if (navigationRef?.current?.isReady?.()) {
          navigationRef.current.navigate('MainTabs', { screen: 'Alerts' });
        } else if (navigationRef?.current?.navigate) {
          navigationRef.current.navigate('MainTabs', { screen: 'Alerts' });
        }
      },
    });

    return unsubscribe;
  }, [isAuthenticated, navigationRef, refreshAlerts]);

  const unreadCount = useMemo(
    () => alerts.filter((item) => !item.isRead).length,
    [alerts]
  );

  return (
    <AlertsContext.Provider
      value={{
        alerts,
        unreadCount,
        loading,
        error,
        lastPushNotification,
        refreshAlerts,
        markAsRead,
        clearLastPush: () => setLastPushNotification(null),
      }}
    >
      {children}
    </AlertsContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertsContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertsProvider');
  }
  return context;
};
