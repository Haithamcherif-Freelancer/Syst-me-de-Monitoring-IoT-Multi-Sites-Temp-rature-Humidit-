using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Models;

namespace IoTMonitoring.Api.Services.Implementations;

internal static class Mapping
{
    public static LocationDto ToDto(this Location l) =>
        new(l.Id, l.Name, l.Description, l.Latitude, l.Longitude, l.RadiusMeters,
            l.MinTemp, l.MaxTemp, l.MinHumidity, l.MaxHumidity, l.CreatedAt);

    public static SensorReadingDto ToDto(this SensorReading r) =>
        new(r.Id, r.LocationId, r.Temperature, r.Humidity, r.SourceLat, r.SourceLon, r.RecordedAt);

    public static AlertDto ToDto(this Alert a, string? locationName = null) =>
        new(a.Id, a.LocationId, locationName ?? a.Location?.Name ?? string.Empty, a.SensorReadingId,
            a.Metric.ToString(), a.Value, a.Threshold, a.CreatedAt, a.IsRead);
}
