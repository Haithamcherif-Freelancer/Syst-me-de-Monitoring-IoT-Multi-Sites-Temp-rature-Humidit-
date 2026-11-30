import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import LocationForm from '../components/locations/LocationForm';
import {
  getLocations,
  createLocation,
  updateLocation,
  deleteLocation,
} from '../services/locationService';

export default function LocationsPage() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const data = await getLocations();
      setLocations(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const handleOpenCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (loc) => {
    setEditing(loc);
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editing) {
        await updateLocation(editing.id, values);
      } else {
        await createLocation(values);
      }
      setModalOpen(false);
      await fetchLocations();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce site et ses seuils ?')) return;
    await deleteLocation(id);
    await fetchLocations();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Sites &amp; Seuils
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Gestion des zones géographiques et des seuils d&apos;alerte
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 text-black text-sm font-semibold hover:bg-yellow-500 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nouveau site
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : locations.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="Aucun site configuré"
          description="Ajoutez un premier site pour commencer le monitoring."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white">{loc.name}</h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{loc.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(loc)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-yellow-600 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-950/60"
                      title="Modifier"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(loc.id)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-neutral-600 dark:text-neutral-300">
                  <div className="flex justify-between">
                    <span className="text-neutral-400 dark:text-neutral-500">GPS :</span>
                    <span className="font-mono">{loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400 dark:text-neutral-500">Rayon :</span>
                    <span>{loc.radiusMeters} m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400 dark:text-neutral-500">Température :</span>
                    <span className="font-medium">{loc.minTemp}°C — {loc.maxTemp}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400 dark:text-neutral-500">Humidité :</span>
                    <span className="font-medium">{loc.minHumidity}% — {loc.maxHumidity}%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Modifier : ${editing.name}` : 'Ajouter un site'}
      >
        <LocationForm
          defaultValues={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          isSubmitting={submitting}
        />
      </Modal>
    </Layout>
  );
}
