// ─── Mock : Readings / Stats ──────────────────────────────────────────────────
const now = new Date();

/** Génère n points espacés régulièrement en remontant dans le temps. */
function generateReadings(locationId, count = 24) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now);
    date.setHours(date.getHours() - (count - i));
    return {
      id: locationId * 1000 + i,
      locationId,
      temperature: +(18 + Math.random() * 12).toFixed(1),
      humidity:    +(45 + Math.random() * 30).toFixed(1),
      sourceLat:   48.8566 + (Math.random() - 0.5) * 0.001,
      sourceLon:   2.3522  + (Math.random() - 0.5) * 0.001,
      recordedAt:  date.toISOString(),
    };
  });
}

export const mockStats = {
  1: {
    '24h': { locationId: 1, period: '24h', tempAvg: 5.2, tempMin: 2.1, tempMax: 7.9, humidityAvg: 55.3, humidityMin: 42.0, humidityMax: 68.5, readings: generateReadings(1, 24) },
    '7d':  { locationId: 1, period: '7d',  tempAvg: 4.8, tempMin: 1.5, tempMax: 8.3, humidityAvg: 54.1, humidityMin: 40.0, humidityMax: 71.2, readings: generateReadings(1, 48) },
    '30d': { locationId: 1, period: '30d', tempAvg: 5.0, tempMin: 1.0, tempMax: 9.1, humidityAvg: 55.0, humidityMin: 38.5, humidityMax: 72.0, readings: generateReadings(1, 72) },
  },
  2: {
    '24h': { locationId: 2, period: '24h', tempAvg: 23.4, tempMin: 19.2, tempMax: 28.7, humidityAvg: 70.1, humidityMin: 62.0, humidityMax: 83.5, readings: generateReadings(2, 24) },
    '7d':  { locationId: 2, period: '7d',  tempAvg: 22.9, tempMin: 18.5, tempMax: 30.1, humidityAvg: 71.3, humidityMin: 60.0, humidityMax: 85.0, readings: generateReadings(2, 48) },
    '30d': { locationId: 2, period: '30d', tempAvg: 23.1, tempMin: 17.0, tempMax: 31.2, humidityAvg: 70.8, humidityMin: 59.0, humidityMax: 86.0, readings: generateReadings(2, 72) },
  },
  3: {
    '24h': { locationId: 3, period: '24h', tempAvg: 21.0, tempMin: 19.5, tempMax: 22.8, humidityAvg: 42.0, humidityMin: 31.0, humidityMax: 58.5, readings: generateReadings(3, 24) },
    '7d':  { locationId: 3, period: '7d',  tempAvg: 20.8, tempMin: 18.9, tempMax: 23.5, humidityAvg: 43.1, humidityMin: 30.0, humidityMax: 60.0, readings: generateReadings(3, 48) },
    '30d': { locationId: 3, period: '30d', tempAvg: 21.2, tempMin: 18.0, tempMax: 24.9, humidityAvg: 44.0, humidityMin: 29.0, humidityMax: 61.5, readings: generateReadings(3, 72) },
  },
};
