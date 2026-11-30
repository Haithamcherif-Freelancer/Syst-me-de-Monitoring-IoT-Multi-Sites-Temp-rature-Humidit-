using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IoTMonitoring.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,User")]
public class AlertsController : ControllerBase
{
    private readonly IAlertService _service;

    public AlertsController(IAlertService service) => _service = service;

    /// <summary>List alerts (active = isRead false, past = isRead true, or all).</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AlertDto>>> Get([FromQuery] int? locationId, [FromQuery] bool? isRead) =>
        Ok(await _service.GetAlertsAsync(locationId, isRead));

    [HttpPut("{id:int}/mark-as-read")]
    public async Task<IActionResult> MarkAsRead(int id) =>
        await _service.MarkAsReadAsync(id) ? NoContent() : NotFound();
}
