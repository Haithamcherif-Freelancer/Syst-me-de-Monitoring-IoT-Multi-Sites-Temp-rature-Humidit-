import { useEffect, useState } from 'react';
import { Radio, Send, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Badge from '../components/ui/Badge';
import { getLocations } from '../services/locationService';
import { sendSensorFeed } from '../services/readingService';

export default function SimulatePage() {
  const [locations, setLocations] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [temperature, setTemperature] = useState(22);
  const [humidity, setHumidity] = useState(55);
  const [latitude, setLatitude] = useState(48.8566);
  const [longitude, setLongitude] = useState(2.3522);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getLocations().then((locs) => {
      setLocations(locs);
      if (locs.length > 0) {
        setSelectedId(String(locs[0].id));
        setLatitude(locs[0].latitude);
        setLongitude(locs[0].longitude);
      }
    });
  }, []);

  const handleSelectSite = (id) => {
    setSelectedId(id);
    const site = locations.find((l) => String(l.id) === id);
    if (site) {
      setLatitude(site.latitude);
      setLongitude(site.longitude);
    }
  };

  const applyPreset = (type) => {
    const site = locations.find((l) => String(l.id) === selectedId);
    if (!site) return;
    setLatitude(site.latitude);
    setLongitude(site.longitude);

    if (type === 'normal') {
      setTemperature(+((site.minTemp + site.maxTemp) / 2).toFixed(1));
      setHumidity(+((site.minHumidity + site.maxHumidity) / 2).toFixed(1));
    } else if (type === 'hot') {
      setTemperature(+(site.maxTemp + 5).toFixed(1));
      setHumidity(+((site.minHumidity + site.maxHumidity) / 2).toFixed(1));
    } else if (type === 'cold') {
      setTemperature(+(site.minTemp - 4).toFixed(1));
      setHumidity(+((site.minHumidity + site.maxHumidity) / 2).toFixed(1));
    } else if (type === 'humid') {
      setTemperature(+((site.minTemp + site.maxTemp) / 2).toFixed(1));
      setHumidity(Math.min(100, +(site.maxHumidity + 10).toFixed(1)));
    } else if (type === 'outside') {
      setLatitude(0);
      setLongitude(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await sendSensorFeed({ temperature, humidity, latitude, longitude });
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erreur lors de la simulation.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'mt-1 block w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white px-3 py-2 text-sm focus:border-yellow-500 focus:outline-none';

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2.5">
          <Radio className="w-6 h-6 text-yellow-500 dark:text-yellow-400" />
          Simulateur Capteur IoT
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Simulez l&apos;envoi de mesures (<code className="text-xs bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded">POST /api/readings/sensor-feed</code>) avec calcul Haversine et génération d&apos;alertes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulaire */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-6 shadow-sm">
          <div className="mb-4">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Pré-remplir avec un site
            </label>
            <select
              value={selectedId}
              onChange={(e) => handleSelectSite(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white px-3 py-2 text-sm"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} (T: {loc.minTemp}–{loc.maxTemp}°C, H: {loc.minHumidity}–{loc.maxHumidity}%)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            <button type="button" onClick={() => applyPreset('normal')} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:opacity-80">
              Normal
            </button>
            <button type="button" onClick={() => applyPreset('hot')} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:opacity-80">
              Surchauffe
            </button>
            <button type="button" onClick={() => applyPreset('cold')} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:opacity-80">
              Froid extrême
            </button>
            <button type="button" onClick={() => applyPreset('humid')} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:opacity-80">
              Humidité critique
            </button>
            <button type="button" onClick={() => applyPreset('outside')} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:opacity-80">
              Hors zone GPS
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Température (°C)</label>
                <input type="number" step="0.1" required value={temperature} onChange={(e) => setTemperature(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Humidité (%)</label>
                <input type="number" step="0.1" required value={humidity} onChange={(e) => setHumidity(e.target.value)} className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Latitude</label>
                <input type="number" step="any" required value={latitude} onChange={(e) => setLatitude(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Longitude</label>
                <input type="number" step="any" required value={longitude} onChange={(e) => setLongitude(e.target.value)} className={inputCls} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-black text-sm font-semibold shadow-sm disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Envoi en cours...' : 'Envoyer la mesure simulée'}
            </button>
          </form>
        </div>

        {/* Résultat */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white mb-4">Résultat de la simulation</h2>

          {!result && !error && (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Envoyez une mesure pour voir le site identifié par Haversine et les alertes éventuellement déclenchées.
            </p>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800/60 flex items-start gap-3 text-sm text-red-700 dark:text-red-300">
              <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">404 — Rejeté</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-3 text-sm text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">201 Created — Mesure enregistrée</p>
                  <p className="mt-0.5">
                    Site identifié : <strong>{result.location?.name || `#${result.reading?.locationId}`}</strong>
                  </p>
                </div>
              </div>

              {result.alerts?.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    {result.alerts.length} alerte(s) générée(s)
                  </p>
                  {result.alerts.map((a) => (
                    <div key={a.id} className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between text-sm">
                      <Badge variant="danger">{a.metric}</Badge>
                      <span className="font-medium text-neutral-900 dark:text-white">
                        Valeur : {a.value} (Seuil : {a.threshold})
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Aucun dépassement de seuil détecté.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
