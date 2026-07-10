using StajAdSyncMonitor.Api.Mapping;
using StajAdSyncMonitor.Data.Entities;
using Xunit;

namespace StajAdSyncMonitor.Tests.Unit.Mapping;

public class ADUserMappingExtensionsTests
{
    [Fact]
    public void ToDto_WhenEntityIsValid_ShouldMapAllPropertiesCorrectly()
    {
        // Arrange
        var createTime = DateTimeOffset.UtcNow.AddDays(-1);
        var updateTime = DateTimeOffset.UtcNow;

        var entity = new ADUser
        {
            Id = 1,
            Name = "Can",
            SecondName = "Ali",
            NameTercih = "Can",
            SurName = "Colak",
            SecondSurName = "Yilmaz",
            SurNameTercih = "Colak",
            City = "Izmir",
            Office = "Izmir Office",
            Company = "Test Company",
            Department = "IT",
            State = "Active",
            Title = "Intern",
            MobilePhone = "5551234567",
            EmployeeNumber = "EMP001",
            ManagerEmployeeNumber = "MGR001",
            Country = "TR",
            Manager = "Test Manager",
            CreateTime = createTime,
            UpdateTime = updateTime,
            Status = "New",
            ActionType = "I",
            DisplayName = "Can Colak",
            ReferenceGuid = "ref-guid-001",
            TermDate = "2026-12-31"
        };

        // Act
        var result = entity.ToDto();

        // Assert
        Assert.NotNull(result);
        Assert.Equal(entity.Id, result.Id);
        Assert.Equal(entity.Name, result.Name);
        Assert.Equal(entity.SecondName, result.SecondName);
        Assert.Equal(entity.NameTercih, result.NameTercih);
        Assert.Equal(entity.SurName, result.SurName);
        Assert.Equal(entity.SecondSurName, result.SecondSurName);
        Assert.Equal(entity.SurNameTercih, result.SurNameTercih);
        Assert.Equal(entity.City, result.City);
        Assert.Equal(entity.Office, result.Office);
        Assert.Equal(entity.Company, result.Company);
        Assert.Equal(entity.Department, result.Department);
        Assert.Equal(entity.State, result.State);
        Assert.Equal(entity.Title, result.Title);
        Assert.Equal(entity.MobilePhone, result.MobilePhone);
        Assert.Equal(entity.EmployeeNumber, result.EmployeeNumber);
        Assert.Equal(entity.ManagerEmployeeNumber, result.ManagerEmployeeNumber);
        Assert.Equal(entity.Country, result.Country);
        Assert.Equal(entity.Manager, result.Manager);
        Assert.Equal(entity.CreateTime, result.CreateTime);
        Assert.Equal(entity.UpdateTime, result.UpdateTime);
        Assert.Equal(entity.Status, result.Status);
        Assert.Equal(entity.ActionType, result.ActionType);
        Assert.Equal(entity.DisplayName, result.DisplayName);
        Assert.Equal(entity.ReferenceGuid, result.ReferenceGuid);
        Assert.Equal(entity.TermDate, result.TermDate);
    }

