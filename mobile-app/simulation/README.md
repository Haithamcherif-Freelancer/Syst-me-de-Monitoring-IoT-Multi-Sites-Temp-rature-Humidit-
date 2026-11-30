# Simulation des Capteurs IoT (`POST /api/readings/sensor-feed`)

Ce dossier contient :
1. `payloads/` : 4 fichiers JSON prêts à copier-coller dans **Swagger UI** (`/swagger`) :
   - `01-normal-reading.json` : mesure normale dans les seuils (`201 Created`).
   - `02-temp-exceeded.json` : dépassement de température (`201 Created` + alerte + notification Push FCM).
   - `03-humidity-exceeded.json` : dépassement d'humidité (`201 Created` + alerte + notification Push FCM).
   - `04-out-of-range-gps.json` : coordonnées GPS hors rayon `RadiusMeters` (`404 Not Found`).

2. `simulate-sensors.js` : script Node.js pour exécuter automatiquement les 4 scénarios :
   ```bash
   # Aperçu sans appel réseau (dry-run)
   node simulation/simulate-sensors.js --dry-run

   # Exécution réelle contre l'API ASP.NET Core locale
   node simulation/simulate-sensors.js --url=http://localhost:5000
   ```
