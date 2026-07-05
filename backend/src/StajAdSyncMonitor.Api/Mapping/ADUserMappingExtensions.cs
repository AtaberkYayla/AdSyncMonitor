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
            SurName = Clean(entity.SurName),
            DisplayName = Clean(entity.DisplayName),
            Department = Clean(entity.Department),
            Title = Clean(entity.Title),
            Office = Clean(entity.Office),
            Company = Clean(entity.Company),
            EmployeeNumber = Clean(entity.EmployeeNumber),
            Manager = Clean(entity.Manager),
            ActionType = entity.ActionType,
            Status = entity.Status,
            CreateTime = entity.CreateTime,
            UpdateTime = entity.UpdateTime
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