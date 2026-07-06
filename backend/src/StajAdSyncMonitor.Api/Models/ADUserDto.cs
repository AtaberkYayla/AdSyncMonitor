namespace StajAdSyncMonitor.Api.Models;

public class ADUserDto
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public string? SecondName { get; set; }
    public string? NameTercih { get; set; }
    public string? SurName { get; set; }
    public string? SecondSurName { get; set; }
    public string? SurNameTercih { get; set; }
    public string? City { get; set; }
    public string? Office { get; set; }
    public string? Company { get; set; }
    public string? Department { get; set; }
    public string? State { get; set; }
    public string? Title { get; set; }
    public string? MobilePhone { get; set; }
    public string? EmployeeNumber { get; set; }
    public string? ManagerEmployeeNumber { get; set; }
    public string? Country { get; set; }
    public string? Manager { get; set; }
    public DateTimeOffset? CreateTime { get; set; }
    public DateTimeOffset? UpdateTime { get; set; }
    public string? Status { get; set; }
    public string ActionType { get; set; } = string.Empty;
    public string? DisplayName { get; set; }
    public string? ReferenceGuid { get; set; }
    public string? TermDate { get; set; }
}