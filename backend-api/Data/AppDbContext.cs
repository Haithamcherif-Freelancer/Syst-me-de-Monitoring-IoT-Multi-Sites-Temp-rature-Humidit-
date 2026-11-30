using IoTMonitoring.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace IoTMonitoring.Api.Data;

public class AppDbContext : IdentityDbContext<ApplicationUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Location> Locations => Set<Location>();
    public DbSet<SensorReading> SensorReadings => Set<SensorReading>();
    public DbSet<Alert> Alerts => Set<Alert>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Location>(e =>
        {
            e.Property(l => l.Name).IsRequired().HasMaxLength(150);
            e.Property(l => l.Description).HasMaxLength(500);
        });

        // 1 Location -> N SensorReadings
        builder.Entity<SensorReading>()
            .HasOne(r => r.Location)
            .WithMany(l => l.SensorReadings)
            .HasForeignKey(r => r.LocationId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Entity<SensorReading>().HasIndex(r => new { r.LocationId, r.RecordedAt });

        // 1 Location -> N Alerts
        builder.Entity<Alert>()
            .HasOne(a => a.Location)
            .WithMany(l => l.Alerts)
            .HasForeignKey(a => a.LocationId)
            .OnDelete(DeleteBehavior.Cascade);

        // Alert -> 1 SensorReading (NoAction: avoids multiple cascade paths in SQL Server)
        builder.Entity<Alert>()
            .HasOne(a => a.SensorReading)
            .WithMany()
            .HasForeignKey(a => a.SensorReadingId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.Entity<Alert>().Property(a => a.Metric).HasConversion<string>().HasMaxLength(10);
    }

    // All dates are stored in UTC: mark them as Utc when read back so JSON carries the "Z" suffix.
    protected override void ConfigureConventions(ModelConfigurationBuilder builder)
    {
        builder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>();
    }

    private sealed class UtcDateTimeConverter : Microsoft.EntityFrameworkCore.Storage.ValueConversion.ValueConverter<DateTime, DateTime>
    {
        public UtcDateTimeConverter() : base(
            v => v.Kind == DateTimeKind.Utc ? v : v.ToUniversalTime(),
            v => DateTime.SpecifyKind(v, DateTimeKind.Utc)) { }
    }
}
