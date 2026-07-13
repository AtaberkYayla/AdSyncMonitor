using FluentValidation.TestHelper;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Validation;

namespace StajAdSyncMonitor.Tests.Unit.Validation;

public class ADUserValidatorTests
{
    private readonly ADUserValidator _validator = new();

    /// <summary>
    /// Builds a fully valid ADUser so each test can override just the
    /// field(s) it cares about, keeping tests focused on one rule at a time.
    /// </summary>
    private static ADUser CreateValidUser() => new()
    {
        Name = "Ahmet",
        NameTercih = "ahmet",
        SurName = "Yilmaz",
        SurNameTercih = "yilmaz",
        City = "Istanbul",
        Office = "Istanbul - Merkez",
        Company = "Arkas Holding",
        Department = "IT",
        State = "Arkas / Istanbul",
        Title = "Yazilimci",
        MobilePhone = "+90 5551112201",
        EmployeeNumber = "30001",
        ManagerEmployeeNumber = "16801",
        Country = "TR",
        ActionType = "I",
        Manager = "Ozgur Demirtas",
        DisplayName = "Ahmet Yilmaz",
        ReferenceGuid = "30001-16801-2026-07-06-I",
        TermDate = "06-07-2026",
    };

    [Fact]
    public void ValidUser_HasNoValidationErrors()
    {
        var user = CreateValidUser();

        var result = _validator.TestValidate(user);

        result.ShouldNotHaveAnyValidationErrors();
    }

    [Theory]
    [InlineData(nameof(ADUser.Name))]
    [InlineData(nameof(ADUser.NameTercih))]
    [InlineData(nameof(ADUser.SurName))]
    [InlineData(nameof(ADUser.SurNameTercih))]
    [InlineData(nameof(ADUser.City))]
    [InlineData(nameof(ADUser.Office))]
    [InlineData(nameof(ADUser.Company))]
    [InlineData(nameof(ADUser.Department))]
    [InlineData(nameof(ADUser.State))]
    [InlineData(nameof(ADUser.Title))]
    [InlineData(nameof(ADUser.MobilePhone))]
    [InlineData(nameof(ADUser.EmployeeNumber))]
    [InlineData(nameof(ADUser.ManagerEmployeeNumber))]
    [InlineData(nameof(ADUser.Country))]
    [InlineData(nameof(ADUser.ActionType))]
    [InlineData(nameof(ADUser.Manager))]
    [InlineData(nameof(ADUser.DisplayName))]
    [InlineData(nameof(ADUser.ReferenceGuid))]
    [InlineData(nameof(ADUser.TermDate))]
    public void EmptyRequiredField_HasValidationError(string propertyName)
    {
        var user = CreateValidUser();
        typeof(ADUser).GetProperty(propertyName)!.SetValue(user, "");

        var result = _validator.TestValidate(user);

        result.ShouldHaveValidationErrorFor(propertyName);
    }

    [Theory]
    [InlineData(nameof(ADUser.Name))]
    [InlineData(nameof(ADUser.NameTercih))]
    [InlineData(nameof(ADUser.SurName))]
    [InlineData(nameof(ADUser.SurNameTercih))]
    [InlineData(nameof(ADUser.City))]
    [InlineData(nameof(ADUser.Office))]
    [InlineData(nameof(ADUser.Company))]
    [InlineData(nameof(ADUser.Department))]
    [InlineData(nameof(ADUser.State))]
    [InlineData(nameof(ADUser.Title))]
    [InlineData(nameof(ADUser.MobilePhone))]
    [InlineData(nameof(ADUser.EmployeeNumber))]
    [InlineData(nameof(ADUser.ManagerEmployeeNumber))]
    [InlineData(nameof(ADUser.Country))]
    [InlineData(nameof(ADUser.ActionType))]
    [InlineData(nameof(ADUser.Manager))]
    [InlineData(nameof(ADUser.DisplayName))]
    [InlineData(nameof(ADUser.ReferenceGuid))]
    [InlineData(nameof(ADUser.TermDate))]
    public void NullRequiredField_HasValidationError(string propertyName)
    {
        // Explicitly tests actual C# null (not just empty string ""), since
        // the entity declares these as non-nullable (`= null!;`) which only
        // suppresses the compiler warning — a real null can still be assigned
        // at runtime, and the validator must catch it just like empty string.
        var user = CreateValidUser();
        typeof(ADUser).GetProperty(propertyName)!.SetValue(user, null);

        var result = _validator.TestValidate(user);

        result.ShouldHaveValidationErrorFor(propertyName);
    }

