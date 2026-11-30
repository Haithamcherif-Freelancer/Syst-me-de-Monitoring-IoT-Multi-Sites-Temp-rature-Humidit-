import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { computeLocationStatus } from '../services/locationsService';

export default function SiteCard({ location, stats, period, onPress }) {
  const latest =
    location.latestReading ||
    (stats?.readings?.length ? stats.readings[stats.readings.length - 1] : null);
  const status = computeLocationStatus(location, latest);
  const isAlert = status === 'Alerte';
  const periodLabel = period === '7d' ? '7j' : '24h';

  return (
    <Pressable
      testID={`site-card-${location.id}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress?.(location)}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{location.name}</Text>
          {location.description ? (
            <Text style={styles.description} numberOfLines={1}>
              {location.description}
            </Text>
          ) : null}
        </View>
        <View
          testID={`site-status-badge-${location.id}`}
          style={[styles.badge, isAlert ? styles.badgeAlert : styles.badgeOk]}
        >
          <Text style={[styles.badgeText, isAlert ? styles.badgeTextAlert : styles.badgeTextOk]}>
            {status}
          </Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Température</Text>
          <Text style={styles.metricValue}>
            {latest ? `${latest.temperature.toFixed(1)} °C` : '--'}
          </Text>
          <Text style={styles.thresholdText}>
            Seuils: {location.minTemp}–{location.maxTemp} °C
          </Text>
        </View>

        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Humidité</Text>
          <Text style={styles.metricValue}>
            {latest ? `${latest.humidity.toFixed(1)} %` : '--'}
          </Text>
          <Text style={styles.thresholdText}>
            Seuils: {location.minHumidity}–{location.maxHumidity} %
          </Text>
        </View>
      </View>

      {stats ? (
        <View style={styles.statsFooter}>
          <Text style={styles.statsText}>
            Moy. {periodLabel} : {stats.tempAvg?.toFixed(1) ?? '--'} °C ·{' '}
            {stats.humidityAvg?.toFixed(1) ?? '--'} %
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.9,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleBlock: {
    flex: 1,
    marginRight: 10,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  description: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeOk: {
    backgroundColor: '#dcfce7',
  },
  badgeAlert: {
    backgroundColor: '#fee2e2',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  badgeTextOk: {
    color: '#15803d',
  },
  badgeTextAlert: {
    color: '#b91c1c',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
  },
  metricLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 2,
  },
  thresholdText: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 4,
  },
  statsFooter: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  statsText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
});
