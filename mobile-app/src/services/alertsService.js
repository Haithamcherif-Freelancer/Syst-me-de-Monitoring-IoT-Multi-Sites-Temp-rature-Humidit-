import { apiRequest } from './apiClient';

/**
 * Récupère la liste chronologique décroissante des alertes.
 * Contrat: GET /api/alerts (optionnel: ?locationId=&isRead=)
 */
export const getAlerts = async (filters = {}) => {
  const params = {};
  if (filters.locationId !== undefined && filters.locationId !== null) {
    params.locationId = filters.locationId;
  }
  if (filters.isRead !== undefined && filters.isRead !== null) {
    params.isRead = filters.isRead;
  }

  return apiRequest({
    method: 'GET',
    url: '/api/alerts',
    params: Object.keys(params).length ? params : undefined,
  });
};

/**
 * Marque une alerte comme lue.
 * Contrat: PUT /api/alerts/{id}/mark-as-read
 */
export const markAlertAsRead = async (alertId) => {
  return apiRequest({
    method: 'PUT',
    url: `/api/alerts/${alertId}/mark-as-read`,
  });
};
