using IoTMonitoring.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace IoTMonitoring.Api.Data;

public static class DataSeeder
{
    public const string AdminRole = "Admin";
    public const string UserRole = "User";

    public static async Task SeedAsync(IServiceProvider services, IConfiguration config)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.MigrateAsync();

        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        foreach (var role in new[] { AdminRole, UserRole })
        {
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));
        }

        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var email = config["AdminAccount:Email"] ?? "admin@iot.local";
        var password = config["AdminAccount:Password"] ?? "Admin@123";

        if (await userManager.FindByEmailAsync(email) is null)
        {
            var admin = new ApplicationUser { UserName = email, Email = email, EmailConfirmed = true };
            var result = await userManager.CreateAsync(admin, password);
            if (result.Succeeded)
                await userManager.AddToRoleAsync(admin, AdminRole);
        }

        // Demo site so sensors can be simulated from Swagger right away
        if (!await db.Locations.AnyAsync())
        {
            db.Locations.Add(new Location
            {
                Name = "Labo ENET'Com",
                Description = "Site de démonstration",
                Latitude = 34.7406,
                Longitude = 10.7603,
                RadiusMeters = 200,
                MinTemp = 15, MaxTemp = 30,
                MinHumidity = 30, MaxHumidity = 70,
                CreatedAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync();
        }
    }
}
