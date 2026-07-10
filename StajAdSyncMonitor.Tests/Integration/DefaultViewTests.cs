using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using StajAdSyncMonitor.Data.Models;

namespace StajAdSyncMonitor.Tests.Integration;

/// <summary>
/// Integration test that exercises the real HTTP pipeline (Program.cs,
/// middleware, controller, repository) against the actual configured
/// database — not an in-memory substitute. Requires the local SQL Server
/// instance (AdSync database) to be reachable, same as running the app
/// normally via `dotnet run`.
/// </summary>
public class DefaultViewTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public DefaultViewTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetAdUsers_NoQueryParameters_ReturnsSuccessWithPagedShape()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/v1/adusers");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadFromJsonAsync<PagedResult<ADUserDtoShape>>();
        Assert.NotNull(body);
        // Backend defaults: page 1, pageSize 25 unless overridden.
        Assert.Equal(1, body!.Page);
        Assert.True(body.PageSize > 0);
        // TotalCount should reflect however many "New" records currently
        // exist in the connected database — we don't assert an exact
        // number since the dataset can change, just that the shape and
        // status code are correct end-to-end.
        Assert.True(body.TotalCount >= 0);
    }

    [Fact]
    public async Task GetAdUsers_NoStatusParameter_ReturnsAllStatuses()
    {
        // The backend itself applies no default status filter — "New" is a
        // frontend-only default (FilterBar always sends status=New on first
        // load and on Reset). This test documents the backend's actual
        // contract: omitting the parameter returns every status.
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/v1/adusers?pageSize=200");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadFromJsonAsync<PagedResult<ADUserDtoShape>>();
        Assert.NotNull(body);
        var distinctStatuses = body!.Items.Select(i => i.Status).Distinct().ToList();
        // Expect more than one status present, confirming no server-side filtering occurred.
        Assert.True(distinctStatuses.Count > 1, "Expected multiple distinct statuses when no filter is applied.");
    }

    [Fact]
    public async Task GetAdUsers_StatusNewExplicitlyRequested_ReturnsOnlyNewRecords()
    {
        // Mirrors what the frontend actually sends by default (FilterBar's
        // initial state and Reset both set status=New explicitly).
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/v1/adusers?status=New&pageSize=200");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadFromJsonAsync<PagedResult<ADUserDtoShape>>();
        Assert.NotNull(body);
        Assert.All(body!.Items, item => Assert.Equal("New", item.Status));
    }
    /// <summary>
    /// Minimal shape matching the fields we assert on from the DTO response.
    /// Kept intentionally small rather than referencing the real ADUserDto
    /// to avoid a hard dependency on the Api project's exact DTO shape here.
    /// </summary>
    private class ADUserDtoShape
    {
        public string? Status { get; set; }
    }
}