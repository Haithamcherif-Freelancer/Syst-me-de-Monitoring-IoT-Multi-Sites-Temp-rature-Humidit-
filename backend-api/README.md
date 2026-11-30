# backend-api — ASP.NET Core Web API (.NET 10)

## Lancer
1. Visual Studio → ouvrir `IoTMonitoring.Api.csproj` → F5 (ou `dotnet run`).
2. Au démarrage : migration LocalDB appliquée + rôles `Admin`/`User` + compte Admin + site démo.
3. Swagger : `/swagger`.

Admin par défaut : `admin@iot.local` / `Admin@123` (appsettings.json → AdminAccount).

## Tester dans Swagger
1. `POST /api/Auth/login` → copier `token` → bouton **Authorize**.
2. `POST /api/Readings/sensor-feed` avec header `X-Sensor-Key: sensor-dev-key-123`
   - Normal : `{ "temperature": 22.5, "humidity": 50, "latitude": 34.7407, "longitude": 10.7604 }`
   - Dépassement : `{ "temperature": 38.2, "humidity": 85, "latitude": 34.7407, "longitude": 10.7604 }`

## Secrets (JWT, admin, capteur)
- `appsettings.json` (commité) ne contient **aucun secret** : `Jwt:Key`, `AdminAccount:Password`, `Sensor:ApiKey` sont vides.
- En développement (F5 dans Visual Studio → environnement `Development`), les valeurs viennent de `appsettings.Development.json`.
- En production, définir des variables d'environnement (ou `dotnet user-secrets`) :
  `Jwt__Key` (≥ 32 caractères), `AdminAccount__Password`, `Sensor__ApiKey`.
- L'API refuse de démarrer si `Jwt:Key` ou `Sensor:ApiKey` manque.

## Firebase (Push FCM) — à faire par chaque membre
1. https://console.firebase.google.com → **Ajouter un projet** (un seul projet pour l'équipe).
2. Ajouter une **application Android** avec le package name de l'app React Native → télécharger `google-services.json` (pour `/mobile-app`).
3. ⚙️ Paramètres du projet → **Comptes de service** → **Générer une nouvelle clé privée**.
4. Renommer le fichier en `firebase-service-account.json` et le placer dans `backend-api/` (ignoré par git — ne jamais le commiter, le partager en privé dans l'équipe).
5. Redémarrer l'API : les alertes envoient alors les Push vers les tokens enregistrés via `POST /api/Devices/register-fcm-token`.

Sans ce fichier, l'API fonctionne normalement mais n'envoie pas de Push.

## Statistiques
`GET /api/Readings/stats?locationId=1&period=24h|7d|30d` : Min/Max/Moyenne calculés par SQL Server,
historique agrégé par tranche (24h = 15 min, 7j = 1 h, 30j = 4 h) pour les courbes.

## Architecture
Controllers/DTOs → Services → Repositories (Interfaces + Implementations) → AppDbContext (EF Core) → SQL Server LocalDB

## Pour les équipes Web et Mobile
Voir [API.md](API.md) : routes, formats JSON, login JWT, Push FCM.
