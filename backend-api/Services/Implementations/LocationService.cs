using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Models;
using IoTMonitoring.Api.Repositories.Interfaces;
using IoTMonitoring.Api.Services.Interfaces;

namespace IoTMonitoring.Api.Services.Implementations;

public class LocationService : ILocationService
{
    private readonly ILocationRepository _repo;

    public LocationService(ILocationRepository repo) => _repo = repo;

    public async Task<IEnumerable<LocationDto>> GetAllAsync() =>
        (await _repo.GetAllAsync()).OrderBy(l => l.Name).Select(l => l.ToDto());

    public async Task<LocationDto?> GetByIdAsync(int id) => (await _repo.GetByIdAsync(id))?.ToDto();

    public async Task<LocationDto> CreateAsync(LocationUpsertDto dto)
    {
        var location = new Location { CreatedAt = DateTime.UtcNow };
        Apply(location, dto);
        await _repo.AddAsync(location);
        await _repo.SaveChangesAsync();
        return location.ToDto();
    }

    public async Task<LocationDto?> UpdateAsync(int id, LocationUpsertDto dto)
    {
        var location = await _repo.GetByIdAsync(id);
        if (location is null) return null;
        Apply(location, dto);
        _repo.Update(location);
        await _repo.SaveChangesAsync();
        return location.ToDto();
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var location = await _repo.GetByIdAsync(id);
        if (location is null) return false;
        _repo.Remove(location);
        await _repo.SaveChangesAsync();
        return true;
    }

    private static void Apply(Location l, LocationUpsertDto dto)
    {
        if (dto.MinTemp!.Value > dto.MaxTemp!.Value) throw new ArgumentException("MinTemp must be <= MaxTemp.");
        if (dto.MinHumidity!.Value > dto.MaxHumidity!.Value) throw new ArgumentException("MinHumidity must be <= MaxHumidity.");

        l.Name = dto.Name;
        l.Description = dto.Description;
        l.Latitude = dto.Latitude;
        l.Longitude = dto.Longitude;
        l.RadiusMeters = dto.RadiusMeters;
        l.MinTemp = dto.MinTemp!.Value;
        l.MaxTemp = dto.MaxTemp!.Value;
        l.MinHumidity = dto.MinHumidity!.Value;
        l.MaxHumidity = dto.MaxHumidity!.Value;
    }
}
