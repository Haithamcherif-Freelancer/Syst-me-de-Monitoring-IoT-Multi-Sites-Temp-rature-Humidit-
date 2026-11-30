import { useCallback, useEffect, useState } from 'react';
import { Thermometer, Droplets, AlertTriangle, ArrowDown, ArrowUp, Radio, Pause, Play } from 'lucide-react';
import Layout from '../components/layout/Layout';
import KpiCard from '../components/ui/KpiCard';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import PeriodSelector from '../components/charts/PeriodSelector';
import TempHumidityChart from '../components/charts/TempHumidityChart';
import { getLocations } from '../services/locationService';
import { getReadingStats, sendSensorFeed } from '../services/readingService';
import { getAlerts } from '../services/alertService';
import { formatDate, formatTemp, formatHumidity } from '../utils/formatters';

export default function DashboardPage() {
  const [locations, setLocations] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState('');
  const [period, setPeriod] = useState('24h');
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveMode, setLiveMode] = useState(true);

  useEffect(() => {
    getLocations().then((locs) => {
      setLocations(locs);
      if (locs.length > 0) setSelectedLocationId(String(locs[0].id));
      else setLoading(false);
    });
  }, []);

  const fetchDashboard = useCallback(async (showSpinner = false) => {
    if (!selectedLocationId) return;
    if (showSpinner) setLoading(true);
    try {
      const [statsData, alertsData] = await Promise.all([
        getReadingStats(selectedLocationId, period),
        getAlerts({ locationId: selectedLocationId }),
      ]);
      setStats(statsData);
      setAlerts(alertsData.slice(0, 5));
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, [selectedLocationId, period]);

  useEffect(() => {
    fetchDashboard(true);
  }, [fetchDashboard]);

  // Temps réel : toutes les 3s, simule une nouvelle mesure (en mode mock) et rafraîchit courbes + KPIs
  useEffect(() => {
    if (!liveMode || !selectedLocationId) return;
    const site = locations.find((l) => String(l.id) === selectedLocationId);
    const timer = setInterval(async () => {
      if (import.meta.env.VITE_USE_MOCK === 'true' && site) {
        const temp = +(site.minTemp + Math.random() * (site.maxTemp - site.minTemp + 2) - 0.5).toFixed(1);
        const hum = +(site.minHumidity + Math.random() * (site.maxHumidity - site.minHumidity + 4) - 1).toFixed(1);
        await sendSensorFeed({
          temperature: temp,
          humidity: Math.min(100, Math.max(0, hum)),
          latitude: site.latitude,
          longitude: site.longitude,
        }).catch(() => {});
      }
      await fetchDashboard(false);
    }, 3000);

    return () => clearInterval(timer);
  }, [liveMode, selectedLocationId, locations, fetchDashboard]);

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Dashboard Périodique
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Suivi temps réel des capteurs par site
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setLiveMode((v) => !v)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
              liveMode
                ? 'bg-yellow-400 text-black border-yellow-400 shadow-sm'
                : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700'
            }`}
          >
            {liveMode ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <Radio className={`w-3.5 h-3.5 ${liveMode ? 'animate-pulse' : ''}`} />
            {liveMode ? 'Temps réel (3s)' : 'Pause'}
          </button>

          <select
            value={selectedLocationId}
            onChange={(e) => setSelectedLocationId(e.target.value)}
            className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-800 dark:text-neutral-100 focus:border-yellow-400 focus:outline-none"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>

          <PeriodSelector value={period} onChange={setPeriod} />
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <KpiCard label="Temp. Moy" value={formatTemp(stats?.tempAvg)} icon={Thermometer} />
            <KpiCard label="Temp. Min" value={formatTemp(stats?.tempMin)} icon={ArrowDown} />
            <KpiCard label="Temp. Max" value={formatTemp(stats?.tempMax)} icon={ArrowUp} />
            <KpiCard label="Humidité Moy" value={formatHumidity(stats?.humidityAvg)} icon={Droplets} />
            <KpiCard label="Humidité Min" value={formatHumidity(stats?.humidityMin)} icon={ArrowDown} />
            <KpiCard label="Humidité Max" value={formatHumidity(stats?.humidityMax)} icon={ArrowUp} />
          </div>

          {/* Courbe */}
          <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                Évolution Température &amp; Humidité
              </h2>
              {liveMode && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-yellow-600 dark:text-yellow-400">
                  <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping" />
                  Live
                </span>
              )}
            </div>
            <TempHumidityChart readings={stats?.readings || []} />
          </div>

          {/* Alertes récentes */}
          <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                Alertes récentes du site
              </h2>
            </div>

            {alerts.length === 0 ? (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Aucune alerte récente sur ce site.
              </p>
            ) : (
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {alerts.map((alert) => (
                  <div key={alert.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-3">
                      <Badge variant={alert.isRead ? 'neutral' : 'danger'}>
                        {alert.metric}
                      </Badge>
                      <span className="font-medium text-neutral-900 dark:text-neutral-100">
                        Valeur : {alert.value} (Seuil : {alert.threshold})
                      </span>
                    </div>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      {formatDate(alert.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
