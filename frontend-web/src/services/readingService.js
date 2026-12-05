import api from './api';
import { mockStats, mockLocations, mockAlerts } from '../mock';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

/** Formule de Haversine : distance en mètres entre deux points GPS. */
function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Récupère les statistiques périodiques et les mesures d'un site.
 * @param {number|string} locationId
 * @param {'24h'|'7d'|'30d'} period
 */
export async function getReadingStats(locationId, period = '24h') {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    const siteStats = mockStats[Number(locationId)] || mockStats[1];
    const entry = siteStats[period] || siteStats['24h'];
    const readings = entry.readings || [];
    if (readings.length === 0) return entry;

    const temps = readings.map((r) => r.temperature);
    const hums = readings.map((r) => r.humidity);
    const avg = (arr) => +(arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(1);

    return {
      ...entry,
      tempAvg: avg(temps),
      tempMin: Math.min(...temps),
      tempMax: Math.max(...temps),
      humidityAvg: avg(hums),
      humidityMin: Math.min(...hums),
      humidityMax: Math.max(...hums),
      readings: [...readings],
    };
  }
  const { data } = await api.get('/api/readings/stats', {
    params: { locationId, period },
  });
  return data;
}

/**
 * Simule l'envoi d'une mesure capteur IoT (POST /api/readings/sensor-feed).
 * En mode mock : applique Haversine, enregistre la mesure et génère les alertes si dépassement.
 */
export async function sendSensorFeed({ temperature, humidity, latitude, longitude }) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 350));

    const matched = mockLocations.find(
      (loc) => haversineMeters(latitude, longitude, loc.latitude, loc.longitude) <= loc.radiusMeters
    );

    if (!matched) {
      const err = new Error('Aucun site ne correspond à ces coordonnées GPS (hors rayon).');
      err.status = 404;
      throw err;
    }

    const reading = {
      id: Date.now(),
      locationId: matched.id,
      temperature: Number(temperature),
      humidity: Number(humidity),
      sourceLat: Number(latitude),
      sourceLon: Number(longitude),
      recordedAt: new Date().toISOString(),
    };

    // Ajoute la mesure aux stats mock du site
    if (mockStats[matched.id]) {
      ['24h', '7d', '30d'].forEach((p) => {
        mockStats[matched.id][p].readings.push(reading);
      });
    }

    const generatedAlerts = [];
    if (reading.temperature < matched.minTemp || reading.temperature > matched.maxTemp) {
      const threshold = reading.temperature < matched.minTemp ? matched.minTemp : matched.maxTemp;
      const alert = {
        id: Date.now() + 1,
        locationId: matched.id,
        locationName: matched.name,
        sensorReadingId: reading.id,
        metric: 'Temperature',
        value: reading.temperature,
        threshold,
        createdAt: reading.recordedAt,
        isRead: false,
      };
      mockAlerts.unshift(alert);
      generatedAlerts.push(alert);
    }

    if (reading.humidity < matched.minHumidity || reading.humidity > matched.maxHumidity) {
      const threshold = reading.humidity < matched.minHumidity ? matched.minHumidity : matched.maxHumidity;
      const alert = {
        id: Date.now() + 2,
        locationId: matched.id,
        locationName: matched.name,
        sensorReadingId: reading.id,
        metric: 'Humidity',
        value: reading.humidity,
        threshold,
        createdAt: reading.recordedAt,
        isRead: false,
      };
      mockAlerts.unshift(alert);
      generatedAlerts.push(alert);
    }

    return { location: matched, reading, alerts: generatedAlerts };
  }

  const { data } = await api.post('/api/readings/sensor-feed', {
    temperature: Number(temperature),
    humidity: Number(humidity),
    latitude: Number(latitude),
    longitude: Number(longitude),
  }, {
    headers: { 'X-Sensor-Key': import.meta.env.VITE_SENSOR_KEY || '' },
  });
  return data;
}
