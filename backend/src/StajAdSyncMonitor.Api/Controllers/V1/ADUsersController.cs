using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using StajAdSyncMonitor.Api.Mapping;
using StajAdSyncMonitor.Api.Models;
using StajAdSyncMonitor.Data.Models;
using StajAdSyncMonitor.Data.Repositories;

namespace StajAdSyncMonitor.Api.Controllers.V1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/adusers")]
public class ADUsersController : ControllerBase
{
    private readonly IADUserRepository _repository;

    public ADUsersController(IADUserRepository repository)
    {
        _repository = repository;
    }


    [HttpGet]
    public async Task<ActionResult<PagedResult<ADUserDto>>> GetAdUsers(
        [FromQuery] ADUserQueryParameters queryParams,
        CancellationToken cancellationToken)
    {
        var result = await _repository.GetAsync(queryParams, cancellationToken);

        var dtoResult = new PagedResult<ADUserDto>
        {
            Items = result.Items.Select(u => u.ToDto()).ToList(),
            Page = result.Page,
            PageSize = result.PageSize,
            TotalCount = result.TotalCount
        };

        return Ok(dtoResult);
    }
}