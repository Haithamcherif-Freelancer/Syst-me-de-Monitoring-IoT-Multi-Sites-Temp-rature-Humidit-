import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import appJson from '../app.json';
import {
  ANDROID_ALERT_CHANNEL_ID,
  getNativeFcmToken,
  initFcmAndRegister,
  registerFcmTokenWithBackend,
  requestNotificationPermissions,
  subscribeFcmListeners,
} from '../src/services/fcmService';
import * as apiClientModule from '../src/services/apiClient';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { MAX: 5 },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn().mockResolvedValue(null),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getDevicePushTokenAsync: jest.fn(),
  addNotificationReceivedListener: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(),
}));

describe('fcmService & Android Firebase config', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'android';
  });

  test('app.json has valid Android package and required Expo plugins', () => {
    expect(appJson.expo.android.package).toBe('com.enetcom.iotmonitoring') // must match google-services.json;
    expect(appJson.expo.plugins).toContain('expo-dev-client');
    expect(appJson.expo.plugins).toContain('expo-notifications');
  });

  test('returns native FCM device token when permission is granted', async () => {
    Notifications.getPermissionsAsync.mockResolvedValue({ status: 'undetermined' });
    Notifications.requestPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Notifications.getDevicePushTokenAsync.mockResolvedValue({
      type: 'fcm',
      data: 'fcm-native-device-token-xyz',
    });

    const result = await getNativeFcmToken();

    expect(result).toEqual({
      token: 'fcm-native-device-token-xyz',
      type: 'fcm',
      granted: true,
      error: null,
    });
    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledWith(
      ANDROID_ALERT_CHANNEL_ID,
      expect.objectContaining({ importance: 5 })
    );
    expect(Notifications.getDevicePushTokenAsync).toHaveBeenCalledTimes(1);
  });

  test('does not request device token when notification permission is denied', async () => {
    Notifications.getPermissionsAsync.mockResolvedValue({ status: 'denied' });
    Notifications.requestPermissionsAsync.mockResolvedValue({ status: 'denied' });

    const perm = await requestNotificationPermissions();
    expect(perm).toEqual({ granted: false, status: 'denied' });

    const result = await getNativeFcmToken();
    expect(result.granted).toBe(false);
    expect(result.token).toBeNull();
    expect(Notifications.getDevicePushTokenAsync).not.toHaveBeenCalled();
  });

  test('registers native FCM token with backend endpoint', async () => {
    const apiSpy = jest
      .spyOn(apiClientModule, 'apiRequest')
      .mockResolvedValue({ ok: true });

    Notifications.getPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Notifications.getDevicePushTokenAsync.mockResolvedValue({
      type: 'fcm',
      data: 'fcm-native-token-999',
    });

    const initResult = await initFcmAndRegister();

    expect(initResult.registered).toBe(true);
    expect(apiSpy).toHaveBeenCalledWith({
      method: 'POST',
      url: '/api/devices/register-fcm-token',
      data: { fcmDeviceToken: 'fcm-native-token-999' },
    });

    await expect(registerFcmTokenWithBackend('')).rejects.toThrow(
      'fcmDeviceToken is required'
    );
    apiSpy.mockRestore();
  });

  test('triggers foreground and background response listeners and unsubscribes cleanly', () => {
    const removeReceived = jest.fn();
    const removeResponse = jest.fn();
    let receivedCb;
    let responseCb;

    Notifications.addNotificationReceivedListener.mockImplementation((cb) => {
      receivedCb = cb;
      return { remove: removeReceived };
    });
    Notifications.addNotificationResponseReceivedListener.mockImplementation((cb) => {
      responseCb = cb;
      return { remove: removeResponse };
    });

    const onForegroundNotification = jest.fn();
    const onNotificationResponse = jest.fn();

    const unsubscribe = subscribeFcmListeners({
      onForegroundNotification,
      onNotificationResponse,
    });

    expect(Notifications.setNotificationHandler).toHaveBeenCalledTimes(1);

    const mockNotif = { request: { content: { title: 'Alerte Température' } } };
    const mockResponse = { notification: mockNotif };

    receivedCb(mockNotif);
    responseCb(mockResponse);

    expect(onForegroundNotification).toHaveBeenCalledWith(mockNotif);
    expect(onNotificationResponse).toHaveBeenCalledWith(mockResponse);

    unsubscribe();
    expect(removeReceived).toHaveBeenCalledTimes(1);
    expect(removeResponse).toHaveBeenCalledTimes(1);
  });
});
