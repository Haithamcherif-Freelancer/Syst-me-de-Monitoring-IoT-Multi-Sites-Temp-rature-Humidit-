// ─── Mock Index ───────────────────────────────────────────────────────────────
// Point d'entrée unique des données fictives. Importé dans les services
// quand VITE_USE_MOCK === 'true'.
export { mockLocations } from './locations';
export { mockStats }     from './readings';
export { mockAlerts }    from './alerts';
export { mockUsers }     from './users';
