using Microsoft.AspNetCore.Identity;

namespace IoTMonitoring.Api.Models;

public class ApplicationUser : IdentityUser
{
    public string? FcmDeviceToken { get; set; }
}
