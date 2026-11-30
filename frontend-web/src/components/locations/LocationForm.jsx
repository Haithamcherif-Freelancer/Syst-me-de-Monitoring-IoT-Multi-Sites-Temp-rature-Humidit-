import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  name:         z.string().min(2, 'Nom requis (min 2 caractères)'),
  description:  z.string().min(2, 'Description requise'),
  latitude:     z.coerce.number().min(-90).max(90),
  longitude:    z.coerce.number().min(-180).max(180),
  radiusMeters: z.coerce.number().positive('Rayon > 0 requis'),
  minTemp:      z.coerce.number(),
  maxTemp:      z.coerce.number(),
  minHumidity:  z.coerce.number().min(0).max(100),
  maxHumidity:  z.coerce.number().min(0).max(100),
}).refine((d) => d.minTemp < d.maxTemp, {
  message: 'Température min doit être < Température max',
  path: ['maxTemp'],
}).refine((d) => d.minHumidity < d.maxHumidity, {
  message: 'Humidité min doit être < Humidité max',
  path: ['maxHumidity'],
});

export default function LocationForm({ defaultValues, onSubmit, onCancel, isSubmitting }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultValues || {
      name: '',
      description: '',
      latitude: 48.8566,
      longitude: 2.3522,
      radiusMeters: 100,
      minTemp: 15,
      maxTemp: 28,
      minHumidity: 30,
      maxHumidity: 70,
    },
  });

  const inputCls =
    'mt-1 block w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white px-3 py-2 text-sm focus:border-yellow-500 focus:outline-none focus:ring-1 focus:ring-yellow-500';
  const labelCls = 'block text-xs font-medium text-neutral-700 dark:text-neutral-300';
  const errCls = 'mt-1 text-xs text-red-600 dark:text-red-400';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">Nom du site</label>
        <input {...register('name')} className={inputCls} placeholder="Ex: Entrepôt Nord" />
        {errors.name && <p className={errCls}>{errors.name.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">Description</label>
        <input {...register('description')} className={inputCls} placeholder="Zone de stockage..." />
        {errors.description && <p className={errCls}>{errors.description.message}</p>}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Latitude</label>
          <input type="number" step="any" {...register('latitude')} className={inputCls} />
          {errors.latitude && <p className={errCls}>{errors.latitude.message}</p>}
        </div>
        <div>
          <label className={labelCls}>Longitude</label>
          <input type="number" step="any" {...register('longitude')} className={inputCls} />
          {errors.longitude && <p className={errCls}>{errors.longitude.message}</p>}
        </div>
        <div>
          <label className={labelCls}>Rayon (m)</label>
          <input type="number" step="any" {...register('radiusMeters')} className={inputCls} />
          {errors.radiusMeters && <p className={errCls}>{errors.radiusMeters.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Temp. Min (°C)</label>
          <input type="number" step="any" {...register('minTemp')} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Temp. Max (°C)</label>
          <input type="number" step="any" {...register('maxTemp')} className={inputCls} />
          {errors.maxTemp && <p className={errCls}>{errors.maxTemp.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Humidité Min (%)</label>
          <input type="number" step="any" {...register('minHumidity')} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Humidité Max (%)</label>
          <input type="number" step="any" {...register('maxHumidity')} className={inputCls} />
          {errors.maxHumidity && <p className={errCls}>{errors.maxHumidity.message}</p>}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded-xl text-sm font-medium bg-yellow-400 text-black text-white hover:bg-yellow-500 disabled:opacity-50"
        >
          {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}
