namespace IoTMonitoring.Api.Models;

public enum AlertMetric
{
    Temp,
    Hum
}

public class Alert
{
    public int Id { get; set; }
    public int LocationId { get; set; }
    public Location? Location { get; set; }
    public int SensorReadingId { get; set; }
    public SensorReading? SensorReading { get; set; }
    public AlertMetric Metric { get; set; }
    public double Value { get; set; }
    public double Threshold { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsRead { get; set; }
}
