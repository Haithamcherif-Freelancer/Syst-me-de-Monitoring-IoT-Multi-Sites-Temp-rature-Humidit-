import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { apiRequest } from './apiClient';

export const ANDROID_ALERT_CHANNEL_ID = 'iot-alerts';

/**
 * Configure l'affichage des notifications lorsque l'application est au premier plan.
 */
export const configureForegroundPresentation = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
};

/**
 * Crée le canal de notification Android haute priorité pour les alertes IoT.
 */
export const ensureAndroidNotificationChannel = async () => {
  if (Platform.OS !== 'android') {
    return null;
  }

  return Notifications.setNotificationChannelAsync(ANDROID_ALERT_CHANNEL_ID, {
    name: 'Alertes IoT Température & Humidité',
    importance: Notifications.AndroidImportance?.MAX ?? 5,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#EF4444',
    sound: 'default',
  });
};

/**
 * Demande la permission système pour afficher les notifications push.
 */
export const requestNotificationPermissions = async () => {
  const existing = await Notifications.getPermissionsAsync();
  let finalStatus = existing.status;

  if (finalStatus !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested.status;
  }

  return {
    granted: finalStatus === 'granted',
    status: finalStatus,
  };
};

/**
 * Récupère le vrai Device Token FCM natif Android (compatible Firebase Admin SDK),
 * et non un Expo Push Token.
 */
export const getNativeFcmToken = async () => {
  const permission = await requestNotificationPermissions();
  if (!permission.granted) {
    return {
      token: null,
      type: null,
      granted: false,
      error: 'Notification permission denied',
    };
  }

  await ensureAndroidNotificationChannel();

  const deviceToken = await Notifications.getDevicePushTokenAsync();
  const tokenValue =
    typeof deviceToken?.data === 'string' ? deviceToken.data.trim() : '';

  if (!tokenValue) {
    return {
      token: null,
      type: deviceToken?.type || null,
      granted: true,
      error: 'Empty native FCM device token',
    };
  }

  if (tokenValue.startsWith('ExponentPushToken[')) {
    return {
      token: null,
      type: deviceToken?.type || null,
      granted: true,
      error: 'Received Expo Push Token instead of native FCM Device Token',
    };
  }

  return {
    token: tokenValue,
    type: deviceToken?.type || 'fcm',
    granted: true,
    error: null,
  };
};

/**
 * Enregistre le token FCM natif auprès du backend ASP.NET Core.
 * Contrat: POST /api/devices/register-fcm-token -> { fcmDeviceToken }
 */
export const registerFcmTokenWithBackend = async (fcmDeviceToken) => {
  if (!fcmDeviceToken) {
    throw new Error('fcmDeviceToken is required');
  }

  return apiRequest({
    method: 'POST',
    url: '/api/devices/register-fcm-token',
    data: { fcmDeviceToken },
  });
};

/**
 * Récupère le token FCM natif et l'enregistre sur le backend si disponible.
 */
export const initFcmAndRegister = async () => {
  const result = await getNativeFcmToken();
  if (!result.token) {
    return { ...result, registered: false };
  }

  await registerFcmTokenWithBackend(result.token);
  return { ...result, registered: true };
};

/**
 * Abonne les listeners foreground et background/interaction aux notifications FCM.
 * Retourne une fonction de nettoyage.
 */
export const subscribeFcmListeners = ({
  onForegroundNotification,
  onNotificationResponse,
} = {}) => {
  configureForegroundPresentation();

  const receivedSubscription = Notifications.addNotificationReceivedListener(
    (notification) => {
      if (typeof onForegroundNotification === 'function') {
        onForegroundNotification(notification);
      }
    }
  );

  const responseSubscription =
    Notifications.addNotificationResponseReceivedListener((response) => {
      if (typeof onNotificationResponse === 'function') {
        onNotificationResponse(response);
      }
    });

  return () => {
    receivedSubscription?.remove?.();
    responseSubscription?.remove?.();
  };
};
