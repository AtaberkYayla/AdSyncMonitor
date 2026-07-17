using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Data;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;
using StajAdSyncMonitor.Data.Repositories;

namespace StajAdSyncMonitor.Tests.Unit.Repository;

public class ADUserRepositorySortingTests
{
    private static AdSyncDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AdSyncDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AdSyncDbContext(options);
    }

    private static ADUser BuildUser(
        string name = "Test",
        string surName = "User",
        string status = "New",
        string employeeNumber = "00000",
        DateTimeOffset? createTime = null)
    {
        return new ADUser
        {
            Name = name,
            NameTercih = name.ToLowerInvariant(),
            SurName = surName,
            SurNameTercih = surName.ToLowerInvariant(),
            City = "City",
            Office = "Office",
            Company = "Company",
            Department = "Department",
            State = "State",
            Title = "Title",
            MobilePhone = "+90 5550000000",
            EmployeeNumber = employeeNumber,
            ManagerEmployeeNumber = "00000",
            Country = "TR",
            Manager = "Manager",
            CreateTime = createTime ?? DateTimeOffset.UtcNow,
            Status = status,
            ActionType = "I",
        };
    }

    // --- Legacy single-field sort (SortBy / SortDirection) ---

    [Fact]
    public async Task GetAsync_SortByNameAscending_ReturnsAlphabeticalOrder()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Mehmet"),
            BuildUser(name: "Ahmet"),
            BuildUser(name: "Zeynep"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            SortBy = "Name",
            SortDirection = "asc",
            PageSize = 50,
        });

        Assert.Equal(["Ahmet", "Mehmet", "Zeynep"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_SortByNameDescending_ReturnsReverseAlphabeticalOrder()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Mehmet"),
            BuildUser(name: "Ahmet"),
            BuildUser(name: "Zeynep"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            SortBy = "Name",
            SortDirection = "desc",
            PageSize = 50,
        });

        Assert.Equal(["Zeynep", "Mehmet", "Ahmet"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_NoSortSpecified_DefaultsToCreateTimeDescending()
    {
        var now = DateTimeOffset.UtcNow;
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Oldest", createTime: now.AddDays(-2)),
            BuildUser(name: "Newest", createTime: now),
            BuildUser(name: "Middle", createTime: now.AddDays(-1)));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters { PageSize = 50 });

        Assert.Equal(["Newest", "Middle", "Oldest"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_InvalidSortByField_FallsBackToCreateTime()
    {
        var now = DateTimeOffset.UtcNow;
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Oldest", createTime: now.AddDays(-2)),
            BuildUser(name: "Newest", createTime: now));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            SortBy = "NotARealField",
            SortDirection = "desc",
            PageSize = 50,
        });

        Assert.Equal(["Newest", "Oldest"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_SortByStatus_UsesWorkflowOrderNotAlphabetical()
    {
        // Workflow order ascending: New -> Completed -> Invalid -> Error
        // (alphabetical would be Completed -> Error -> Invalid -> New, which is wrong)
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "ErrorUser", status: "Error"),
            BuildUser(name: "NewUser", status: "New"),
            BuildUser(name: "InvalidUser", status: "Invalid"),
            BuildUser(name: "CompletedUser", status: "Completed"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            SortBy = "Status",
            SortDirection = "asc",
            PageSize = 50,
        });

        Assert.Equal(["NewUser", "CompletedUser", "InvalidUser", "ErrorUser"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_SortByEmployeeNumber_OrdersCorrectly()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "C", employeeNumber: "30003"),
            BuildUser(name: "A", employeeNumber: "30001"),
            BuildUser(name: "B", employeeNumber: "30002"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            SortBy = "EmployeeNumber",
            SortDirection = "asc",
            PageSize = 50,
        });

        Assert.Equal(["A", "B", "C"], result.Items.Select(u => u.Name));
    }

    // --- Multi-level sort (Sort parameter) ---

    [Fact]
    public async Task GetAsync_MultiLevelSort_PrimaryFieldGroupsBeforeSecondaryFieldOrders()
    {
        // Primary: Status asc (New -> Completed -> Error)
        // Secondary: Name asc (within each status group)
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Zeynep", status: "New"),
            BuildUser(name: "Ahmet", status: "New"),
            BuildUser(name: "Burak", status: "Completed"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            Sort = "Status:asc,Name:asc",
            PageSize = 50,
        });

        // Both "New" users come first (Ahmet before Zeynep alphabetically),
        // then the "Completed" user.
        Assert.Equal(["Ahmet", "Zeynep", "Burak"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_MultiLevelSort_TakesPriorityOverLegacySortByAndDirection()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Mehmet"),
            BuildUser(name: "Ahmet"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        // Legacy params say "desc"; Sort param says "Name:asc" and should win.
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            Sort = "Name:asc",
            SortBy = "Name",
            SortDirection = "desc",
            PageSize = 50,
        });

        Assert.Equal(["Ahmet", "Mehmet"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_MultiLevelSort_InvalidFieldInListIsSkipped()
    {
        var now = DateTimeOffset.UtcNow;
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Oldest", createTime: now.AddDays(-1)),
            BuildUser(name: "Newest", createTime: now));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            Sort = "NotAField:asc,CreateTime:desc",
            PageSize = 50,
        });

        // The invalid level is skipped; CreateTime:desc still applies.
        Assert.Equal(["Newest", "Oldest"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_MultiLevelSort_DuplicateFieldIsOnlyAppliedOnce()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Mehmet"),
            BuildUser(name: "Ahmet"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        // "Name:asc" then "Name:desc" for the same field — first occurrence wins,
        // second is ignored rather than causing a conflicting re-sort.
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            Sort = "Name:asc,Name:desc",
            PageSize = 50,
        });

        Assert.Equal(["Ahmet", "Mehmet"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_MultiLevelSort_ThreeLevels_AppliesAllInOrder()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "SameGroupB", status: "New", employeeNumber: "20002"),
            BuildUser(name: "SameGroupA", status: "New", employeeNumber: "20001"),
            BuildUser(name: "OtherGroup", status: "Completed", employeeNumber: "10000"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            Sort = "Status:asc,EmployeeNumber:asc,Name:asc",
            PageSize = 50,
        });

        Assert.Equal(["SameGroupA", "SameGroupB", "OtherGroup"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_EmptySortString_FallsBackToLegacySortByDefault()
    {
        var now = DateTimeOffset.UtcNow;
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "Oldest", createTime: now.AddDays(-1)),
            BuildUser(name: "Newest", createTime: now));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            Sort = "",
            PageSize = 50,
        });

        Assert.Equal(["Newest", "Oldest"], result.Items.Select(u => u.Name));
    }
    [Fact]
    public async Task GetAsync_SortByStatus_Descending_ReversesWorkflowOrder()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "NewUser", status: "New"),
            BuildUser(name: "ErrorUser", status: "Error"),
            BuildUser(name: "InvalidUser", status: "Invalid"),
            BuildUser(name: "CompletedUser", status: "Completed"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            SortBy = "Status",
            SortDirection = "desc",
            PageSize = 50,
        });

        Assert.Equal(["ErrorUser", "InvalidUser", "CompletedUser", "NewUser"], result.Items.Select(u => u.Name));
    }

    [Fact]
    public async Task GetAsync_SortByStatus_UnknownStatusRanksLast()
    {
        await using var db = CreateContext();
        db.ADUsers.AddRange(
            BuildUser(name: "PendingUser", status: "Pending"),
            BuildUser(name: "InvalidUser", status: "Invalid"),
            BuildUser(name: "NewUser", status: "New"));
        await db.SaveChangesAsync();

        var repository = new ADUserRepository(db);
        var result = await repository.GetAsync(new ADUserQueryParameters
        {
            SortBy = "Status",
            SortDirection = "asc",
            PageSize = 50,
        });

        // Anything outside the four known statuses ranks last.
        Assert.Equal(["NewUser", "InvalidUser", "PendingUser"], result.Items.Select(u => u.Name));
    }
}