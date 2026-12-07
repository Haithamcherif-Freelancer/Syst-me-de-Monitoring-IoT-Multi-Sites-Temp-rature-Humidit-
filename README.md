# IoT Multi-Site Monitoring

Monorepo for the temperature and humidity monitoring project.

## Applications

- `backend-api/` — ASP.NET Core Web API
- `frontend-web/` — React web application
- `mobile-app/` — Expo React Native mobile application
- `esp32-sensor/` — ESP32 + DHT22 firmware (real sensor)

## ESP32 + DHT22 sensor

The ESP32 reads the DHT22 every 10 s and sends `POST /api/readings/sensor-feed`
(header `X-Sensor-Key`) with the temperature, humidity and the fixed GPS position of the site.

**Wiring:** DHT22 VCC → 3V3, DATA → GPIO 4 (10 kΩ pull-up to 3V3 for a bare sensor), GND → GND.

**Setup**
1. Arduino IDE: install the board package *esp32 by Espressif* and the libraries
   *DHT sensor library* (Adafruit) + *Adafruit Unified Sensor*. Board: *ESP32 Dev Module*.
2. Copy `esp32-sensor/secrets.example.h` to `esp32-sensor/secrets.h` (gitignored) and set
   the Wi-Fi (2.4 GHz, same network as the PC), the PC IP in `API_URL` and the `SENSOR_KEY`.
3. Start the backend so it is reachable on the network:
   `dotnet run --launch-profile http --urls http://0.0.0.0:5055`
   (allow inbound TCP 5055 in the Windows firewall).
4. Upload the sketch and open the Serial Monitor (115200): each reading should print `HTTP 201`.

## Mobile APK (release)

Built from `mobile-app/` with `gradlew assembleRelease` after `EXPO_PUBLIC_API_URL=http://<PC_IP>:5055`
is set in `mobile-app/.env`. On Windows, build from a short path (e.g. `C:\m`) to avoid the
260-character path limit of the native build.
