const fs = require('fs');
const path = require('path');

const PAYLOADS_DIR = path.join(__dirname, 'payloads');

const SCENARIOS = [
  {
    id: 'normal',
    label: 'Mesure normale (dans les seuils)',
    file: '01-normal-reading.json',
    expectedStatus: 201,
  },
  {
    id: 'temp-exceeded',
    label: 'Dépassement de température (alerte + Push FCM)',
    file: '02-temp-exceeded.json',
    expectedStatus: 201,
  },
  {
    id: 'humidity-exceeded',
    label: "Dépassement d'humidité (alerte + Push FCM)",
    file: '03-humidity-exceeded.json',
    expectedStatus: 201,
  },
  {
    id: 'out-of-range-gps',
    label: 'Coordonnées GPS hors rayon (404 Not Found)',
    file: '04-out-of-range-gps.json',
    expectedStatus: 404,
  },
];

const loadScenarioPayloads = () =>
  SCENARIOS.map((scenario) => {
    const fullPath = path.join(PAYLOADS_DIR, scenario.file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const payload = JSON.parse(raw);
    return { ...scenario, payload };
  });

const defaultHttpPost = async (url, payload) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Must equal Sensor:ApiKey of the backend (appsettings.Development.json)
      'X-Sensor-Key': process.env.SENSOR_KEY || 'sensor-dev-key-123',
    },
    body: JSON.stringify(payload),
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { status: response.status, body };
};

const runSimulation = async ({
  apiUrl = process.env.API_URL || 'http://localhost:5055',
  dryRun = false,
  httpPost = defaultHttpPost,
} = {}) => {
  const baseUrl = apiUrl.replace(/\/+$/, '');
  const endpoint = `${baseUrl}/api/readings/sensor-feed`;
  const scenarios = loadScenarioPayloads();
  const results = [];

  for (const scenario of scenarios) {
    if (dryRun) {
      results.push({
        id: scenario.id,
        label: scenario.label,
        endpoint,
        method: 'POST',
        payload: scenario.payload,
        expectedStatus: scenario.expectedStatus,
        dryRun: true,
      });
      continue;
    }

    const response = await httpPost(endpoint, scenario.payload);
    results.push({
      id: scenario.id,
      label: scenario.label,
      endpoint,
      method: 'POST',
      payload: scenario.payload,
      expectedStatus: scenario.expectedStatus,
      actualStatus: response.status,
      body: response.body,
      dryRun: false,
    });
  }

  return results;
};

if (require.main === module) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const urlArg = args.find((a) => a.startsWith('--url='));
  const apiUrl = urlArg ? urlArg.split('=')[1] : undefined;

  runSimulation({ apiUrl, dryRun })
    .then((results) => {
      console.log(JSON.stringify(results, null, 2));
    })
    .catch((err) => {
      console.error('Simulation failed:', err.message);
      process.exit(1);
    });
}

module.exports = {
  SCENARIOS,
  loadScenarioPayloads,
  runSimulation,
};
