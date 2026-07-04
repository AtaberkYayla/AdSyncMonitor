namespace StajAdSyncMonitor.Api.Models;

public class UserResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SurName { get; set; } = string.Empty;
    public string? DisplayName { get; set; }
    public string Department { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Office { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public string? Status { get; set; }
    public string ActionType { get; set; } = string.Empty;
    public DateTimeOffset? UpdateTime { get; set; }
}