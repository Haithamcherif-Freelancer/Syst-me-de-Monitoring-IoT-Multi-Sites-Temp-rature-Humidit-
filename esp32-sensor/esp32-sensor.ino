/*
 * ESP32 + DHT22 -> IoT Monitoring API
 * Sends temperature / humidity + fixed GPS position to POST /api/readings/sensor-feed
 *
 * Wiring (DHT22):  VCC -> 3V3 | DATA -> GPIO 4 (+ 10k pull-up to 3V3 if bare sensor) | GND -> GND
 * Arduino libraries: "DHT sensor library" (Adafruit) + "Adafruit Unified Sensor"
 * Board: ESP32 Dev Module (esp32 by Espressif)
 */
#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

// ---------- Configuration ----------
// Wi-Fi, API URL and sensor key live in secrets.h (copy secrets.example.h -> secrets.h)
#include "secrets.h"

// Fixed position of the sensor (must be inside a site radius): Labo ENET'Com
const double LATITUDE  = 34.7406;
const double LONGITUDE = 10.7603;

const unsigned long SEND_INTERVAL_MS = 10000;   // 10 s
#define DHT_PIN  4
#define DHT_TYPE DHT22
// ------------------------------------

DHT dht(DHT_PIN, DHT_TYPE);
unsigned long lastSend = 0;

void connectWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  Serial.printf("Connecting to %s", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) {
    delay(500);
    Serial.print('.');
  }
  Serial.println(WiFi.status() == WL_CONNECTED ? "\nWi-Fi OK, IP: " + WiFi.localIP().toString() : "\nWi-Fi FAILED");
}

void sendReading() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {
    Serial.println("DHT22 read failed (check wiring)");
    return;
  }

  connectWifi();
  if (WiFi.status() != WL_CONNECTED) return;

  char body[160];
  snprintf(body, sizeof(body),
           "{\"latitude\":%.6f,\"longitude\":%.6f,\"temperature\":%.2f,\"humidity\":%.2f}",
           LATITUDE, LONGITUDE, t, h);

  HTTPClient http;
  http.begin(API_URL);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Sensor-Key", SENSOR_KEY);
  int code = http.POST(body);
  Serial.printf("T=%.1f C  H=%.1f %%  -> HTTP %d\n", t, h, code);
  if (code == 404) Serial.println("  No site matches this GPS position.");
  if (code == 401) Serial.println("  Wrong SENSOR_KEY.");
  if (code < 0)    Serial.printf("  Connection error: %s\n", http.errorToString(code).c_str());
  http.end();
}

void setup() {
  Serial.begin(115200);
  dht.begin();
  connectWifi();
}

void loop() {
  if (millis() - lastSend >= SEND_INTERVAL_MS || lastSend == 0) {
    lastSend = millis();
    sendReading();
  }
}
