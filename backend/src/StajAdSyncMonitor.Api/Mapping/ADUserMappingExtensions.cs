using StajAdSyncMonitor.Api.Models;
using StajAdSyncMonitor.Data.Entities;

namespace StajAdSyncMonitor.Api.Mapping;

public static class ADUserMappingExtensions
{
    public static ADUserDto ToDto(this ADUser entity)
    {
        return new ADUserDto
        {
            Id = entity.Id,
            Name = Clean(entity.Name),
            SecondName = Clean(entity.SecondName),
            NameTercih = Clean(entity.NameTercih),
            SurName = Clean(entity.SurName),
            SecondSurName = Clean(entity.SecondSurName),
            SurNameTercih = Clean(entity.SurNameTercih),
            City = Clean(entity.City),
            Office = Clean(entity.Office),
            Company = Clean(entity.Company),
            Department = Clean(entity.Department),
            State = Clean(entity.State),
            Title = Clean(entity.Title),
            MobilePhone = Clean(entity.MobilePhone),
            EmployeeNumber = Clean(entity.EmployeeNumber),
            ManagerEmployeeNumber = Clean(entity.ManagerEmployeeNumber),
            Country = Clean(entity.Country),
            Manager = Clean(entity.Manager),
            CreateTime = entity.CreateTime,
            UpdateTime = entity.UpdateTime,
            Status = entity.Status,
            ActionType = entity.ActionType,
            DisplayName = Clean(entity.DisplayName),
            ReferenceGuid = Clean(entity.ReferenceGuid),
            TermDate = Clean(entity.TermDate)
        };
    }

    private static string? Clean(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        return string.Equals(value, "undefined", StringComparison.OrdinalIgnoreCase)
            ? null
            : value;
    }
}