using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Repositories.Interfaces;
using IoTMonitoring.Api.Services.Interfaces;

namespace IoTMonitoring.Api.Services.Implementations;

public class AlertService : IAlertService
{
    private readonly IAlertRepository _repo;

    public AlertService(IAlertRepository repo) => _repo = repo;

    public async Task<IEnumerable<AlertDto>> GetAlertsAsync(int? locationId, bool? isRead) =>
        (await _repo.GetAlertsAsync(locationId, isRead)).Select(a => a.ToDto());

    public async Task<bool> MarkAsReadAsync(int id)
    {
        var alert = await _repo.GetByIdAsync(id);
        if (alert is null) return false;
        alert.IsRead = true;
        _repo.Update(alert);
        await _repo.SaveChangesAsync();
        return true;
    }
}
