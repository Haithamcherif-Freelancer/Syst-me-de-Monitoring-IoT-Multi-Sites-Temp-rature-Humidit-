using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IoTMonitoring.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReadingsController : ControllerBase
{
    public const string SensorKeyHeader = "X-Sensor-Key";
    private readonly IReadingService _service;
    private readonly IConfiguration _config;

    public ReadingsController(IReadingService service, IConfiguration config)
    {
        _service = service;
        _config = config;
    }

    /// <summary>
    /// Sensor feed (public, protected by the X-Sensor-Key header).
    /// Matches the GPS position to a site, saves the reading, checks thresholds, creates alerts and sends FCM push.
    /// </summary>
    /// <remarks>
    /// Normal case (site "Labo ENET'Com" seeded at 34.7406, 10.7603, Temp 15-30, Hum 30-70):
    ///
    ///     { "temperature": 22.5, "humidity": 50, "latitude": 34.7407, "longitude": 10.7604 }
    ///
    /// Threshold exceeded case:
    ///
    ///     { "temperature": 38.2, "humidity": 85, "latitude": 34.7407, "longitude": 10.7604 }
    ///
    /// Header: X-Sensor-Key: (value of Sensor:ApiKey in appsettings.json)
    /// </remarks>
    /// <response code="201">Reading saved (with alerts if thresholds exceeded).</response>
    /// <response code="404">No site matches this GPS position.</response>
    [HttpPost("sensor-feed")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(SensorFeedResultDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SensorFeedResultDto>> SensorFeed(
        SensorFeedDto dto,
        [FromHeader(Name = SensorKeyHeader)] string? sensorKey)
    {
        var expected = _config["Sensor:ApiKey"] ?? string.Empty;
        var valid = !string.IsNullOrEmpty(expected) && sensorKey is not null &&
            System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(
                System.Text.Encoding.UTF8.GetBytes(sensorKey), System.Text.Encoding.UTF8.GetBytes(expected));
        if (!valid)
            return Unauthorized(new { message = "Invalid sensor key." });

        var result = await _service.IngestAsync(dto);
        if (result is null)
            return NotFound(new { message = "No site matches this GPS position (outside every radius)." });

        return StatusCode(StatusCodes.Status201Created, result);
    }

    /// <summary>Periodic stats for a site: Min / Max / Avg + history for charts. period = 24h | 7d | 30d.</summary>
    [HttpGet("stats")]
    [Authorize(Roles = "Admin,User")]
    public async Task<ActionResult<ReadingStatsDto>> Stats([FromQuery] int locationId, [FromQuery] string period = "24h")
    {
        try
        {
            var stats = await _service.GetStatsAsync(locationId, period);
            return stats is null ? NotFound() : Ok(stats);
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }
}
