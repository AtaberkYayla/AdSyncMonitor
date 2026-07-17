using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;

namespace StajAdSyncMonitor.Data.Repositories;

public class ADUserRepository : IADUserRepository
{
    private static readonly HashSet<string> AllowedSortFields =
     new(StringComparer.OrdinalIgnoreCase)
     {
        "CreateTime", "EmployeeNumber", "Name", "SurName", "Status",
        "City", "Department", "Title", "Company", "Office", "Manager"
     };

    private const int MaxSortLevels = 3;

    private readonly AdSyncDbContext _db;

    public ADUserRepository(AdSyncDbContext db)
    {
        _db = db;
    }

    public async Task<PagedResult<ADUser>> GetAsync(
        ADUserQueryParameters queryParams,
        CancellationToken cancellationToken = default)
    {
        var query = _db.ADUsers.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(queryParams.Status))
        {
            var statusFilter = queryParams.Status.Trim();
            var isAllStatusValue = string.Equals(statusFilter, "All", StringComparison.OrdinalIgnoreCase)
                || string.Equals(statusFilter, "All States", StringComparison.OrdinalIgnoreCase)
                || string.Equals(statusFilter, "All statuses", StringComparison.OrdinalIgnoreCase)
                || string.Equals(statusFilter, "All status", StringComparison.OrdinalIgnoreCase);

            if (!isAllStatusValue)
            {
                query = query.Where(u => u.Status == statusFilter);
            }
        }


        if (queryParams.CreateTimeFrom.HasValue)
        {
            query = query.Where(u => u.CreateTime >= queryParams.CreateTimeFrom.Value);
        }

        if (queryParams.CreateTimeTo.HasValue)
        {
            query = query.Where(u => u.CreateTime <= queryParams.CreateTimeTo.Value);
        }

        if (!string.IsNullOrWhiteSpace(queryParams.ActionType))
        {
            query = query.Where(u => u.ActionType == queryParams.ActionType);
        }

        if (!string.IsNullOrWhiteSpace(queryParams.Name))
        {
            query = query.Where(u => u.Name.Contains(queryParams.Name));
        }

        if (!string.IsNullOrWhiteSpace(queryParams.SurName))
        {
            query = query.Where(u => u.SurName.Contains(queryParams.SurName));
        }
        if (!string.IsNullOrWhiteSpace(queryParams.EmployeeNumber))
        {
            query = query.Where(u => u.EmployeeNumber.Contains(queryParams.EmployeeNumber));
        }
        if (!string.IsNullOrWhiteSpace(queryParams.Search))
        {
            var term = queryParams.Search;
            query = query.Where(u =>
                u.Name.Contains(term) ||
                u.SurName.Contains(term) ||
                u.City.Contains(term) ||
                u.Office.Contains(term) ||
                u.Company.Contains(term) ||
                u.Department.Contains(term) ||
                u.Title.Contains(term) ||
                u.Manager.Contains(term) ||
                u.EmployeeNumber.Contains(term) ||
                u.MobilePhone.Contains(term) ||
                u.ManagerEmployeeNumber.Contains(term) ||
                u.State.Contains(term) ||
                u.Country.Contains(term) ||
                (u.DisplayName != null && u.DisplayName.Contains(term)));
        }

        var sortLevels = ParseSortLevels(queryParams);
        query = ApplySort(query, sortLevels);

        var totalCount = await query.CountAsync(cancellationToken);

