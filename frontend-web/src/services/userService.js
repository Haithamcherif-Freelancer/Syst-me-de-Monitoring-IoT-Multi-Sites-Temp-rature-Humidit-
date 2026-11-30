import api from './api';
import { mockUsers } from '../mock';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
let localUsers = [...mockUsers];

export async function getUsers() {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    return [...localUsers];
  }
  const { data } = await api.get('/api/users');
  return data;
}

export async function createUser(payload) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const created = {
      id: 'user-' + Date.now(),
      email: payload.email,
      userName: payload.userName,
      role: payload.role || 'User',
      fcmDeviceToken: null,
    };
    localUsers.push(created);
    return created;
  }
  const { data } = await api.post('/api/users', payload);
  return data;
}

export async function updateUserRole(id, role) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 200));
    localUsers = localUsers.map((u) => (u.id === id ? { ...u, role } : u));
    return localUsers.find((u) => u.id === id);
  }
  const { data } = await api.put(`/api/users/${id}/role`, { role });
  return data;
}

export async function deleteUser(id) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    localUsers = localUsers.filter((u) => u.id !== id);
    return;
  }
  await api.delete(`/api/users/${id}`);
}
