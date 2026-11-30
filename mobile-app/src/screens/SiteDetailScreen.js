import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getLocationById, getLocationStats } from '../services/locationsService';
import ReadingsChart from '../components/ReadingsChart';

const PERIODS = [
  { key: '24h', label: '24h' },
  { key: '7d', label: '7j' },
];

const formatTimestamp = (iso) => {
  if (!iso) return '--';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
};

export default function SiteDetailScreen({ route }) {
  const { locationId, initialPeriod = '24h' } = route?.params || {};
  const [period, setPeriod] = useState(initialPeriod);
  const [location, setLocation] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [siteData, statsData] = await Promise.all([
        getLocationById(locationId),
        getLocationStats(locationId, period),
      ]);
      setLocation(siteData);
      setStats(statsData);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Impossible de charger les détails du site.'
      );
    } finally {
      setLoading(false);
    }
  }, [locationId, period]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator testID="site-detail-loading" size="large" color="#0284c7" />
        <Text style={styles.helperText}>Chargement des mesures...</Text>
      </View>
    );
  }

  if (error || !location) {
    return (
      <View style={styles.centered}>
        <Text testID="site-detail-error" style={styles.errorText}>
          {error || 'Site introuvable.'}
        </Text>
        <Pressable style={styles.retryBtn} onPress={loadDetail}>
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  const readings = Array.isArray(stats?.readings) ? stats.readings : [];
  const orderedHistory = [...readings].sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.siteName}>{location.name}</Text>
        {location.description ? (
          <Text style={styles.siteDesc}>{location.description}</Text>
        ) : null}

        <View testID="thresholds-box" style={styles.thresholdsBox}>
          <Text style={styles.sectionLabel}>Seuils configurés</Text>
          <Text style={styles.thresholdLine}>
            Température : {location.minTemp} °C – {location.maxTemp} °C
          </Text>
          <Text style={styles.thresholdLine}>
            Humidité : {location.minHumidity} % – {location.maxHumidity} %
          </Text>
        </View>
      </View>

      <View style={styles.periodBar}>
        <Text style={styles.periodLabel}>Période :</Text>
        <View style={styles.periodButtons}>
          {PERIODS.map((item) => {
            const active = period === item.key;
            return (
              <Pressable
                key={item.key}
                testID={`detail-period-${item.key}`}
                style={[styles.periodBtn, active && styles.periodBtnActive]}
                onPress={() => setPeriod(item.key)}
              >
                <Text style={[styles.periodBtnText, active && styles.periodBtnTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {readings.length === 0 ? (
        <View testID="site-detail-empty" style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucune mesure enregistrée</Text>
          <Text style={styles.helperText}>
            Aucune donnée capteur n&apos;est disponible pour cette période.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Temp. Moy / Min / Max</Text>
              <Text style={styles.statValue}>
                {stats.tempAvg?.toFixed(1)} / {stats.tempMin?.toFixed(1)} /{' '}
                {stats.tempMax?.toFixed(1)} °C
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Hum. Moy / Min / Max</Text>
              <Text style={styles.statValue}>
                {stats.humidityAvg?.toFixed(1)} / {stats.humidityMin?.toFixed(1)} /{' '}
                {stats.humidityMax?.toFixed(1)} %
              </Text>
            </View>
          </View>

          <ReadingsChart readings={readings} location={location} />

          <Text style={styles.historyTitle}>Historique des mesures</Text>
          {orderedHistory.map((item) => {
            const tempOut =
              item.temperature < location.minTemp || item.temperature > location.maxTemp;
            const humOut =
              item.humidity < location.minHumidity || item.humidity > location.maxHumidity;
            const isOutOfRange = tempOut || humOut;

            return (
              <View
                key={item.id}
                testID={`reading-row-${item.id}`}
                style={[styles.historyRow, isOutOfRange && styles.historyRowAlert]}
              >
                <View style={styles.historyTop}>
                  <Text style={styles.historyDate}>
                    {formatTimestamp(item.recordedAt)}
                  </Text>
                  {isOutOfRange ? (
                    <Text testID={`reading-alert-badge-${item.id}`} style={styles.alertTag}>
                      Hors seuil
                    </Text>
                  ) : null}
                </View>
                <View style={styles.historyValues}>
                  <Text
                    testID={`reading-temp-${item.id}`}
                    style={[styles.historyVal, tempOut && styles.valAlert]}
                  >
                    {item.temperature.toFixed(1)} °C
                  </Text>
                  <Text
                    testID={`reading-humidity-${item.id}`}
                    style={[styles.historyVal, humOut && styles.valAlert]}
                  >
                    {item.humidity.toFixed(1)} %
                  </Text>
                </View>
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  content: { padding: 16, paddingBottom: 32 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  helperText: { marginTop: 8, fontSize: 13, color: '#64748b', textAlign: 'center' },
  errorText: { color: '#b91c1c', fontSize: 14, marginBottom: 10, textAlign: 'center' },
  retryBtn: { backgroundColor: '#0284c7', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: '#ffffff', fontWeight: '700' },
  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  siteName: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  siteDesc: { fontSize: 13, color: '#64748b', marginTop: 4 },
  thresholdsBox: {
    marginTop: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
  },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 4 },
  thresholdLine: { fontSize: 13, color: '#475569', marginTop: 2 },
  periodBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  periodLabel: { fontSize: 14, fontWeight: '600', color: '#334155' },
  periodButtons: { flexDirection: 'row', gap: 8 },
  periodBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
  },
  periodBtnActive: { backgroundColor: '#0284c7' },
  periodBtnText: { fontSize: 13, fontWeight: '700', color: '#475569' },
  periodBtnTextActive: { color: '#ffffff' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statBox: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statLabel: { fontSize: 11, color: '#64748b', fontWeight: '600' },
  statValue: { fontSize: 13, color: '#0f172a', fontWeight: '700', marginTop: 4 },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  historyTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 8, marginTop: 4 },
  historyRow: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  historyRowAlert: { borderColor: '#fca5a5', backgroundColor: '#fef2f2' },
  historyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyDate: { fontSize: 12, color: '#64748b' },
  alertTag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#b91c1c',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  historyValues: { flexDirection: 'row', gap: 18, marginTop: 6 },
  historyVal: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  valAlert: { color: '#b91c1c' },
});
