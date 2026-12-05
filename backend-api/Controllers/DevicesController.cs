using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace IoTMonitoring.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,User")]
public class DevicesController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;

    public DevicesController(UserManager<ApplicationUser> userManager) => _userManager = userManager;

    /// <summary>Save or update the FCM device token of the connected user.</summary>
    [HttpPost("register-fcm-token")]
    public async Task<IActionResult> RegisterFcmToken(RegisterFcmTokenDto dto)
    {
        var user = await _userManager.GetUserAsync(User);
        if (user is null) return Unauthorized();

        if (string.IsNullOrWhiteSpace(dto.Value))
            return BadRequest(new { message = "token (or fcmDeviceToken) is required." });

        user.FcmDeviceToken = dto.Value.Trim();
        var result = await _userManager.UpdateAsync(user);
        return result.Succeeded ? Ok(new { message = "FCM token registered." }) : BadRequest(result.Errors);
    }
}
