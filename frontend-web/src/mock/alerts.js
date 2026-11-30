// ─── Mock : Alerts ────────────────────────────────────────────────────────────
const now = new Date();

function daysAgo(d) {
  const date = new Date(now);
  date.setDate(date.getDate() - d);
  return date.toISOString();
}

export const mockAlerts = [
  { id: 1, locationId: 1, locationName: 'Entrepôt Nord',    sensorReadingId: 1001, metric: 'Temperature', value: 9.2,  threshold: 8.0,  createdAt: daysAgo(0), isRead: false },
  { id: 2, locationId: 2, locationName: 'Serre Principale', sensorReadingId: 2001, metric: 'Humidity',    value: 87.5, threshold: 85.0, createdAt: daysAgo(0), isRead: false },
  { id: 3, locationId: 3, locationName: 'Datacenter Ouest', sensorReadingId: 3001, metric: 'Temperature', value: 25.1, threshold: 24.0, createdAt: daysAgo(1), isRead: false },
  { id: 4, locationId: 1, locationName: 'Entrepôt Nord',    sensorReadingId: 1002, metric: 'Temperature', value: 1.1,  threshold: 2.0,  createdAt: daysAgo(2), isRead: true  },
  { id: 5, locationId: 2, locationName: 'Serre Principale', sensorReadingId: 2002, metric: 'Humidity',    value: 58.0, threshold: 60.0, createdAt: daysAgo(3), isRead: true  },
  { id: 6, locationId: 3, locationName: 'Datacenter Ouest', sensorReadingId: 3002, metric: 'Humidity',    value: 62.3, threshold: 60.0, createdAt: daysAgo(5), isRead: true  },
];
