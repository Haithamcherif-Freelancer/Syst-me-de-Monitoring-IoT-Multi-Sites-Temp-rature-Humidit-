import api from './api';
import { mockAlerts } from '../mock';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
let localAlerts = [...mockAlerts];

export async function getAlerts(filters = {}) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    return localAlerts.filter((a) => {
      if (filters.locationId && a.locationId !== Number(filters.locationId)) return false;
      if (filters.isRead !== undefined && filters.isRead !== '' && a.isRead !== (filters.isRead === 'true' || filters.isRead === true)) {
        return false;
      }
      return true;
    });
  }
  const { data } = await api.get('/api/alerts', { params: filters });
  return data;
}

export async function markAlertAsRead(id) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 200));
    localAlerts = localAlerts.map((a) => (a.id === Number(id) ? { ...a, isRead: true } : a));
    return localAlerts.find((a) => a.id === Number(id));
  }
  const { data } = await api.put(`/api/alerts/${id}/mark-as-read`);
  return data;
}
