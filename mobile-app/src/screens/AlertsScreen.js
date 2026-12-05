import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAlerts } from '../context/AlertsContext';

const formatDate = (iso) => {
  if (!iso) return '--';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
};

export default function AlertsScreen() {
  const {
    alerts,
    loading,
    error,
    lastPushNotification,
    refreshAlerts,
    markAsRead,
    clearLastPush,
  } = useAlerts();

  if (loading && alerts.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator testID="alerts-loading" size="large" color="#0284c7" />
        <Text style={styles.helperText}>Chargement des alertes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {lastPushNotification ? (
        <View testID="push-alert-banner" style={styles.pushBanner}>
          <View style={styles.pushBannerText}>
            <Text style={styles.pushTitle}>{lastPushNotification.title}</Text>
            {lastPushNotification.body ? (
              <Text style={styles.pushBody}>{lastPushNotification.body}</Text>
            ) : null}
          </View>
          <Pressable onPress={clearLastPush}>
            <Text style={styles.pushDismiss}>Fermer</Text>
          </Pressable>
        </View>
      ) : null}

      {error ? (
        <View style={styles.errorBox}>
          <Text testID="alerts-error" style={styles.errorText}>
            {error}
          </Text>
          <Pressable style={styles.retryBtn} onPress={refreshAlerts}>
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={alerts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refreshAlerts} />
        }
        renderItem={({ item }) => {
          const unit = String(item.metric).startsWith('Hum') ? '%' : '°C';
          return (
            <View
              testID={`alert-card-${item.id}`}
              style={[styles.card, !item.isRead && styles.cardUnread]}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.siteName}>
                  {item.locationName || `Site #${item.locationId}`}
                </Text>
                <Text
                  testID={`alert-status-${item.id}`}
                  style={[styles.statusPill, !item.isRead ? styles.pillUnread : styles.pillRead]}
                >
                  {item.isRead ? 'Lue' : 'Non lue'}
                </Text>
              </View>

              <Text style={styles.metricLine}>
                {item.metric} : {item.value} {unit} (Seuil : {item.threshold} {unit})
              </Text>
              <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>

              {!item.isRead ? (
                <Pressable
                  testID={`mark-read-btn-${item.id}`}
                  style={styles.markReadBtn}
                  onPress={() => markAsRead(item.id)}
                >
                  <Text style={styles.markReadText}>Marquer comme lue</Text>
                </Pressable>
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={
          !error ? (
            <View style={styles.centered}>
              <Text style={styles.helperText}>Aucune alerte enregistrée.</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  helperText: { marginTop: 8, fontSize: 14, color: '#64748b' },
  pushBanner: {
    backgroundColor: '#fef2f2',
    borderBottomWidth: 1,
    borderBottomColor: '#fecaca',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pushBannerText: { flex: 1, marginRight: 10 },
  pushTitle: { fontSize: 14, fontWeight: '700', color: '#991b1b' },
  pushBody: { fontSize: 12, color: '#b91c1c', marginTop: 2 },
  pushDismiss: { fontSize: 12, fontWeight: '700', color: '#dc2626' },
  errorBox: {
    margin: 16,
    padding: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    alignItems: 'center',
  },
  errorText: { color: '#b91c1c', marginBottom: 8 },
  retryBtn: { backgroundColor: '#dc2626', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  retryText: { color: '#ffffff', fontWeight: '700' },
  listContent: { padding: 16, flexGrow: 1 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardUnread: { borderColor: '#fca5a5', backgroundColor: '#fff7f7' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  siteName: { fontSize: 16, fontWeight: '700', color: '#0f172a', flex: 1, marginRight: 8 },
  statusPill: { fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  pillUnread: { backgroundColor: '#fee2e2', color: '#b91c1c' },
  pillRead: { backgroundColor: '#e2e8f0', color: '#475569' },
  metricLine: { fontSize: 14, fontWeight: '600', color: '#334155', marginTop: 6 },
  dateText: { fontSize: 12, color: '#64748b', marginTop: 4 },
  markReadBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  markReadText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
});
