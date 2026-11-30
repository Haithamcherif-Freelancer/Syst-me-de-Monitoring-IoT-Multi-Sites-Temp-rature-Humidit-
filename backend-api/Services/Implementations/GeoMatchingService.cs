using IoTMonitoring.Api.Models;
using IoTMonitoring.Api.Repositories.Interfaces;
using IoTMonitoring.Api.Services.Interfaces;

namespace IoTMonitoring.Api.Services.Implementations;

public class GeoMatchingService : IGeoMatchingService
{
    private const double EarthRadiusMeters = 6_371_000;
    private readonly ILocationRepository _locations;

    public GeoMatchingService(ILocationRepository locations) => _locations = locations;

    /// <summary>Haversine formula: great-circle distance in meters.</summary>
    public double HaversineDistanceMeters(double lat1, double lon1, double lat2, double lon2)
    {
        static double ToRad(double deg) => deg * Math.PI / 180.0;

        var dLat = ToRad(lat2 - lat1);
        var dLon = ToRad(lon2 - lon1);
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(ToRad(lat1)) * Math.Cos(ToRad(lat2)) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        return EarthRadiusMeters * c;
    }

    /// <summary>Returns the site whose radius contains the position (nearest one if several match).</summary>
    public async Task<Location?> FindMatchingLocationAsync(double latitude, double longitude)
    {
        var all = await _locations.GetAllAsync();
        return all
            .Select(l => new { Location = l, Distance = HaversineDistanceMeters(latitude, longitude, l.Latitude, l.Longitude) })
            .Where(x => x.Distance <= x.Location.RadiusMeters)
            .OrderBy(x => x.Distance)
            .Select(x => x.Location)
            .FirstOrDefault();
    }
}
