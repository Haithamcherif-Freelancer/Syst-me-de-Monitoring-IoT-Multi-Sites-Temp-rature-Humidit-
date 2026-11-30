using IoTMonitoring.Api.Data;
using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Models;
using IoTMonitoring.Api.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace IoTMonitoring.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IJwtTokenService _jwt;

    public AuthController(UserManager<ApplicationUser> userManager, IJwtTokenService jwt)
    {
        _userManager = userManager;
        _jwt = jwt;
    }

    /// <summary>Create a standard account (role "User") and return a JWT.</summary>
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto dto)
    {
        if (await _userManager.FindByEmailAsync(dto.Email) is not null)
            return Conflict(new { message = "Email already registered." });

        var user = new ApplicationUser { UserName = dto.Email, Email = dto.Email };
        var result = await _userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded) return BadRequest(result.Errors);

        await _userManager.AddToRoleAsync(user, DataSeeder.UserRole);
        var (token, expires) = _jwt.GenerateToken(user, DataSeeder.UserRole);
        return Ok(new AuthResponseDto(token, expires, user.Id, user.Email!, DataSeeder.UserRole));
    }

    /// <summary>Authenticate and receive a JWT containing the role.</summary>
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user is null || !await _userManager.CheckPasswordAsync(user, dto.Password))
            return Unauthorized(new { message = "Invalid email or password." });

        var role = (await _userManager.GetRolesAsync(user)).FirstOrDefault() ?? DataSeeder.UserRole;
        var (token, expires) = _jwt.GenerateToken(user, role);
        return Ok(new AuthResponseDto(token, expires, user.Id, user.Email!, role));
    }
}
