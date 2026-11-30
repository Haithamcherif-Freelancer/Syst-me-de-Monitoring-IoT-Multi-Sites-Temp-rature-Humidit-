import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { getEnvConfig } from './src/config/env';

export default function App() {
  const { apiBaseUrl, useMockData } = getEnvConfig();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>IoT Multi-Site Monitor</Text>
      <Text style={styles.subtitle}>API: {apiBaseUrl}</Text>
      <Text style={styles.subtitle}>
        Mode: {useMockData ? 'Mock Data' : 'Live API'}
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
});
