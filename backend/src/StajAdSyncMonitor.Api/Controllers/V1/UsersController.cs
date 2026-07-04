using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Api.Models;
using StajAdSyncMonitor.Data;

namespace StajAdSyncMonitor.Api.Controllers.V1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/users")]
public class UsersController : ControllerBase
{
    private readonly AdSyncDbContext _db;

    public UsersController(AdSyncDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// GET /api/v1/users?status=Active&amp;actionType=A&amp;search=John&amp;page=1&amp;pageSize=25
    /// All filters are optional and combine with AND when supplied together.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<PagedResult<UserResponse>>> GetUsers(
        [FromQuery] UserQueryParameters query,
        CancellationToken cancellationToken)
    {
        var usersQuery = _db.ADUsers.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Status))
        {
            usersQuery = usersQuery.Where(u => u.Status == query.Status);
        }

        if (!string.IsNullOrWhiteSpace(query.ActionType))
        {
            usersQuery = usersQuery.Where(u => u.ActionType == query.ActionType);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var search = query.Search.Trim();
            usersQuery = usersQuery.Where(u =>
                EF.Functions.Like(u.Name, $"%{search}%") ||
                EF.Functions.Like(u.SurName, $"%{search}%"));
        }

        // Most recently synced/changed users first.
        usersQuery = usersQuery.OrderByDescending(u => u.UpdateTime);

        var totalCount = await usersQuery.CountAsync(cancellationToken);

        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize is < 1 or > 200 ? 25 : query.PageSize;

        var items = await usersQuery
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UserResponse
            {
                Id = u.Id,
                Name = u.Name,
                SurName = u.SurName,
                DisplayName = u.DisplayName,
                Department = u.Department,
                Title = u.Title,
                Office = u.Office,
                Company = u.Company,
                Status = u.Status,
                ActionType = u.ActionType,
                UpdateTime = u.UpdateTime
            })
            .ToListAsync(cancellationToken);

        return Ok(new PagedResult<UserResponse>
        {
            Items = items,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount
        });
    }
}