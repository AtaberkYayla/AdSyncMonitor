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

        if (!string.IsNullOrWhiteSpace(queryParams.Status) &&
    !string.Equals(queryParams.Status, "All", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(u => u.Status == queryParams.Status);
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
                (u.DisplayName != null && u.DisplayName.Contains(term)));
        }

        var sortBy = AllowedSortFields.Contains(queryParams.SortBy ?? string.Empty)
            ? queryParams.SortBy!
            : "CreateTime";
        var descending = !string.Equals(queryParams.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        query = sortBy switch
        {
            "EmployeeNumber" => descending
                ? query.OrderByDescending(u => u.EmployeeNumber)
                : query.OrderBy(u => u.EmployeeNumber),
            "Name" => descending
                ? query.OrderByDescending(u => u.Name)
                : query.OrderBy(u => u.Name),
            "SurName" => descending
                ? query.OrderByDescending(u => u.SurName)
                : query.OrderBy(u => u.SurName),
            "City" => descending
                ? query.OrderByDescending(u => u.City)
                : query.OrderBy(u => u.City),
            "Department" => descending
                ? query.OrderByDescending(u => u.Department)
                : query.OrderBy(u => u.Department),
            "Title" => descending
                ? query.OrderByDescending(u => u.Title)
                : query.OrderBy(u => u.Title),
            "Company" => descending
                ? query.OrderByDescending(u => u.Company)
                : query.OrderBy(u => u.Company),
            "Office" => descending
                ? query.OrderByDescending(u => u.Office)
                : query.OrderBy(u => u.Office),
            "Manager" => descending
                ? query.OrderByDescending(u => u.Manager)
                : query.OrderBy(u => u.Manager),
            // Status uses a custom process-order rank instead of alphabetical,
            // so "ascending" means New -> Completed -> Error (workflow order)
            "Status" => descending
                ? query.OrderByDescending(u => u.Status == "New" ? 1 : u.Status == "Completed" ? 2 : u.Status == "Error" ? 3 : 4)
                : query.OrderBy(u => u.Status == "New" ? 1 : u.Status == "Completed" ? 2 : u.Status == "Error" ? 3 : 4),
            _ => descending
                ? query.OrderByDescending(u => u.CreateTime)
                : query.OrderBy(u => u.CreateTime)
        };

        var totalCount = await query.CountAsync(cancellationToken);

        var page = queryParams.Page < 1 ? 1 : queryParams.Page;
        var pageSize = queryParams.PageSize is < 1 or > 200 ? 25 : queryParams.PageSize;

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
}