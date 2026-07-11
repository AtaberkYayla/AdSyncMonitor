using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Data;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;
using StajAdSyncMonitor.Data.Repositories;

namespace StajAdSyncMonitor.Tests.Unit.Repository;

public class ADUserRepositoryFilteringTests
{
    private static AdSyncDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AdSyncDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AdSyncDbContext(options);
    }

    /// <summary>
    /// Minimal valid ADUser builder for repository tests. Only sets the
    /// fields relevant to filtering; other required (non-nullable) fields
    /// get harmless placeholder values.
    /// </summary>
    private static ADUser BuildUser(
        string name = "Test",
        string surName = "User",
        string city = "Istanbul",
        string status = "New",
        string actionType = "I",
        DateTimeOffset? createTime = null,
        string? displayName = null)
    {
        return new ADUser
        {
            Name = name,
            NameTercih = name.ToLowerInvariant(),
            SurName = surName,
            SurNameTercih = surName.ToLowerInvariant(),
            City = city,
            Office = "Office",
            Company = "Company",
            Department = "Department",
            State = "State",
            Title = "Title",
            MobilePhone = "+90 5550000000",
            EmployeeNumber = Guid.NewGuid().ToString("N")[..8],
            ManagerEmployeeNumber = "00000",
            Country = "TR",
            Manager = "Manager",
            CreateTime = createTime ?? DateTimeOffset.UtcNow,
            Status = status,
            ActionType = actionType,
            DisplayName = displayName,
        };
    }

    [Fact]
    public async Task GetAsync_NoFilters_ReturnsAllUsers()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Ahmet"),
            BuildUser(name: "Ayse"),
            BuildUser(name: "Mehmet"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { PageSize = 50 });

        Assert.Equal(3, result.TotalCount);
    }

    [Fact]
    public async Task GetAsync_StatusFilter_ReturnsOnlyMatchingStatus()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Ahmet", status: "New"),
            BuildUser(name: "Ayse", status: "Completed"),
            BuildUser(name: "Mehmet", status: "New"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { Status = "New", PageSize = 50 });

        Assert.Equal(2, result.TotalCount);
        Assert.All(result.Items, u => Assert.Equal("New", u.Status));
    }

    [Theory]
    [InlineData("All")]
    [InlineData("all")]
    [InlineData("All States")]
    [InlineData("All statuses")]
    [InlineData(null)]
    [InlineData("")]
    public async Task GetAsync_StatusAllOrEmpty_ReturnsEveryStatus(string? status)
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Ahmet", status: "New"),
            BuildUser(name: "Ayse", status: "Completed"),
            BuildUser(name: "Mehmet", status: "Error"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { Status = status, PageSize = 50 });

        Assert.Equal(3, result.TotalCount);
    }

    [Fact]
    public async Task GetAsync_NameFilter_ReturnsUsersWhoseNameContainsTerm()
    {
        // Note: EF Core's InMemory provider evaluates Contains() using
        // ordinal (case-sensitive) string comparison, unlike SQL Server's
        // default collation (case-insensitive). Keep casing consistent
        // in these tests; do not use them to assert case-insensitivity —
        // that behavior can only be verified against the real database.
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Ahmet Can"),
            BuildUser(name: "Ahmet"),
            BuildUser(name: "Mehmet"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { Name = "Ahmet", PageSize = 50 });

        Assert.Equal(2, result.TotalCount);
        Assert.All(result.Items, u => Assert.Contains("Ahmet", u.Name));
    }

    [Fact]
    public async Task GetAsync_SurNameFilter_ReturnsUsersWhoseSurNameContainsTerm()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(surName: "Demir"),
            BuildUser(surName: "Demiroglu"),
            BuildUser(surName: "Yilmaz"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { SurName = "Demir", PageSize = 50 });

        Assert.Equal(2, result.TotalCount);
    }

    [Fact]
    public async Task GetAsync_SearchFilter_MatchesAcrossMultipleFields()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Ahmet", city: "Izmir"),      // matches via Name
            BuildUser(name: "Mehmet", city: "Izmir"),     // matches via City
            BuildUser(name: "Ayse", city: "Ankara"));     // matches neither
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { Search = "Izmir", PageSize = 50 });

        Assert.Equal(2, result.TotalCount);
    }

    [Fact]
    public async Task GetAsync_SearchFilter_NoMatch_ReturnsEmptyResult()
    {
        await using var db = CreateContext();
        db.ADUsers.Add(BuildUser(name: "Ahmet", city: "Izmir"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { Search = "Amsterdam", PageSize = 50 });

        Assert.Equal(0, result.TotalCount);
        Assert.Empty(result.Items);
    }

    [Fact]
    public async Task GetAsync_ActionTypeFilter_ReturnsExactMatchOnly()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Ahmet", actionType: "I"),
            BuildUser(name: "Ayse", actionType: "D"),
            BuildUser(name: "Mehmet", actionType: "M"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { ActionType = "D", PageSize = 50 });

        Assert.Equal(1, result.TotalCount);
        Assert.Equal("Ayse", result.Items.Single().Name);
    }

    [Fact]
    public async Task GetAsync_CreateTimeFrom_ExcludesRecordsBeforeThatDate()
    {
        var cutoff = new DateTimeOffset(2026, 6, 1, 0, 0, 0, TimeSpan.Zero);
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Old", createTime: cutoff.AddDays(-10)),
            BuildUser(name: "New", createTime: cutoff.AddDays(10)));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { CreateTimeFrom = cutoff, PageSize = 50 });

        Assert.Equal(1, result.TotalCount);
        Assert.Equal("New", result.Items.Single().Name);
    }

    [Fact]
    public async Task GetAsync_CreateTimeTo_ExcludesRecordsAfterThatDate()
    {
        var cutoff = new DateTimeOffset(2026, 6, 1, 0, 0, 0, TimeSpan.Zero);
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Old", createTime: cutoff.AddDays(-10)),
            BuildUser(name: "New", createTime: cutoff.AddDays(10)));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { CreateTimeTo = cutoff, PageSize = 50 });

        Assert.Equal(1, result.TotalCount);
        Assert.Equal("Old", result.Items.Single().Name);
    }

    [Fact]
    public async Task GetAsync_CreateTimeRange_ReturnsOnlyRecordsInsideRange()
    {
        var from = new DateTimeOffset(2026, 6, 1, 0, 0, 0, TimeSpan.Zero);
        var to = new DateTimeOffset(2026, 6, 30, 0, 0, 0, TimeSpan.Zero);
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "TooEarly", createTime: from.AddDays(-5)),
            BuildUser(name: "InRange", createTime: from.AddDays(10)),
            BuildUser(name: "TooLate", createTime: to.AddDays(5)));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            CreateTimeFrom = from,
            CreateTimeTo = to,
            PageSize = 50,
        });

        Assert.Equal(1, result.TotalCount);
        Assert.Equal("InRange", result.Items.Single().Name);
    }

    [Fact]
    public async Task GetAsync_CombinedFilters_ApplyWithAndLogic()
    {
        var cutoff = new DateTimeOffset(2026, 6, 1, 0, 0, 0, TimeSpan.Zero);
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            // Matches name AND actionType AND date -> should be returned
            BuildUser(name: "Ahmet Yilmaz", actionType: "I", createTime: cutoff.AddDays(5)),
            // Matches name but wrong actionType -> excluded
            BuildUser(name: "Ahmet Demir", actionType: "D", createTime: cutoff.AddDays(5)),
            // Matches name and actionType but too early -> excluded
            BuildUser(name: "Ahmet Kaya", actionType: "I", createTime: cutoff.AddDays(-5)));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            Name = "Ahmet",
            ActionType = "I",
            CreateTimeFrom = cutoff,
            PageSize = 50,
        });

        Assert.Equal(1, result.TotalCount);
        Assert.Equal("Ahmet Yilmaz", result.Items.Single().Name);
    }
}