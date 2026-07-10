namespace StajAdSyncMonitor.Data.Models;

public class ADUserQueryParameters
{
    // Filtering
    public string? Name { get; set; }
    public string? SurName { get; set; }
    public string? EmployeeNumber { get; set; }
    public string? Search { get; set; }
    public DateTimeOffset? CreateTimeFrom { get; set; }
    public DateTimeOffset? CreateTimeTo { get; set; }
    public string? ActionType { get; set; }
    public string? Status { get; set; }

    // Sorting (legacy single-field — kept for backward compatibility)
    public string? SortBy { get; set; } = "CreateTime";
    public string? SortDirection { get; set; } = "desc";

    // Sorting (multi-level) — comma-separated "Field:direction" pairs,
    // e.g. "CreateTime:desc,Name:asc". Takes priority over SortBy/SortDirection
    // when present. Max 3 levels are honored; extras are ignored.
    public string? Sort { get; set; }

    // Pagination
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 25;
}