        var page = queryParams.Page < 1 ? 1 : queryParams.Page;
        var pageSize = queryParams.PageSize is < 1 or > 100 ? 30 : queryParams.PageSize;

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<ADUser>
        {
            Items = items,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount
        };
    }

    /// <summary>
    /// Parses the multi-level "Sort" parameter (e.g. "CreateTime:desc,Name:asc")
    /// into a validated list of (field, descending) pairs. Falls back to the
    /// legacy single-field SortBy/SortDirection when Sort is not provided.
    /// Invalid fields are skipped; at most MaxSortLevels are honored.
    /// </summary>
    private static List<(string Field, bool Descending)> ParseSortLevels(ADUserQueryParameters queryParams)
    {
        var levels = new List<(string Field, bool Descending)>();

        if (!string.IsNullOrWhiteSpace(queryParams.Sort))
        {
            var parts = queryParams.Sort.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

            foreach (var part in parts)
            {
                if (levels.Count >= MaxSortLevels)
                {
                    break;
                }

                var pieces = part.Split(':', StringSplitOptions.TrimEntries);
                var field = pieces[0];

                if (!AllowedSortFields.Contains(field))
                {
                    continue;
                }

                var descending = pieces.Length < 2 ||
                    !string.Equals(pieces[1], "asc", StringComparison.OrdinalIgnoreCase);

                // Skip duplicate fields (keep the first occurrence's position)
                if (levels.Any(l => string.Equals(l.Field, field, StringComparison.OrdinalIgnoreCase)))
                {
                    continue;
                }

                levels.Add((field, descending));
            }
        }

        if (levels.Count == 0)
        {
            var sortBy = AllowedSortFields.Contains(queryParams.SortBy ?? string.Empty)
                ? queryParams.SortBy!
                : "CreateTime";
            var descending = !string.Equals(queryParams.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);
            levels.Add((sortBy, descending));
        }

        return levels;
    }

    private static IQueryable<ADUser> ApplySort(IQueryable<ADUser> query, List<(string Field, bool Descending)> levels)
    {
        IOrderedQueryable<ADUser>? ordered = null;

        foreach (var (field, descending) in levels)
        {
            ordered = ordered is null
                ? ApplyPrimarySort(query, field, descending)
                : ApplyThenSort(ordered, field, descending);
        }

        return ordered ?? query.OrderByDescending(u => u.CreateTime);
    }

    private static IOrderedQueryable<ADUser> ApplyPrimarySort(IQueryable<ADUser> query, string field, bool descending) =>
        field switch
        {
            "EmployeeNumber" => descending ? query.OrderByDescending(u => u.EmployeeNumber) : query.OrderBy(u => u.EmployeeNumber),
            "Name" => descending ? query.OrderByDescending(u => u.Name) : query.OrderBy(u => u.Name),
            "SurName" => descending ? query.OrderByDescending(u => u.SurName) : query.OrderBy(u => u.SurName),
            "City" => descending ? query.OrderByDescending(u => u.City) : query.OrderBy(u => u.City),
            "Department" => descending ? query.OrderByDescending(u => u.Department) : query.OrderBy(u => u.Department),
            "Title" => descending ? query.OrderByDescending(u => u.Title) : query.OrderBy(u => u.Title),
            "Company" => descending ? query.OrderByDescending(u => u.Company) : query.OrderBy(u => u.Company),
            "Office" => descending ? query.OrderByDescending(u => u.Office) : query.OrderBy(u => u.Office),
            "Manager" => descending ? query.OrderByDescending(u => u.Manager) : query.OrderBy(u => u.Manager),
            "Status" => descending
                 ? query.OrderByDescending(u => u.Status == "New" ? 1 : u.Status == "Completed" ? 2 : u.Status == "Invalid" ? 3 : u.Status == "Error" ? 4 : 5)
                 : query.OrderBy(u => u.Status == "New" ? 1 : u.Status == "Completed" ? 2 : u.Status == "Invalid" ? 3 : u.Status == "Error" ? 4 : 5),
            _ => descending ? query.OrderByDescending(u => u.CreateTime) : query.OrderBy(u => u.CreateTime)
        };

    private static IOrderedQueryable<ADUser> ApplyThenSort(IOrderedQueryable<ADUser> query, string field, bool descending) =>
        field switch
        {
            "EmployeeNumber" => descending ? query.ThenByDescending(u => u.EmployeeNumber) : query.ThenBy(u => u.EmployeeNumber),
            "Name" => descending ? query.ThenByDescending(u => u.Name) : query.ThenBy(u => u.Name),
            "SurName" => descending ? query.ThenByDescending(u => u.SurName) : query.ThenBy(u => u.SurName),
            "City" => descending ? query.ThenByDescending(u => u.City) : query.ThenBy(u => u.City),
            "Department" => descending ? query.ThenByDescending(u => u.Department) : query.ThenBy(u => u.Department),
            "Title" => descending ? query.ThenByDescending(u => u.Title) : query.ThenBy(u => u.Title),
            "Company" => descending ? query.ThenByDescending(u => u.Company) : query.ThenBy(u => u.Company),
            "Office" => descending ? query.ThenByDescending(u => u.Office) : query.ThenBy(u => u.Office),
            "Manager" => descending ? query.ThenByDescending(u => u.Manager) : query.ThenBy(u => u.Manager),
            "Status" => descending
                 ? query.ThenByDescending(u => u.Status == "New" ? 1 : u.Status == "Completed" ? 2 : u.Status == "Invalid" ? 3 : u.Status == "Error" ? 4 : 5)
                 : query.ThenBy(u => u.Status == "New" ? 1 : u.Status == "Completed" ? 2 : u.Status == "Invalid" ? 3 : u.Status == "Error" ? 4 : 5),
            _ => descending ? query.ThenByDescending(u => u.CreateTime) : query.ThenBy(u => u.CreateTime)
        };
}