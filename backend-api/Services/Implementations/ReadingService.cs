using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Models;
using IoTMonitoring.Api.Repositories.Interfaces;
using IoTMonitoring.Api.Services.Interfaces;

namespace IoTMonitoring.Api.Services.Implementations;

public class ReadingService : IReadingService
{
    private readonly ISensorReadingRepository _readings;
    private readonly IAlertRepository _alerts;
    private readonly ILocationRepository _locations;
    private readonly IGeoMatchingService _geo;
    private readonly IFcmNotificationService _fcm;
    private readonly ILogger<ReadingService> _logger;

    public ReadingService(ISensorReadingRepository readings, IAlertRepository alerts, ILocationRepository locations,
        IGeoMatchingService geo, IFcmNotificationService fcm, ILogger<ReadingService> logger)
    {
        _readings = readings;
        _alerts = alerts;
        _locations = locations;
        _geo = geo;
        _fcm = fcm;
        _logger = logger;
    }

    public async Task<SensorFeedResultDto?> IngestAsync(SensorFeedDto dto)
    {
        // 1. Identify the site from GPS
        var location = await _geo.FindMatchingLocationAsync(dto.Latitude!.Value, dto.Longitude!.Value);
        if (location is null) return null;

        // 2. Save the timestamped reading
        var reading = new SensorReading
        {
            LocationId = location.Id,
            Temperature = dto.Temperature!.Value,
            Humidity = dto.Humidity!.Value,
            SourceLat = dto.Latitude!.Value,
            SourceLon = dto.Longitude!.Value,
            RecordedAt = DateTime.UtcNow
        };
        await _readings.AddAsync(reading);
        await _readings.SaveChangesAsync();

        // 3. Evaluate thresholds and create alerts
        var alerts = new List<Alert>();
        if (reading.Temperature < location.MinTemp) alerts.Add(NewAlert(reading, AlertMetric.Temp, reading.Temperature, location.MinTemp));
        else if (reading.Temperature > location.MaxTemp) alerts.Add(NewAlert(reading, AlertMetric.Temp, reading.Temperature, location.MaxTemp));

        if (reading.Humidity < location.MinHumidity) alerts.Add(NewAlert(reading, AlertMetric.Hum, reading.Humidity, location.MinHumidity));
        else if (reading.Humidity > location.MaxHumidity) alerts.Add(NewAlert(reading, AlertMetric.Hum, reading.Humidity, location.MaxHumidity));

        if (alerts.Count > 0)
        {
            foreach (var alert in alerts) await _alerts.AddAsync(alert);
            await _alerts.SaveChangesAsync();

            // 4. Push FCM (a push failure must not fail the ingestion)
            foreach (var alert in alerts)
            {
                try { await _fcm.SendAlertAsync(alert, location); }
                catch (Exception ex) { _logger.LogError(ex, "FCM push failed for alert {AlertId}", alert.Id); }
            }
        }

        return new SensorFeedResultDto(reading.ToDto(), location.ToDto(), location.Name, alerts.Select(a => a.ToDto(location.Name)));
    }

    public async Task<ReadingStatsDto?> GetStatsAsync(int locationId, string period)
    {
        var location = await _locations.GetByIdAsync(locationId);
        if (location is null) return null;

        var span = ParsePeriod(period);
        var to = DateTime.UtcNow;
        var from = to - span;

        var bucketMinutes = BucketMinutes(span);

        var agg = await _readings.GetAggregateAsync(locationId, from, to);
        var buckets = await _readings.GetHistoryBucketsAsync(locationId, from, to, bucketMinutes);
        var latest = await _readings.GetLatestByLocationAsync(locationId);
        var recent = await _readings.GetRecentByLocationAsync(locationId, from, to, MaxRawReadings);

        return new ReadingStatsDto(
            location.Id, location.Name, period, from, to, agg.Count, bucketMinutes,
            new MetricStatsDto(agg.MinTemp, agg.MaxTemp, Round(agg.AvgTemp)),
            new MetricStatsDto(agg.MinHum, agg.MaxHum, Round(agg.AvgHum)),
            latest?.ToDto(),
            buckets.Select(b => new HistoryPointDto(b.Time, b.Temperature, b.Humidity, b.Count)),
            recent.Select(r => r.ToDto()));
    }

    /// <summary>Raw timestamped readings returned for history lists (most recent ones, oldest first).</summary>
    public const int MaxRawReadings = 300;

    /// <summary>Keeps every chart at ~96-180 points whatever the period.</summary>
    public static int BucketMinutes(TimeSpan span) => span.TotalDays switch
    {
        <= 1 => 15,
        <= 7 => 60,
        _ => 240
    };

    private static double? Round(double? v) => v.HasValue ? Math.Round(v.Value, 2) : null;

    public static TimeSpan ParsePeriod(string period) => period?.ToLowerInvariant() switch
    {
        "24h" => TimeSpan.FromHours(24),
        "7d" => TimeSpan.FromDays(7),
        "30d" => TimeSpan.FromDays(30),
        _ => throw new ArgumentException("Period must be one of: 24h, 7d, 30d.")
    };

    private static Alert NewAlert(SensorReading r, AlertMetric metric, double value, double threshold) => new()
    {
        LocationId = r.LocationId,
        SensorReadingId = r.Id,
        Metric = metric,
        Value = value,
        Threshold = threshold,
        CreatedAt = DateTime.UtcNow,
        IsRead = false
    };
}
