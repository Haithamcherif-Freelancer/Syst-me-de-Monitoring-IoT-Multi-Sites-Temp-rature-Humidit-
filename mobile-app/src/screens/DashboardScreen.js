import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getLocations, getLocationStats } from '../services/locationsService';
import SiteCard from '../components/SiteCard';

const PERIODS = [
  { key: '24h', label: '24h' },
  { key: '7d', label: '7j' },
];

export default function DashboardScreen({ navigation }) {
  const [period, setPeriod] = useState('24h');
  const [locations, setLocations] = useState([]);
  const [statsByLocation, setStatsByLocation] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const sites = await getLocations();
        const safeSites = Array.isArray(sites) ? sites : [];
        setLocations(safeSites);

        const statsEntries = await Promise.all(
          safeSites.map(async (site) => {
            try {
              const stats = await getLocationStats(site.id, period);
              return [site.id, stats];
            } catch {
              return [site.id, null];
            }
          })
        );
        setStatsByLocation(Object.fromEntries(statsEntries));
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            'Impossible de charger les sites.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [period]
  );

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  const handleOpenSite = (location) => {
    navigation?.navigate('SiteDetail', {
      locationId: location.id,
      locationName: location.name,
      initialPeriod: period,
    });
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator testID="dashboard-loading" size="large" color="#0284c7" />
        <Text style={styles.helperText}>Chargement des sites...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.periodBar}>
        <Text style={styles.periodTitle}>Période des stats :</Text>
        <View style={styles.periodButtons}>
          {PERIODS.map((item) => {
            const active = period === item.key;
            return (
              <Pressable
                key={item.key}
                testID={`period-button-${item.key}`}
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

      {error ? (
        <View style={styles.errorContainer}>
          <Text testID="dashboard-error" style={styles.errorText}>
            {error}
          </Text>
          <Pressable style={styles.retryBtn} onPress={() => loadDashboard(false)}>
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={locations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadDashboard(true)} />
        }
        renderItem={({ item }) => (
          <SiteCard
            location={item}
            stats={statsByLocation[item.id]}
            period={period}
            onPress={handleOpenSite}
          />
        )}
        ListEmptyComponent={
          !error ? (
            <View style={styles.centered}>
              <Text style={styles.helperText}>Aucun site IoT configuré.</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  helperText: {
    marginTop: 10,
    fontSize: 14,
    color: '#64748b',
  },
  periodBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  periodTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  periodButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  periodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#f1f5f9',
  },
  periodBtnActive: {
    backgroundColor: '#0284c7',
  },
  periodBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  periodBtnTextActive: {
    color: '#ffffff',
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  errorContainer: {
    margin: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    alignItems: 'center',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
});