    [Theory]
    [InlineData("")]
    [InlineData(" ")]
    [InlineData("   ")]
    [InlineData("undefined")]
    [InlineData("UNDEFINED")]
    [InlineData("Undefined")]
    public void ToDto_WhenCleanableStringPropertiesAreEmptyWhitespaceOrUndefined_ShouldMapThemAsNull(string value)
    {
        // Arrange
        var entity = new ADUser
        {
            Id = 1,
            Name = value,
            SecondName = value,
            NameTercih = value,
            SurName = value,
            SecondSurName = value,
            SurNameTercih = value,
            City = value,
            Office = value,
            Company = value,
            Department = value,
            State = value,
            Title = value,
            MobilePhone = value,
            EmployeeNumber = value,
            ManagerEmployeeNumber = value,
            Country = value,
            Manager = value,
            Status = value,
            ActionType = "I",
            DisplayName = value,
            ReferenceGuid = value,
            TermDate = value
        };

        // Act
        var result = entity.ToDto();

        // Assert
        Assert.Null(result.Name);
        Assert.Null(result.SecondName);
        Assert.Null(result.NameTercih);
        Assert.Null(result.SurName);
        Assert.Null(result.SecondSurName);
        Assert.Null(result.SurNameTercih);
        Assert.Null(result.City);
        Assert.Null(result.Office);
        Assert.Null(result.Company);
        Assert.Null(result.Department);
        Assert.Null(result.State);
        Assert.Null(result.Title);
        Assert.Null(result.MobilePhone);
        Assert.Null(result.EmployeeNumber);
        Assert.Null(result.ManagerEmployeeNumber);
        Assert.Null(result.Country);
        Assert.Null(result.Manager);
        Assert.Null(result.DisplayName);
        Assert.Null(result.ReferenceGuid);
        Assert.Null(result.TermDate);
    }

    [Fact]
    public void ToDto_WhenCleanableStringPropertiesAreNull_ShouldMapThemAsNull()
    {
        // Arrange
        var entity = new ADUser
        {
            Id = 1,
            Name = null!,
            SecondName = null,
            NameTercih = null!,
            SurName = null!,
            SecondSurName = null,
            SurNameTercih = null!,
            City = null!,
            Office = null!,
            Company = null!,
            Department = null!,
            State = null!,
            Title = null!,
            MobilePhone = null!,
            EmployeeNumber = null!,
            ManagerEmployeeNumber = null!,
            Country = null!,
            Manager = null!,
            Status = null,
            ActionType = "I",
            DisplayName = null,
            ReferenceGuid = null,
            TermDate = null
        };

        // Act
        var result = entity.ToDto();

        // Assert
        Assert.Null(result.Name);
        Assert.Null(result.SecondName);
        Assert.Null(result.NameTercih);
        Assert.Null(result.SurName);
        Assert.Null(result.SecondSurName);
        Assert.Null(result.SurNameTercih);
        Assert.Null(result.City);
        Assert.Null(result.Office);
        Assert.Null(result.Company);
        Assert.Null(result.Department);
        Assert.Null(result.State);
        Assert.Null(result.Title);
        Assert.Null(result.MobilePhone);
        Assert.Null(result.EmployeeNumber);
        Assert.Null(result.ManagerEmployeeNumber);
        Assert.Null(result.Country);
        Assert.Null(result.Manager);
        Assert.Null(result.DisplayName);
        Assert.Null(result.ReferenceGuid);
        Assert.Null(result.TermDate);
    }

    [Fact]
    public void ToDto_WhenStatusIsUndefined_ShouldNotCleanStatus()
    {
        // Arrange
        var entity = CreateValidADUser();
        entity.Status = "undefined";

        // Act
        var result = entity.ToDto();

        // Assert
        Assert.Equal("undefined", result.Status);
    }

    [Fact]
    public void ToDto_WhenActionTypeIsUndefined_ShouldNotCleanActionType()
    {
        // Arrange
        var entity = CreateValidADUser();
        entity.ActionType = "undefined";

        // Act
        var result = entity.ToDto();

        // Assert
        Assert.Equal("undefined", result.ActionType);
    }

    private static ADUser CreateValidADUser()
    {
        return new ADUser
        {
            Id = 1,
            Name = "Can",
            NameTercih = "Can",
            SurName = "Colak",
            SurNameTercih = "Colak",
            City = "Izmir",
            Office = "Office",
            Company = "Company",
            Department = "IT",
            State = "Active",
            Title = "Intern",
            MobilePhone = "5551234567",
            EmployeeNumber = "EMP001",
            ManagerEmployeeNumber = "MGR001",
            Country = "TR",
            Manager = "Manager",
            Status = "New",
            ActionType = "I"
        };
    }
}
