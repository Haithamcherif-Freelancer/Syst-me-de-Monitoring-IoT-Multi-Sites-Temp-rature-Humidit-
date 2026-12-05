using System.Linq.Expressions;
using IoTMonitoring.Api.Models;

namespace IoTMonitoring.Api.Repositories.Interfaces;

public interface IRepository<T> where T : class
{
    Task<IEnumerable<T>> GetAllAsync();
    Task<T?> GetByIdAsync(int id);
    Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate);
    Task AddAsync(T entity);
    void Update(T entity);
    void Remove(T entity);
    Task SaveChangesAsync();
}

public interface ILocationRepository : IRepository<Location>
{
}

public class PeriodAggregate
{
    public int Count { get; init; }
    public double? MinTemp { get; init; }
    public double? MaxTemp { get; init; }
    public double? AvgTemp { get; init; }
    public double? MinHum { get; init; }
    public double? MaxHum { get; init; }
    public double? AvgHum { get; init; }
}

public class HistoryBucket
{
    public DateTime Time { get; init; }
    public double Temperature { get; init; }
    public double Humidity { get; init; }
    public int Count { get; init; }
}

public interface ISensorReadingRepository : IRepository<SensorReading>
{
    /// <summary>Min / Max / Avg computed by SQL Server (no rows loaded in memory).</summary>
    Task<PeriodAggregate> GetAggregateAsync(int locationId, DateTime fromUtc, DateTime toUtc);
    /// <summary>History averaged per time bucket, computed by SQL Server.</summary>
    Task<IReadOnlyList<HistoryBucket>> GetHistoryBucketsAsync(int locationId, DateTime fromUtc, DateTime toUtc, int bucketMinutes);

    Task<IEnumerable<SensorReading>> GetByLocationAndPeriodAsync(int locationId, DateTime fromUtc, DateTime toUtc);
    Task<SensorReading?> GetLatestByLocationAsync(int locationId);
    /// <summary>The most recent readings of the period (at most max), returned oldest first.</summary>
    Task<IReadOnlyList<SensorReading>> GetRecentByLocationAsync(int locationId, DateTime fromUtc, DateTime toUtc, int max);
}

public interface IAlertRepository : IRepository<Alert>
{
    Task<IEnumerable<Alert>> GetAlertsAsync(int? locationId, bool? isRead);
}
