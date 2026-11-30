import api from './api';
import { mockLocations } from '../mock';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
let localLocations = [...mockLocations];

export async function getLocations() {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    return [...localLocations];
  }
  const { data } = await api.get('/api/locations');
  return data;
}

export async function getLocationById(id) {
  if (USE_MOCK) {
    return localLocations.find((l) => l.id === Number(id)) || null;
  }
  const { data } = await api.get(`/api/locations/${id}`);
  return data;
}

export async function createLocation(payload) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const nextId = localLocations.length ? Math.max(...localLocations.map((l) => l.id)) + 1 : 1;
    const created = { ...payload, id: nextId };
    localLocations.push(created);
    return created;
  }
  const { data } = await api.post('/api/locations', payload);
  return data;
}

export async function updateLocation(id, payload) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    localLocations = localLocations.map((l) => (l.id === Number(id) ? { ...l, ...payload, id: Number(id) } : l));
    return localLocations.find((l) => l.id === Number(id));
  }
  const { data } = await api.put(`/api/locations/${id}`, payload);
  return data;
}

export async function deleteLocation(id) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    localLocations = localLocations.filter((l) => l.id !== Number(id));
    return;
  }
  await api.delete(`/api/locations/${id}`);
}
