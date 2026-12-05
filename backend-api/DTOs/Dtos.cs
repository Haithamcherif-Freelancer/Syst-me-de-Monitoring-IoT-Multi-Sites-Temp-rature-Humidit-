using System.ComponentModel.DataAnnotations;

namespace IoTMonitoring.Api.DTOs;

// ---------- Auth ----------
public record RegisterDto([Required, EmailAddress] string Email, [Required, MinLength(6)] string Password);
public record LoginDto([Required, EmailAddress] string Email, [Required] string Password);
public record AuthResponseDto(string Token, DateTime ExpiresAt, string UserId, string Email, string Role);

// ---------- Users (Admin) ----------
public record UserDto(string Id, string Email, string UserName, string Role, bool HasFcmToken);
public record CreateUserDto([Required, EmailAddress] string Email, [Required, MinLength(6)] string Password, [Required] string Role);
public record UpdateRoleDto([Required] string Role);

// ---------- Locations ----------
public record LocationDto(int Id, string Name, string? Description, double Latitude, double Longitude, double RadiusMeters,
    double MinTemp, double MaxTemp, double MinHumidity, double MaxHumidity, DateTime CreatedAt);

public record LocationUpsertDto(
    [Required, MaxLength(150)] string Name,
    [MaxLength(500)] string? Description,
    [Range(-90, 90)] double Latitude,
    [Range(-180, 180)] double Longitude,
    [Range(1, double.MaxValue)] double RadiusMeters,
    [Required] double? MinTemp, [Required] double? MaxTemp,
    [Required, Range(0, 100)] double? MinHumidity, [Required, Range(0, 100)] double? MaxHumidity);

// ---------- Readings ----------
// Nullable + [Required]: a missing field returns 400 instead of silently becoming 0.
public record SensorFeedDto(
    [Required] double? Temperature,
    [Required, Range(0, 100)] double? Humidity,
    [Required, Range(-90, 90)] double? Latitude,
    [Required, Range(-180, 180)] double? Longitude);

public record SensorReadingDto(int Id, int LocationId, double Temperature, double Humidity, double SourceLat, double SourceLon, DateTime RecordedAt);

public record SensorFeedResultDto(SensorReadingDto Reading, LocationDto Location, string LocationName, IEnumerable<AlertDto> Alerts);

public record MetricStatsDto(double? Min, double? Max, double? Avg);

/// <summary>One chart point: averages of the readings inside a time bucket.</summary>
public record HistoryPointDto(DateTime Time, double Temperature, double Humidity, int Count);

/// <summary>History is downsampled: 24h = 15 min buckets, 7d = 1 h, 30d = 4 h.</summary>
public record ReadingStatsDto(int LocationId, string LocationName, string Period, DateTime From, DateTime To, int Count,
    int BucketMinutes, MetricStatsDto Temperature, MetricStatsDto Humidity, SensorReadingDto? Latest, IEnumerable<HistoryPointDto> History,
    IEnumerable<SensorReadingDto> Readings)
{
    // Flat fields used by the web and mobile dashboards (same values as Temperature / Humidity).
    public double? TempAvg => Temperature.Avg;
    public double? TempMin => Temperature.Min;
    public double? TempMax => Temperature.Max;
    public double? HumidityAvg => Humidity.Avg;
    public double? HumidityMin => Humidity.Min;
    public double? HumidityMax => Humidity.Max;
}

// ---------- Alerts ----------
public record AlertDto(int Id, int LocationId, string LocationName, int SensorReadingId, string Metric,
    double Value, double Threshold, DateTime CreatedAt, bool IsRead);

// ---------- Devices ----------
/// <summary>Accepts either "token" or "fcmDeviceToken" (the mobile app sends the latter).</summary>
public record RegisterFcmTokenDto(string? Token, string? FcmDeviceToken)
{
    public string? Value => !string.IsNullOrWhiteSpace(Token) ? Token : FcmDeviceToken;
}
