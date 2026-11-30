/**
 * Jeu de données mockées strictement conforme au contrat camelCase de CONTEXT.md.
 * Utilisé lorsque EXPO_PUBLIC_USE_MOCK_DATA=true ou via setUseMockData(true).
 */

export const MOCK_LOCATIONS = [
  {
    id: 1,
    name: 'Entrepôt Nord',
    description: 'Zone de stockage réfrigérée - Bâtiment A',
    latitude: 48.8566,
    longitude: 2.3522,
    radiusMeters: 250,
    minTemp: 15,
    maxTemp: 25,
    minHumidity: 30,
    maxHumidity: 60,
    latestReading: {
      id: 101,
      locationId: 1,
      temperature: 21.4,
      humidity: 45.2,
      sourceLat: 48.8566,
      sourceLon: 2.3522,
      recordedAt: '2026-11-30T14:00:00Z',
    },
    status: 'OK',
  },
  {
    id: 2,
    name: 'Salle Serveurs Lyon',
    description: 'Baie principale - Niveau -1',
    latitude: 45.764,
    longitude: 4.8357,
    radiusMeters: 150,
    minTemp: 18,
    maxTemp: 24,
    minHumidity: 35,
    maxHumidity: 55,
    latestReading: {
      id: 102,
      locationId: 2,
      temperature: 27.8,
      humidity: 48.0,
      sourceLat: 45.764,
      sourceLon: 4.8357,
      recordedAt: '2026-11-30T14:05:00Z',
    },
    status: 'Alerte',
  },
];

export const MOCK_ALERTS = [
  {
    id: 1,
    locationId: 2,
    locationName: 'Salle Serveurs Lyon',
    sensorReadingId: 102,
    metric: 'Temperature',
    value: 27.8,
    threshold: 24.0,
    createdAt: '2026-11-30T14:05:00Z',
    isRead: false,
  },
];

export const MOCK_USER_SESSION = {
  token: 'mock-jwt-token-iot-monitoring',
  email: 'user@iot-monitoring.local',
  role: 'User',
  userId: 'mock-user-1',
};
