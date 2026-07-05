namespace StajAdSyncMonitor.Api.Models;

public class ADUserDto
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public string? SurName { get; set; }
    public string? DisplayName { get; set; }
    public string? Department { get; set; }
    public string? Title { get; set; }
    public string? Office { get; set; }
    public string? Company { get; set; }
    public string? EmployeeNumber { get; set; }
    public string? Manager { get; set; }
    public string ActionType { get; set; } = string.Empty;
    public string? Status { get; set; }
    public DateTimeOffset? CreateTime { get; set; }
    public DateTimeOffset? UpdateTime { get; set; }
}