import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { AuthProvider } from '../src/context/AuthContext';
import { AlertsProvider } from '../src/context/AlertsContext';
import AppNavigator from '../src/navigation/AppNavigator';
import * as authService from '../src/services/authService';
import * as fcmService from '../src/services/fcmService';
import * as locationsService from '../src/services/locationsService';
import * as alertsService from '../src/services/alertsService';
import { getAuthToken, setAuthToken } from '../src/services/apiClient';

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

describe('LoginScreen & AuthContext flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setAuthToken(null);
    SecureStore.getItemAsync.mockResolvedValue(null);
    SecureStore.setItemAsync.mockResolvedValue(undefined);
    jest.spyOn(alertsService, 'getAlerts').mockResolvedValue([]);
  });

  test('validates empty email and password without calling login API', async () => {
    const loginSpy = jest.spyOn(authService, 'loginRequest');

    await render(
      <AuthProvider>
        <AlertsProvider>
          <AppNavigator />
        </AlertsProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('login-submit-button')).toBeTruthy();
    });

    await fireEvent.press(screen.getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('login-error-text').props.children).toMatch(
        /Veuillez saisir votre email et votre mot de passe/i
      );
    });
    expect(loginSpy).not.toHaveBeenCalled();
    loginSpy.mockRestore();
  });

  test('logs in, stores JWT in SecureStore, registers FCM token, and navigates to Dashboard', async () => {
    const loginSpy = jest.spyOn(authService, 'loginRequest').mockResolvedValue({
      token: 'jwt-valid-token',
      email: 'ahmed@iot.com',
      role: 'User',
      userId: 'user-42',
    });
    const fcmSpy = jest
      .spyOn(fcmService, 'initFcmAndRegister')
      .mockResolvedValue({ token: 'fcm-token-abc', registered: true });
    const locationsSpy = jest
      .spyOn(locationsService, 'getLocations')
      .mockResolvedValue([]);

    await render(
      <AuthProvider>
        <AlertsProvider>
          <AppNavigator />
        </AlertsProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('login-email-input')).toBeTruthy();
    });

    await fireEvent.changeText(screen.getByTestId('login-email-input'), 'ahmed@iot.com');
    await fireEvent.changeText(screen.getByTestId('login-password-input'), 'Secret123!');
    await fireEvent.press(screen.getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Période des stats :')).toBeTruthy();
    });

    expect(loginSpy).toHaveBeenCalledWith('ahmed@iot.com', 'Secret123!');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'iot_auth_session',
      expect.stringContaining('jwt-valid-token')
    );
    expect(getAuthToken()).toBe('jwt-valid-token');
    expect(fcmSpy).toHaveBeenCalledTimes(1);

    loginSpy.mockRestore();
    fcmSpy.mockRestore();
    locationsSpy.mockRestore();
  });

  test('displays clear error message on 401 invalid credentials', async () => {
    const loginSpy = jest
      .spyOn(authService, 'loginRequest')
      .mockRejectedValue({ response: { status: 401 } });

    await render(
      <AuthProvider>
        <AlertsProvider>
          <AppNavigator />
        </AlertsProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('login-email-input')).toBeTruthy();
    });

    await fireEvent.changeText(screen.getByTestId('login-email-input'), 'wrong@iot.com');
    await fireEvent.changeText(screen.getByTestId('login-password-input'), 'badpass');
    await fireEvent.press(screen.getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('login-error-text')).toBeTruthy();
    });

    expect(screen.getByTestId('login-error-text').props.children).toMatch(
      /Identifiants invalides/i
    );
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();

    loginSpy.mockRestore();
  });
});
