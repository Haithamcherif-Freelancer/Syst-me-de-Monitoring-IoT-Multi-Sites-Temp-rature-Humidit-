import { apiRequest } from './apiClient';

/**
 * Récupère la liste des sites (Location) avec dernière mesure et statut si fourni.
 * Contrat: GET /api/locations
 */
export const getLocations = async () => {
  return apiRequest({
    method: 'GET',
    url: '/api/locations',
  });
};

/**
 * Récupère un site par son ID.
 * Contrat: GET /api/locations/{id}
 */
export const getLocationById = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `/api/locations/${id}`,
  });
};

/**
 * Récupère les statistiques périodiques et l'historique des mesures d'un site.
 * Contrat: GET /api/readings/stats?locationId={id}&period={24h|7d|30d}
 */
export const getLocationStats = async (locationId, period = '24h') => {
  return apiRequest({
    method: 'GET',
    url: '/api/readings/stats',
    params: { locationId, period },
  });
};

/**
 * Détermine l'état OK / Alerte d'un site selon les seuils configurés et la dernière mesure.
 */
export const computeLocationStatus = (location, reading) => {
  const target = reading || location?.latestReading;
  if (!target) {
    return location?.status || 'Sans donnée';
  }

  const tempOut =
    target.temperature < location.minTemp || target.temperature > location.maxTemp;
  const humidityOut =
    target.humidity < location.minHumidity || target.humidity > location.maxHumidity;

  return tempOut || humidityOut ? 'Alerte' : 'OK';
};
