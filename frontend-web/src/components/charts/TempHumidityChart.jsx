import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

function formatTick(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function TempHumidityChart({ readings = [] }) {
  const { isDark } = useTheme();
  const data = readings.slice(-30).map((r) => ({
    ...r,
    timeLabel: formatTick(r.recordedAt),
  }));

  if (!data.length) {
    return (
      <div className="h-72 flex items-center justify-center text-sm text-neutral-400 dark:text-neutral-500">
        Aucune mesure disponible pour cette période.
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#262626' : '#e5e5e5'} />
          <XAxis dataKey="timeLabel" tick={{ fontSize: 11, fill: isDark ? '#a3a3a3' : '#525252' }} />
          <YAxis yAxisId="temp" orientation="left" tick={{ fontSize: 12, fill: '#eab308' }} unit="°C" />
          <YAxis yAxisId="hum" orientation="right" tick={{ fontSize: 12, fill: isDark ? '#fafafa' : '#171717' }} unit="%" />
          <Tooltip
            contentStyle={{
              borderRadius: '0.75rem',
              backgroundColor: isDark ? '#0a0a0a' : '#ffffff',
              borderColor: isDark ? '#404040' : '#e5e5e5',
              color: isDark ? '#fafafa' : '#171717',
            }}
            labelFormatter={(label) => `Heure : ${label}`}
          />
          <Legend />
          <Line
            yAxisId="temp"
            type="monotone"
            dataKey="temperature"
            name="Température (°C)"
            stroke="#eab308"
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            yAxisId="hum"
            type="monotone"
            dataKey="humidity"
            name="Humidité (%)"
            stroke={isDark ? '#fafafa' : '#171717'}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
