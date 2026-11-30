/**
 * Formate une date ISO en chaîne lisible locale (fr-FR).
 * @param {string} isoString
 */
export function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString('fr-FR', {
    day:    '2-digit',
    month:  '2-digit',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formate un nombre avec 1 décimale.
 * @param {number} value
 * @param {string} unit
 */
export function formatValue(value, unit = '') {
  if (value === null || value === undefined) return '—';
  return `${Number(value).toFixed(1)}${unit}`;
}

/**
 * Formate une température (°C).
 */
export function formatTemp(value) {
  return formatValue(value, ' °C');
}

/**
 * Formate une humidité (%).
 */
export function formatHumidity(value) {
  return formatValue(value, ' %');
}
