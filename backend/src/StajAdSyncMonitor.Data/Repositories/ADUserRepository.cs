using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;

namespace StajAdSyncMonitor.Data.Repositories;

public class ADUserRepository : IADUserRepository
{

    private static readonly HashSet<string> AllowedSortFields =
        new(StringComparer.OrdinalIgnoreCase) { "CreateTime", "EmployeeNumber" };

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

        query = query.Where(u => u.Status == "New");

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

        var sortBy = AllowedSortFields.Contains(queryParams.SortBy ?? string.Empty)
            ? queryParams.SortBy!
            : "CreateTime";
        var descending = !string.Equals(queryParams.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        query = sortBy switch
        {
            "EmployeeNumber" => descending
                ? query.OrderByDescending(u => u.EmployeeNumber)
                : query.OrderBy(u => u.EmployeeNumber),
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