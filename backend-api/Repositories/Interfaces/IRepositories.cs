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

public interface ISensorReadingRepository : IRepository<SensorReading>
{
    Task<IEnumerable<SensorReading>> GetByLocationAndPeriodAsync(int locationId, DateTime fromUtc, DateTime toUtc);
    Task<SensorReading?> GetLatestByLocationAsync(int locationId);
}

public interface IAlertRepository : IRepository<Alert>
{
    Task<IEnumerable<Alert>> GetAlertsAsync(int? locationId, bool? isRead);
}
