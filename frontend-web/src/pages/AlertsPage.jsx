import { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { getAlerts, markAlertAsRead } from '../services/alertService';
import { formatDate } from '../utils/formatters';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRead, setFilterRead] = useState('');

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const params = filterRead !== '' ? { isRead: filterRead } : {};
      const data = await getAlerts(params);
      setAlerts(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [filterRead]);

  const handleMarkAsRead = async (id) => {
    await markAlertAsRead(id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Historique des Alertes
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Dépassements de seuils détectés par les capteurs
          </p>
        </div>

        <select
          value={filterRead}
          onChange={(e) => setFilterRead(e.target.value)}
          className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 py-2 text-sm text-neutral-700 dark:text-neutral-200 focus:border-yellow-500 focus:outline-none"
        >
          <option value="">Toutes les alertes</option>
          <option value="false">Non lues uniquement</option>
          <option value="true">Lues uniquement</option>
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : alerts.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Aucune alerte"
          description="Aucune alerte ne correspond aux critères sélectionnés."
        />
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-xs uppercase text-neutral-500 dark:text-neutral-400">
              <tr>
                <th className="px-4 py-3.5">Site</th>
                <th className="px-4 py-3.5">Métrique</th>
                <th className="px-4 py-3.5">Valeur</th>
                <th className="px-4 py-3.5">Seuil</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Statut</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {alerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors">
                  <td className="px-4 py-3.5 font-medium text-neutral-900 dark:text-white">
                    {alert.locationName || `Site #${alert.locationId}`}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={String(alert.metric).startsWith('Temp') ? 'danger' : 'info'}>
                      {alert.metric}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-neutral-900 dark:text-white">{alert.value}</td>
                  <td className="px-4 py-3.5 text-neutral-500 dark:text-neutral-400">{alert.threshold}</td>
                  <td className="px-4 py-3.5 text-neutral-500 dark:text-neutral-400">{formatDate(alert.createdAt)}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={alert.isRead ? 'success' : 'warning'}>
                      {alert.isRead ? 'Lue' : 'Non lue'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {!alert.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(alert.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-yellow-50 dark:bg-yellow-950/60 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-900/60 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Marquer comme lue
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
