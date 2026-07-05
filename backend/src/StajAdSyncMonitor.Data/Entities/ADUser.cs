namespace StajAdSyncMonitor.Data.Entities;

public class ADUser
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;
    public string? SecondName { get; set; }
    public string NameTercih { get; set; } = null!;

    public string SurName { get; set; } = null!;
    public string? SecondSurName { get; set; }
    public string SurNameTercih { get; set; } = null!;

    public string City { get; set; } = null!;
    public string Office { get; set; } = null!;
    public string Company { get; set; } = null!;
    public string Department { get; set; } = null!;
    public string State { get; set; } = null!;
    public string Title { get; set; } = null!;

    public string MobilePhone { get; set; } = null!;
    public string EmployeeNumber { get; set; } = null!;
    public string ManagerEmployeeNumber { get; set; } = null!;
    public string Country { get; set; } = null!;
    public string Manager { get; set; } = null!;

    public DateTimeOffset? CreateTime { get; set; }
    public DateTimeOffset? UpdateTime { get; set; }


    public string? Status { get; set; }


    public string ActionType { get; set; } = null!;

    public string? DisplayName { get; set; }
    public string? ReferenceGuid { get; set; }

    public string? TermDate { get; set; }
}