    [Theory]
    [InlineData(nameof(ADUser.Name), 51)]
    [InlineData(nameof(ADUser.NameTercih), 51)]
    [InlineData(nameof(ADUser.SurName), 51)]
    [InlineData(nameof(ADUser.SurNameTercih), 51)]
    [InlineData(nameof(ADUser.City), 51)]
    [InlineData(nameof(ADUser.Office), 51)]
    [InlineData(nameof(ADUser.Company), 51)]
    [InlineData(nameof(ADUser.Department), 51)]
    [InlineData(nameof(ADUser.State), 101)]
    [InlineData(nameof(ADUser.Title), 51)]
    [InlineData(nameof(ADUser.MobilePhone), 31)]
    [InlineData(nameof(ADUser.EmployeeNumber), 31)]
    [InlineData(nameof(ADUser.ManagerEmployeeNumber), 31)]
    [InlineData(nameof(ADUser.Country), 4)]
    [InlineData(nameof(ADUser.ActionType), 2)]
    [InlineData(nameof(ADUser.Manager), 51)]
    [InlineData(nameof(ADUser.DisplayName), 51)]
    [InlineData(nameof(ADUser.ReferenceGuid), 51)]
    [InlineData(nameof(ADUser.TermDate), 11)]
    public void FieldExceedingMaxLength_HasValidationError(string propertyName, int length)
    {
        var user = CreateValidUser();
        var tooLong = new string('x', length);
        typeof(ADUser).GetProperty(propertyName)!.SetValue(user, tooLong);

        var result = _validator.TestValidate(user);

        result.ShouldHaveValidationErrorFor(propertyName);
    }

    [Theory]
    [InlineData(nameof(ADUser.Name), 50)]
    [InlineData(nameof(ADUser.NameTercih), 50)]
    [InlineData(nameof(ADUser.SurName), 50)]
    [InlineData(nameof(ADUser.SurNameTercih), 50)]
    [InlineData(nameof(ADUser.City), 50)]
    [InlineData(nameof(ADUser.Office), 50)]
    [InlineData(nameof(ADUser.Company), 50)]
    [InlineData(nameof(ADUser.Department), 50)]
    [InlineData(nameof(ADUser.State), 100)]
    [InlineData(nameof(ADUser.Title), 50)]
    [InlineData(nameof(ADUser.MobilePhone), 30)]
    [InlineData(nameof(ADUser.EmployeeNumber), 30)]
    [InlineData(nameof(ADUser.ManagerEmployeeNumber), 30)]
    [InlineData(nameof(ADUser.Country), 3)]
    [InlineData(nameof(ADUser.ActionType), 1)]
    [InlineData(nameof(ADUser.Manager), 50)]
    [InlineData(nameof(ADUser.DisplayName), 50)]
    [InlineData(nameof(ADUser.ReferenceGuid), 50)]
    [InlineData(nameof(ADUser.TermDate), 10)]
    public void FieldAtExactMaxLength_HasNoValidationError(string propertyName, int length)
    {
        var user = CreateValidUser();
        var exactLength = new string('x', length);
        typeof(ADUser).GetProperty(propertyName)!.SetValue(user, exactLength);

        var result = _validator.TestValidate(user);

        result.ShouldNotHaveValidationErrorFor(propertyName);
    }
}