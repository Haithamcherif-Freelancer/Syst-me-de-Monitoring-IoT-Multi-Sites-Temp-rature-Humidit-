using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Models;

namespace IoTMonitoring.Api.Services.Interfaces;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAt) GenerateToken(ApplicationUser user, string role);
}

public interface ILocationService
{
    Task<IEnumerable<LocationDto>> GetAllAsync();
    Task<LocationDto?> GetByIdAsync(int id);
    Task<LocationDto> CreateAsync(LocationUpsertDto dto);
    Task<LocationDto?> UpdateAsync(int id, LocationUpsertDto dto);
    Task<bool> DeleteAsync(int id);
}

public interface IGeoMatchingService
{
    double HaversineDistanceMeters(double lat1, double lon1, double lat2, double lon2);
    Task<Location?> FindMatchingLocationAsync(double latitude, double longitude);
}

public interface IReadingService
{
    /// <summary>Returns null when no Location matches the GPS position.</summary>
    Task<SensorFeedResultDto?> IngestAsync(SensorFeedDto dto);
    Task<ReadingStatsDto?> GetStatsAsync(int locationId, string period);
}

public interface IAlertService
{
    Task<IEnumerable<AlertDto>> GetAlertsAsync(int? locationId, bool? isRead);
    Task<bool> MarkAsReadAsync(int id);
}

public interface IFcmNotificationService
{
    Task SendAlertAsync(Alert alert, Location location);
}
