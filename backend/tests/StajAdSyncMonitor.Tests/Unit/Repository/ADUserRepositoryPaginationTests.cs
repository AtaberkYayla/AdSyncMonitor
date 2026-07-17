using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Data;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;
using StajAdSyncMonitor.Data.Repositories;
using Xunit;

namespace StajAdSyncMonitor.Tests.Unit.Repository;

public class ADUserRepositoryPaginationTests
{
    [Fact]
    public async Task GetAsync_WhenPageOneAndPageSizeTen_ShouldReturnFirstTenUsers()
    {
        // Arrange
        await using var dbContext = CreateDbContext();
        await SeedUsersAsync(dbContext, 25);

        var repository = new ADUserRepository(dbContext);

        var queryParams = new ADUserQueryParameters
        {
            Page = 1,
            PageSize = 10,
            SortBy = "EmployeeNumber",
            SortDirection = "asc"
        };

        // Act
        var result = await repository.GetAsync(queryParams);

        // Assert
        Assert.Equal(1, result.Page);
        Assert.Equal(10, result.PageSize);
        Assert.Equal(25, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
        Assert.Equal(10, result.Items.Count);

        Assert.Equal("EMP001", result.Items[0].EmployeeNumber);
        Assert.Equal("EMP010", result.Items[9].EmployeeNumber);
    }

    [Fact]
    public async Task GetAsync_WhenPageTwoAndPageSizeTen_ShouldReturnSecondPageUsers()
    {
        // Arrange
        await using var dbContext = CreateDbContext();
        await SeedUsersAsync(dbContext, 25);

        var repository = new ADUserRepository(dbContext);

        var queryParams = new ADUserQueryParameters
        {
            Page = 2,
            PageSize = 10,
            SortBy = "EmployeeNumber",
            SortDirection = "asc"
        };

        // Act
        var result = await repository.GetAsync(queryParams);

        // Assert
        Assert.Equal(2, result.Page);
        Assert.Equal(10, result.PageSize);
        Assert.Equal(25, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
        Assert.Equal(10, result.Items.Count);

        Assert.Equal("EMP011", result.Items[0].EmployeeNumber);
        Assert.Equal("EMP020", result.Items[9].EmployeeNumber);
    }

    [Fact]
    public async Task GetAsync_WhenLastPageHasRemainingUsers_ShouldReturnOnlyRemainingUsers()
    {
        // Arrange
        await using var dbContext = CreateDbContext();
        await SeedUsersAsync(dbContext, 25);

        var repository = new ADUserRepository(dbContext);

        var queryParams = new ADUserQueryParameters
        {
            Page = 3,
            PageSize = 10,
            SortBy = "EmployeeNumber",
            SortDirection = "asc"
        };

        // Act
        var result = await repository.GetAsync(queryParams);

        // Assert
        Assert.Equal(3, result.Page);
        Assert.Equal(10, result.PageSize);
        Assert.Equal(25, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
        Assert.Equal(5, result.Items.Count);

        Assert.Equal("EMP021", result.Items[0].EmployeeNumber);
        Assert.Equal("EMP025", result.Items[4].EmployeeNumber);
    }

    [Fact]
    public async Task GetAsync_WhenPageIsLessThanOne_ShouldUsePageOne()
    {
        // Arrange
        await using var dbContext = CreateDbContext();
        await SeedUsersAsync(dbContext, 10);

        var repository = new ADUserRepository(dbContext);

        var queryParams = new ADUserQueryParameters
        {
            Page = 0,
            PageSize = 5,
            SortBy = "EmployeeNumber",
            SortDirection = "asc"
        };

        // Act
        var result = await repository.GetAsync(queryParams);

        // Assert
        Assert.Equal(1, result.Page);
        Assert.Equal(5, result.PageSize);
        Assert.Equal(10, result.TotalCount);
        Assert.Equal(5, result.Items.Count);
        Assert.Equal("EMP001", result.Items[0].EmployeeNumber);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(101)]
    [InlineData(201)]
    public async Task GetAsync_WhenPageSizeIsInvalid_ShouldUseDefaultPageSizeThirty(int invalidPageSize)
    {
        // Arrange
        await using var dbContext = CreateDbContext();
        await SeedUsersAsync(dbContext, 30);

        var repository = new ADUserRepository(dbContext);

        var queryParams = new ADUserQueryParameters
        {
            Page = 1,
            PageSize = invalidPageSize,
            SortBy = "EmployeeNumber",
            SortDirection = "asc"
        };

        // Act
        var result = await repository.GetAsync(queryParams);

        // Assert
        Assert.Equal(1, result.Page);
        Assert.Equal(30, result.PageSize);
        Assert.Equal(30, result.TotalCount);
        Assert.Equal(30, result.Items.Count);
    }

    private static AdSyncDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AdSyncDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AdSyncDbContext(options);
    }

    private static async Task SeedUsersAsync(AdSyncDbContext dbContext, int count)
    {
        var users = Enumerable.Range(1, count)
            .Select(CreateADUser)
            .ToList();

        await dbContext.ADUsers.AddRangeAsync(users);
        await dbContext.SaveChangesAsync();
    }

    private static ADUser CreateADUser(int index)
    {
        return new ADUser
        {
            Name = $"Name{index:D3}",
            SecondName = $"SecondName{index:D3}",
            NameTercih = $"NameTercih{index:D3}",
            SurName = $"Surname{index:D3}",
            SecondSurName = $"SecondSurname{index:D3}",
            SurNameTercih = $"SurnameTercih{index:D3}",
            City = "Izmir",
            Office = "Izmir Office",
            Company = "Test Company",
            Department = "IT",
            State = "Active",
            Title = "Intern",
            MobilePhone = $"555000{index:D4}",
            EmployeeNumber = $"EMP{index:D3}",
            ManagerEmployeeNumber = "MGR001",
            Country = "TR",
            Manager = "Test Manager",
            CreateTime = DateTimeOffset.UtcNow.AddDays(-index),
            UpdateTime = DateTimeOffset.UtcNow,
            Status = "New",
            ActionType = "I",
            DisplayName = $"Name{index:D3} Surname{index:D3}",
            ReferenceGuid = $"ref-{index:D3}",
            TermDate = "2026-12-31"
        };
    }
}
