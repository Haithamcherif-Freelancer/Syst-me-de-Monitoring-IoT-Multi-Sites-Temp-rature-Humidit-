import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { AuthProvider } from '../src/context/AuthContext';
import { AlertsProvider } from '../src/context/AlertsContext';
import AppNavigator from '../src/navigation/AppNavigator';
import * as alertsService from '../src/services/alertsService';
import * as locationsService from '../src/services/locationsService';
import * as fcmService from '../src/services/fcmService';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('expo-notifications', () => ({
  AndroidImportance: { MAX: 5 },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getDevicePushTokenAsync: jest.fn(),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

const SAMPLE_ALERTS = [
  {
    id: 1,
    locationId: 1,
    locationName: 'Entrepôt Nord',
    sensorReadingId: 90,
    metric: 'Humidity',
    value: 68.5,
    threshold: 60.0,
    createdAt: '2026-11-30T10:00:00Z',
    isRead: true,
  },
  {
    id: 2,
    locationId: 2,
    locationName: 'Salle Serveurs Lyon',
    sensorReadingId: 102,
    metric: 'Temperature',
    value: 27.8,
    threshold: 24.0,
    createdAt: '2026-11-30T14:05:00Z',
    isRead: false,
  },
  {
    id: 3,
    locationId: 2,
    locationName: 'Salle Serveurs Lyon',
    sensorReadingId: 103,
    metric: 'Temperature',
    value: 28.4,
    threshold: 24.0,
    createdAt: '2026-11-30T14:15:00Z',
    isRead: false,
  },
];

describe('AlertsScreen, unread badge & FCM push handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    SecureStore.getItemAsync.mockResolvedValue(
      JSON.stringify({ token: 'jwt-abc', email: 'u@test.com', role: 'User', userId: '1' })
    );
    jest.spyOn(locationsService, 'getLocations').mockResolvedValue([]);
  });

  test('renders unread badge count, sorts alerts descending, and decrements badge when marked as read', async () => {
    const getAlertsSpy = jest
      .spyOn(alertsService, 'getAlerts')
      .mockResolvedValue(SAMPLE_ALERTS);
    const markReadSpy = jest
      .spyOn(alertsService, 'markAlertAsRead')
      .mockResolvedValue({ success: true });

    await render(
      <AuthProvider>
        <AlertsProvider>
          <AppNavigator />
        </AlertsProvider>
      </AuthProvider>
    );

    // Le badge non lu doit afficher 2 (alertes 2 et 3 non lues)
    await waitFor(() => {
      expect(screen.getByText('2')).toBeTruthy();
    });

    // Naviguer vers l'onglet Alertes
    await fireEvent.press(screen.getByText('Alertes'));

    await waitFor(() => {
      expect(screen.getByTestId('alert-card-3')).toBeTruthy();
      expect(screen.getByTestId('alert-card-2')).toBeTruthy();
      expect(screen.getByTestId('alert-card-1')).toBeTruthy();
    });

    // Vérifier l'ordre décroissant (id 3 à 14:15 avant id 1 à 10:00)
    const cards = screen.getAllByTestId(/^alert-card-/);
    expect(cards.map((c) => c.props.testID)).toEqual([
      'alert-card-3',
      'alert-card-2',
      'alert-card-1',
    ]);

    // Cliquer sur "Marquer comme lue" pour l'alerte 3
    await fireEvent.press(screen.getByTestId('mark-read-btn-3'));

    await waitFor(() => {
      expect(markReadSpy).toHaveBeenCalledWith(3);
      expect(screen.getByTestId('alert-status-3').props.children).toBe('Lue');
      expect(screen.getByText('1')).toBeTruthy();
    });

    getAlertsSpy.mockRestore();
    markReadSpy.mockRestore();
  });

  test('handles foreground push notification and tap response navigation', async () => {
    let handlers = {};
    const subSpy = jest
      .spyOn(fcmService, 'subscribeFcmListeners')
      .mockImplementation((cbs) => {
        handlers = cbs;
        return jest.fn();
      });

    const getAlertsSpy = jest
      .spyOn(alertsService, 'getAlerts')
      .mockResolvedValue(SAMPLE_ALERTS);

    const navRef = { current: { isReady: () => true, navigate: jest.fn() } };

    await render(
      <AuthProvider>
        <AlertsProvider navigationRef={navRef}>
          <AppNavigator />
        </AlertsProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(subSpy).toHaveBeenCalledTimes(1);
    });

    await fireEvent.press(screen.getByText('Alertes'));

    // Simuler réception Push en foreground
    await act(async () => {
      await handlers.onForegroundNotification({
        request: {
          content: {
            title: 'Alerte Température Critique',
            body: 'Salle Serveurs Lyon : 29.1 °C',
            data: { locationId: 2 },
          },
        },
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('push-alert-banner')).toBeTruthy();
      expect(screen.getByText('Alerte Température Critique')).toBeTruthy();
    });

    // Simuler tap sur la notification en arrière-plan
    await act(async () => {
      await handlers.onNotificationResponse({
        notification: {
          request: {
            content: {
              title: 'Alerte Température Critique',
              body: 'Salle Serveurs Lyon : 29.1 °C',
              data: { locationId: 2 },
            },
          },
        },
      });
    });

    expect(navRef.current.navigate).toHaveBeenCalledWith('MainTabs', {
      screen: 'Alerts',
    });

    subSpy.mockRestore();
    getAlertsSpy.mockRestore();
  });
});
