using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Data;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;
using StajAdSyncMonitor.Data.Repositories;
using Xunit;

namespace StajAdSyncMonitor.Tests.Integration;

public class PaginationSortIntegrationTests
{
    [Fact]
    public async Task GetAsync_WithPaginationAndEmployeeNumberAscendingSort_ShouldReturnExpectedPage()
    {
        // Arrange
        await using var dbContext = CreateDbContext();
        await SeedUsersForPaginationAsync(dbContext);

        var repository = new ADUserRepository(dbContext);

        var queryParams = new ADUserQueryParameters
        {
            Page = 2,
            PageSize = 5,
            SortBy = "EmployeeNumber",
            SortDirection = "asc"
        };

        // Act
        var result = await repository.GetAsync(queryParams);

        // Assert
        Assert.Equal(2, result.Page);
        Assert.Equal(5, result.PageSize);
        Assert.Equal(12, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
        Assert.Equal(5, result.Items.Count);

        Assert.Equal("EMP006", result.Items[0].EmployeeNumber);
        Assert.Equal("EMP007", result.Items[1].EmployeeNumber);
        Assert.Equal("EMP008", result.Items[2].EmployeeNumber);
        Assert.Equal("EMP009", result.Items[3].EmployeeNumber);
        Assert.Equal("EMP010", result.Items[4].EmployeeNumber);
    }

    [Fact]
    public async Task GetAsync_WithMultiLevelSort_ShouldSortByDepartmentAscendingThenNameDescending()
    {
        // Arrange
        await using var dbContext = CreateDbContext();

        await dbContext.ADUsers.AddRangeAsync(
            CreateADUser(1, "Can", "Colak", "EMP001", "IT"),
            CreateADUser(2, "Ayse", "Yilmaz", "EMP002", "IT"),
            CreateADUser(3, "Mehmet", "Demir", "EMP003", "HR"),
            CreateADUser(4, "Zeynep", "Kaya", "EMP004", "HR"),
            CreateADUser(5, "Burak", "Aydin", "EMP005", "Finance")
        );

        await dbContext.SaveChangesAsync();

        var repository = new ADUserRepository(dbContext);

        var queryParams = new ADUserQueryParameters
        {
            Page = 1,
            PageSize = 10,
            Sort = "Department:asc,Name:desc"
        };

        // Act
        var result = await repository.GetAsync(queryParams);

        // Assert
        Assert.Equal(5, result.TotalCount);
        Assert.Equal(5, result.Items.Count);

        Assert.Equal("Finance", result.Items[0].Department);
        Assert.Equal("Burak", result.Items[0].Name);

        Assert.Equal("HR", result.Items[1].Department);
        Assert.Equal("Zeynep", result.Items[1].Name);

        Assert.Equal("HR", result.Items[2].Department);
        Assert.Equal("Mehmet", result.Items[2].Name);

        Assert.Equal("IT", result.Items[3].Department);
        Assert.Equal("Can", result.Items[3].Name);

        Assert.Equal("IT", result.Items[4].Department);
        Assert.Equal("Ayse", result.Items[4].Name);
    }

    private static AdSyncDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AdSyncDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AdSyncDbContext(options);
    }

    private static async Task SeedUsersForPaginationAsync(AdSyncDbContext dbContext)
    {
        var users = Enumerable.Range(1, 12)
            .Select(index => CreateADUser(
                id: index,
                name: $"Name{index:D3}",
                surname: $"Surname{index:D3}",
                employeeNumber: $"EMP{index:D3}",
                department: "IT"))
            .ToList();

        await dbContext.ADUsers.AddRangeAsync(users);
        await dbContext.SaveChangesAsync();
    }

    private static ADUser CreateADUser(
        int id,
        string name,
        string surname,
        string employeeNumber,
        string department)
    {
        return new ADUser
        {
            Id = id,
            Name = name,
            SecondName = $"Second{name}",
            NameTercih = name,
            SurName = surname,
            SecondSurName = $"Second{surname}",
            SurNameTercih = surname,
            City = "Izmir",
            Office = "Izmir Office",
            Company = "Test Company",
            Department = department,
            State = "Active",
            Title = "Intern",
            MobilePhone = $"555000{id:D4}",
            EmployeeNumber = employeeNumber,
            ManagerEmployeeNumber = "MGR001",
            Country = "TR",
            Manager = "Test Manager",
            CreateTime = DateTimeOffset.UtcNow.AddDays(-id),
            UpdateTime = DateTimeOffset.UtcNow,
            Status = "New",
            ActionType = "I",
            DisplayName = $"{name} {surname}",
            ReferenceGuid = $"ref-{id:D3}",
            TermDate = "2026-12-31"
        };
    }
}
