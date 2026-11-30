# Guide API — pour /frontend-web (React) et /mobile-app (React Native)

## Démarrer l'API
Visual Studio → ouvrir `backend-api/IoTMonitoring.Api.csproj` → F5. Swagger : `https://localhost:<port>/swagger`.
- Depuis React (navigateur) : `http://localhost:<port>/api`
- Depuis l'émulateur Android : `http://10.0.2.2:<port>/api` (10.0.2.2 = le PC hôte)

Compte Admin par défaut : `admin@iot.local` / `Admin@123`.

## Authentification (JWT)
Toutes les routes sauf `Auth` et `sensor-feed` exigent le header :
```
Authorization: Bearer <token>
```
| Méthode | Route | Corps | Réponse |
|---|---|---|---|
| POST | `/api/Auth/login` | `{ "email", "password" }` | `{ token, expiresAt, userId, email, role }` |
| POST | `/api/Auth/register` | `{ "email", "password" }` (min 6) | idem, rôle `User` |

`role` = `"Admin"` ou `"User"` → masquer le menu « Utilisateurs » si `User`. Token valide 120 min ; sur `401` → retour au Login.

## Sites — `/api/Locations` (User/Admin)
| Méthode | Route | Corps |
|---|---|---|
| GET | `/api/Locations` | — |
| GET | `/api/Locations/{id}` | — |
| POST | `/api/Locations` | voir ci-dessous |
| PUT | `/api/Locations/{id}` | voir ci-dessous |
| DELETE | `/api/Locations/{id}` | — (supprime aussi mesures et alertes) |

```json
{ "name": "Labo", "description": "…", "latitude": 34.7406, "longitude": 10.7603,
  "radiusMeters": 200, "minTemp": 15, "maxTemp": 30, "minHumidity": 30, "maxHumidity": 70 }
```

## Dashboard — `/api/Readings/stats` (User/Admin)
`GET /api/Readings/stats?locationId=1&period=24h` (`24h` | `7d` | `30d`)
```json
{
  "locationId": 1, "locationName": "Labo", "period": "24h",
  "from": "…Z", "to": "…Z", "count": 96, "bucketMinutes": 15,
  "temperature": { "min": 21.0, "max": 38.2, "avg": 25.4 },
  "humidity":    { "min": 40.0, "max": 85.0, "avg": 55.1 },
  "latest": { "id": 9, "temperature": 24, "humidity": 55, "recordedAt": "…Z", "...": "..." },
  "history": [ { "time": "…Z", "temperature": 24.1, "humidity": 54.8, "count": 3 } ]
}
```
- Cartes KPI → `temperature` / `humidity` (valeurs `null` si aucune mesure).
- Courbes → `history` (déjà agrégé : 15 min / 1 h / 4 h).
- Mobile, état OK/Alerte d'un site → comparer `latest` aux seuils du site.
- Toutes les dates sont en UTC (suffixe `Z`) : `new Date(x)` les convertit en heure locale.

## Alertes — `/api/Alerts` (User/Admin)
| Méthode | Route | Notes |
|---|---|---|
| GET | `/api/Alerts?isRead=false&locationId=1` | filtres optionnels ; tri du plus récent |
| PUT | `/api/Alerts/{id}/mark-as-read` | `204` |

```json
{ "id": 5, "locationId": 1, "locationName": "Labo", "sensorReadingId": 9,
  "metric": "Temp", "value": 39, "threshold": 30, "createdAt": "…Z", "isRead": false }
```
`metric` = `"Temp"` ou `"Hum"`. Badge non-lu mobile = nombre d'alertes `isRead=false`.

## Utilisateurs — `/api/Users` (Admin seul, sinon `403`)
| Méthode | Route | Corps |
|---|---|---|
| GET | `/api/Users` | → `[{ id, email, role, hasFcmToken }]` |
| POST | `/api/Users` | `{ "email", "password", "role": "User" }` |
| PUT | `/api/Users/{id}/role` | `{ "role": "Admin" }` |
| DELETE | `/api/Users/{id}` | — |

Refusé (`400`) : se supprimer soi-même, retirer son propre rôle Admin, supprimer/rétrograder le dernier Admin.

## Push FCM (mobile)
- Package Android : **`com.enetcom.iotmonitoring`** ; fichier `mobile-app/google-services.json` (fourni, à placer dans `android/app/`).
- Après le login : demander la permission Push, récupérer le token FCM, puis :
```
POST /api/Devices/register-fcm-token   { "token": "<fcm device token>" }
```
- Notification reçue : titre `Alerte Température - <site>`, données
  `{ alertId, locationId, site, metric, value, threshold }` → ouvrir le Centre d'Alertes.

## Simuler un capteur (Swagger, tests)
`POST /api/Readings/sensor-feed` — header `X-Sensor-Key: sensor-dev-key-123`
```json
{ "temperature": 22.5, "humidity": 50, "latitude": 34.7407, "longitude": 10.7604 }
{ "temperature": 38.2, "humidity": 85, "latitude": 34.7407, "longitude": 10.7604 }
```
Le 2ᵉ crée 2 alertes et envoie un Push. GPS hors de tout rayon → `404`.

## Codes d'erreur
`400` validation (`{ message }` ou détails), `401` non connecté / token expiré, `403` rôle insuffisant, `404` introuvable.

## CORS
Origines autorisées : `localhost:3000`, `localhost:5173` (Vite), `localhost:8081`, `10.0.2.2:8081`.
Autre port → l'ajouter dans `appsettings.json` → `Cors:AllowedOrigins`.
