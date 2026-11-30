import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getEnvConfig, setApiBaseUrl, setUseMockData } from '../config/env';

export default function LoginScreen() {
  const { login } = useAuth();
  const initialEnv = getEnvConfig();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [apiUrl, setApiUrl] = useState(initialEnv.apiBaseUrl);
  const [mockMode, setMockMode] = useState(initialEnv.useMockData);
  const [showConfig, setShowConfig] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Veuillez saisir votre email et votre mot de passe.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      setApiBaseUrl(apiUrl);
      setUseMockData(mockMode);
      await login(trimmedEmail, password);
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401) {
        setErrorMessage('Identifiants invalides. Vérifiez votre email et mot de passe.');
      } else {
        setErrorMessage(
          error?.response?.data?.message ||
            error?.message ||
            'Impossible de se connecter au serveur.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.badge}>IoT Multi-Sites</Text>
        <Text style={styles.title}>Connexion</Text>
        <Text style={styles.subtitle}>
          Surveillance Température & Humidité en temps réel
        </Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          testID="login-email-input"
          style={styles.input}
          placeholder="exemple@iot-monitoring.com"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          editable={!isSubmitting}
        />

        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          testID="login-password-input"
          style={styles.input}
          placeholder="••••••••"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!isSubmitting}
        />

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text testID="login-error-text" style={styles.errorText}>
              {errorMessage}
            </Text>
          </View>
        ) : null}

        <Pressable
          testID="login-submit-button"
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            isSubmitting && styles.buttonDisabled,
          ]}
          onPress={handleLogin}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Se connecter</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.configToggle}
          onPress={() => setShowConfig((prev) => !prev)}
        >
          <Text style={styles.configToggleText}>
            {showConfig ? 'Masquer configuration API' : 'Configuration API / Mock'}
          </Text>
        </Pressable>

        {showConfig ? (
          <View style={styles.configBox}>
            <Text style={styles.label}>URL Backend API</Text>
            <TextInput
              style={styles.input}
              value={apiUrl}
              onChangeText={setApiUrl}
              autoCapitalize="none"
              placeholder="http://10.0.2.2:5000"
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Mode Mock Data</Text>
              <Switch value={mockMode} onValueChange={setMockMode} />
            </View>
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
    marginBottom: 14,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 13,
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  configToggle: {
    marginTop: 16,
    alignItems: 'center',
  },
  configToggleText: {
    color: '#0284c7',
    fontSize: 13,
    fontWeight: '600',
  },
  configBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '500',
  },
});
