using System.Linq.Expressions;
using IoTMonitoring.Api.Data;
using IoTMonitoring.Api.Models;
using IoTMonitoring.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace IoTMonitoring.Api.Repositories.Implementations;

public class Repository<T> : IRepository<T> where T : class
{
    protected readonly AppDbContext Context;
    protected readonly DbSet<T> DbSet;

    public Repository(AppDbContext context)
    {
        Context = context;
        DbSet = context.Set<T>();
    }

    public async Task<IEnumerable<T>> GetAllAsync() => await DbSet.ToListAsync();
    public async Task<T?> GetByIdAsync(int id) => await DbSet.FindAsync(id);
    public async Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate) => await DbSet.Where(predicate).ToListAsync();
    public async Task AddAsync(T entity) => await DbSet.AddAsync(entity);
    public void Update(T entity) => DbSet.Update(entity);
    public void Remove(T entity) => DbSet.Remove(entity);
    public async Task SaveChangesAsync() => await Context.SaveChangesAsync();
}

public class LocationRepository : Repository<Location>, ILocationRepository
{
    public LocationRepository(AppDbContext context) : base(context) { }
}

public class SensorReadingRepository : Repository<SensorReading>, ISensorReadingRepository
{
    public SensorReadingRepository(AppDbContext context) : base(context) { }

    public async Task<IEnumerable<SensorReading>> GetByLocationAndPeriodAsync(int locationId, DateTime fromUtc, DateTime toUtc) =>
        await DbSet.Where(r => r.LocationId == locationId && r.RecordedAt >= fromUtc && r.RecordedAt <= toUtc)
                   .OrderBy(r => r.RecordedAt)
                   .ToListAsync();

    public async Task<PeriodAggregate> GetAggregateAsync(int locationId, DateTime fromUtc, DateTime toUtc) =>
        await DbSet.AsNoTracking()
            .Where(r => r.LocationId == locationId && r.RecordedAt >= fromUtc && r.RecordedAt <= toUtc)
            .GroupBy(r => r.LocationId)
            .Select(g => new PeriodAggregate
            {
                Count = g.Count(),
                MinTemp = g.Min(r => r.Temperature),
                MaxTemp = g.Max(r => r.Temperature),
                AvgTemp = g.Average(r => r.Temperature),
                MinHum = g.Min(r => r.Humidity),
                MaxHum = g.Max(r => r.Humidity),
                AvgHum = g.Average(r => r.Humidity)
            })
            .FirstOrDefaultAsync() ?? new PeriodAggregate();

    public async Task<IReadOnlyList<HistoryBucket>> GetHistoryBucketsAsync(int locationId, DateTime fromUtc, DateTime toUtc, int bucketMinutes)
    {
        var rows = await DbSet.AsNoTracking()
            .Where(r => r.LocationId == locationId && r.RecordedAt >= fromUtc && r.RecordedAt <= toUtc)
            .GroupBy(r => EF.Functions.DateDiffMinute(fromUtc, r.RecordedAt) / bucketMinutes)
            .Select(g => new
            {
                Bucket = g.Key,
                Temperature = g.Average(r => r.Temperature),
                Humidity = g.Average(r => r.Humidity),
                Count = g.Count()
            })
            .OrderBy(x => x.Bucket)
            .ToListAsync();

        return rows.Select(x => new HistoryBucket
        {
            Time = fromUtc.AddMinutes((double)x.Bucket * bucketMinutes),
            Temperature = Math.Round(x.Temperature, 2),
            Humidity = Math.Round(x.Humidity, 2),
            Count = x.Count
        }).ToList();
    }

    public async Task<IReadOnlyList<SensorReading>> GetRecentByLocationAsync(int locationId, DateTime fromUtc, DateTime toUtc, int max)
    {
        var rows = await DbSet.AsNoTracking()
            .Where(r => r.LocationId == locationId && r.RecordedAt >= fromUtc && r.RecordedAt <= toUtc)
            .OrderByDescending(r => r.RecordedAt)
            .Take(max)
            .ToListAsync();
        rows.Reverse();
        return rows;
    }

    public async Task<SensorReading?> GetLatestByLocationAsync(int locationId) =>
        await DbSet.Where(r => r.LocationId == locationId)
                   .OrderByDescending(r => r.RecordedAt)
                   .FirstOrDefaultAsync();
}

public class AlertRepository : Repository<Alert>, IAlertRepository
{
    public AlertRepository(AppDbContext context) : base(context) { }

    public async Task<IEnumerable<Alert>> GetAlertsAsync(int? locationId, bool? isRead)
    {
        var query = DbSet.Include(a => a.Location).AsQueryable();
        if (locationId.HasValue) query = query.Where(a => a.LocationId == locationId.Value);
        if (isRead.HasValue) query = query.Where(a => a.IsRead == isRead.Value);
        return await query.OrderByDescending(a => a.CreatedAt).ToListAsync();
    }
}
