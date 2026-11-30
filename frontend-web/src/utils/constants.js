// Rôles utilisateurs
export const ROLES = {
  ADMIN: 'Admin',
  USER: 'User',
};

// Périodes de stats
export const PERIODS = [
  { label: '24 heures', value: '24h' },
  { label: '7 jours',   value: '7d'  },
  { label: '30 jours',  value: '30d' },
];

// Métriques d'alerte
export const METRICS = {
  TEMPERATURE: 'Temperature',
  HUMIDITY:    'Humidity',
};

// Messages d'erreur génériques
export const ERRORS = {
  AUTH:    'Session expirée. Veuillez vous reconnecter.',
  NETWORK: 'Impossible de joindre le serveur. Vérifiez votre connexion.',
  DEFAULT: 'Une erreur inattendue est survenue.',
};
