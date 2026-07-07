namespace StajAdSyncMonitor.Data.Models;

public class ADUserQueryParameters
{
    // Filtering
    public string? Name { get; set; }
    public string? SurName { get; set; }
    public string? Search { get; set; }
    public DateTimeOffset? CreateTimeFrom { get; set; }
    public DateTimeOffset? CreateTimeTo { get; set; }
    public string? ActionType { get; set; }
    public string? Status { get; set; }

    // Sorting
    public string? SortBy { get; set; } = "CreateTime";
    public string? SortDirection { get; set; } = "desc";

    // Pagination
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 25;
}