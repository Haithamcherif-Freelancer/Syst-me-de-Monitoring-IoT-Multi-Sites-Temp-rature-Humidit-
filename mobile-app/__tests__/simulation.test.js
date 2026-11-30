const {
  SCENARIOS,
  loadScenarioPayloads,
  runSimulation,
} = require('../simulation/simulate-sensors');

describe('IoT sensor simulation payloads & script', () => {
  test('all 4 JSON payloads are valid and match POST /api/readings/sensor-feed schema', () => {
    const scenarios = loadScenarioPayloads();
    expect(scenarios).toHaveLength(4);
    expect(SCENARIOS.map((s) => s.id)).toEqual([
      'normal',
      'temp-exceeded',
      'humidity-exceeded',
      'out-of-range-gps',
    ]);

    for (const item of scenarios) {
      expect(typeof item.payload.temperature).toBe('number');
      expect(typeof item.payload.humidity).toBe('number');
      expect(typeof item.payload.latitude).toBe('number');
      expect(typeof item.payload.longitude).toBe('number');
      expect(Object.keys(item.payload).sort()).toEqual([
        'humidity',
        'latitude',
        'longitude',
        'temperature',
      ]);
    }
  });

  test('runs dry-run mode without network calls', async () => {
    const httpPost = jest.fn();
    const results = await runSimulation({
      apiUrl: 'https://tunnel.devtunnels.ms/',
      dryRun: true,
      httpPost,
    });

    expect(httpPost).not.toHaveBeenCalled();
    expect(results).toHaveLength(4);
    expect(results[0].endpoint).toBe(
      'https://tunnel.devtunnels.ms/api/readings/sensor-feed'
    );
    expect(results[3].expectedStatus).toBe(404);
  });

  test('executes all 4 scenarios against mock HTTP POST handler', async () => {
    const httpPost = jest
      .fn()
      .mockResolvedValueOnce({ status: 201, body: { alerts: [] } })
      .mockResolvedValueOnce({ status: 201, body: { alerts: [{ metric: 'Temperature' }] } })
      .mockResolvedValueOnce({ status: 201, body: { alerts: [{ metric: 'Humidity' }] } })
      .mockResolvedValueOnce({ status: 404, body: { message: 'No matching location' } });

    const results = await runSimulation({
      apiUrl: 'http://localhost:5000',
      dryRun: false,
      httpPost,
    });

    expect(httpPost).toHaveBeenCalledTimes(4);
    expect(results.map((r) => r.actualStatus)).toEqual([201, 201, 201, 404]);
  });
});
