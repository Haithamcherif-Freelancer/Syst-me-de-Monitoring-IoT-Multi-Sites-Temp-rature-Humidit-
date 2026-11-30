namespace IoTMonitoring.Api.Models;

public class SensorReading
{
    public int Id { get; set; }
    public int LocationId { get; set; }
    public Location? Location { get; set; }
    public double Temperature { get; set; }
    public double Humidity { get; set; }
    public double SourceLat { get; set; }
    public double SourceLon { get; set; }
    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
}
