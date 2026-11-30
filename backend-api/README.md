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

## FCM
Placer le fichier de compte de service Firebase dans `backend-api/firebase-service-account.json` (ignoré par git).
Sans ce fichier, l'API fonctionne mais n'envoie pas de Push.

## Architecture
Controllers/DTOs → Services → Repositories (Interfaces + Implementations) → AppDbContext (EF Core) → SQL Server LocalDB
