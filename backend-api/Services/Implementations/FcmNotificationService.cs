using FirebaseAdmin;
using FirebaseAdmin.Messaging;
using Google.Apis.Auth.OAuth2;
using IoTMonitoring.Api.Models;
using IoTMonitoring.Api.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace IoTMonitoring.Api.Services.Implementations;

public class FcmNotificationService : IFcmNotificationService
{
    private static readonly object InitLock = new();
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ILogger<FcmNotificationService> _logger;
    private readonly bool _enabled;

    public FcmNotificationService(UserManager<ApplicationUser> userManager, IConfiguration config,
        IWebHostEnvironment env, ILogger<FcmNotificationService> logger)
    {
        _userManager = userManager;
        _logger = logger;
        _enabled = EnsureFirebaseApp(config, env);
    }

    /// <summary>Initialises FirebaseApp once from the service-account JSON (Firebase:CredentialsPath).</summary>
    private bool EnsureFirebaseApp(IConfiguration config, IWebHostEnvironment env)
    {
        if (FirebaseApp.DefaultInstance is not null) return true;

        var path = config["Firebase:CredentialsPath"];
        if (string.IsNullOrWhiteSpace(path)) return false;
        if (!Path.IsPathRooted(path)) path = Path.Combine(env.ContentRootPath, path);
        if (!File.Exists(path))
        {
            _logger.LogDebug("Firebase credentials file not found at {Path}. Push notifications are disabled.", path);
            return false;
        }

        lock (InitLock)
        {
            if (FirebaseApp.DefaultInstance is null)
            {
                FirebaseApp.Create(new AppOptions
                {
                    Credential = CredentialFactory.FromFile<ServiceAccountCredential>(path).ToGoogleCredential()
                });
            }
        }
        return true;
    }

    public async Task SendAlertAsync(Alert alert, Location location)
    {
        if (!_enabled)
        {
            _logger.LogInformation("FCM disabled - alert {AlertId} not pushed.", alert.Id);
            return;
        }

        var tokens = await _userManager.Users
            .Where(u => u.FcmDeviceToken != null && u.FcmDeviceToken != "")
            .Select(u => u.FcmDeviceToken!)
            .Distinct()
            .ToListAsync();
        if (tokens.Count == 0) return;

        var metricLabel = alert.Metric == AlertMetric.Temp ? "Température" : "Humidité";
        var unit = alert.Metric == AlertMetric.Temp ? "°C" : "%";
        var direction = alert.Value > alert.Threshold ? "au-dessus du max" : "en dessous du min";

        var message = new MulticastMessage
        {
            Tokens = tokens,
            Notification = new Notification
            {
                Title = $"Alerte {metricLabel} - {location.Name}",
                Body = $"{metricLabel} {alert.Value}{unit} {direction} ({alert.Threshold}{unit})"
            },
            Data = new Dictionary<string, string>
            {
                ["alertId"] = alert.Id.ToString(),
                ["locationId"] = location.Id.ToString(),
                ["site"] = location.Name,
                ["metric"] = alert.Metric.ToString(),
                ["value"] = alert.Value.ToString(System.Globalization.CultureInfo.InvariantCulture),
                ["threshold"] = alert.Threshold.ToString(System.Globalization.CultureInfo.InvariantCulture)
            },
            Android = new AndroidConfig { Priority = Priority.High }
        };

        var response = await FirebaseMessaging.DefaultInstance.SendEachForMulticastAsync(message);
        _logger.LogInformation("FCM alert {AlertId}: {Success} sent, {Failure} failed.", alert.Id, response.SuccessCount, response.FailureCount);
    }
}
