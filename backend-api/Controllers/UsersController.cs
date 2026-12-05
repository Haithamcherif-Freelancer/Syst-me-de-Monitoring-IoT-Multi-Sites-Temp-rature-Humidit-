using IoTMonitoring.Api.Data;
using IoTMonitoring.Api.DTOs;
using IoTMonitoring.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IoTMonitoring.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = DataSeeder.AdminRole)]
public class UsersController : ControllerBase
{
    private static readonly string[] ValidRoles = { DataSeeder.AdminRole, DataSeeder.UserRole };
    private readonly UserManager<ApplicationUser> _userManager;

    public UsersController(UserManager<ApplicationUser> userManager) => _userManager = userManager;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetAll()
    {
        var users = await _userManager.Users.OrderBy(u => u.Email).ToListAsync();
        var result = new List<UserDto>();
        foreach (var u in users) result.Add(await ToDto(u));
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<UserDto>> Create(CreateUserDto dto)
    {
        if (!ValidRoles.Contains(dto.Role)) return BadRequest(new { message = "Role must be Admin or User." });
        if (await _userManager.FindByEmailAsync(dto.Email) is not null)
            return Conflict(new { message = "Email already registered." });

        var user = new ApplicationUser { UserName = dto.Email, Email = dto.Email };
        var result = await _userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded) return BadRequest(result.Errors);
        await _userManager.AddToRoleAsync(user, dto.Role);

        return CreatedAtAction(nameof(GetAll), null, await ToDto(user));
    }

    [HttpPut("{id}/role")]
    public async Task<ActionResult<UserDto>> UpdateRole(string id, UpdateRoleDto dto)
    {
        if (!ValidRoles.Contains(dto.Role)) return BadRequest(new { message = "Role must be Admin or User." });
        var user = await _userManager.FindByIdAsync(id);
        if (user is null) return NotFound();

        var current = await _userManager.GetRolesAsync(user);
        if (current.Contains(DataSeeder.AdminRole) && dto.Role != DataSeeder.AdminRole)
        {
            if (user.Id == _userManager.GetUserId(User))
                return BadRequest(new { message = "You cannot remove your own Admin role." });
            if (await IsLastAdmin(user))
                return BadRequest(new { message = "Cannot demote the last Admin." });
        }

        var removed = await _userManager.RemoveFromRolesAsync(user, current);
        if (!removed.Succeeded) return BadRequest(removed.Errors);
        var added = await _userManager.AddToRoleAsync(user, dto.Role);
        if (!added.Succeeded) return BadRequest(added.Errors);
        return Ok(await ToDto(user));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user is null) return NotFound();
        if (user.Id == _userManager.GetUserId(User))
            return BadRequest(new { message = "You cannot delete your own account." });
        if (await IsLastAdmin(user))
            return BadRequest(new { message = "Cannot delete the last Admin." });

        var result = await _userManager.DeleteAsync(user);
        return result.Succeeded ? NoContent() : BadRequest(result.Errors);
    }

    private async Task<bool> IsLastAdmin(ApplicationUser user) =>
        await _userManager.IsInRoleAsync(user, DataSeeder.AdminRole) &&
        (await _userManager.GetUsersInRoleAsync(DataSeeder.AdminRole)).Count <= 1;

    private async Task<UserDto> ToDto(ApplicationUser u) =>
        new(u.Id, u.Email ?? string.Empty, u.UserName ?? u.Email ?? string.Empty,
            (await _userManager.GetRolesAsync(u)).FirstOrDefault() ?? string.Empty,
            !string.IsNullOrEmpty(u.FcmDeviceToken));
}
