#pragma once
// Copy this file to secrets.h and fill in your values (secrets.h is gitignored)
const char* WIFI_SSID     = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
// PC running the backend: http://<PC_IP>:5055 (start API with --urls http://0.0.0.0:5055)
const char* API_URL    = "http://192.168.1.100:5055/api/readings/sensor-feed";
const char* SENSOR_KEY = "sensor-dev-key-123";   // = Sensor:ApiKey of the backend
