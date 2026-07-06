using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;

namespace StajAdSyncMonitor.Data.Repositories;

public interface IADUserRepository
{
    Task<PagedResult<ADUser>> GetAsync(
        ADUserQueryParameters queryParams,
        CancellationToken cancellationToken = default);
}