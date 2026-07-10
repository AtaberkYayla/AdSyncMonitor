using FluentValidation;
using StajAdSyncMonitor.Data.Entities;

namespace StajAdSyncMonitor.Data.Validation;

public class ADUserValidator : AbstractValidator<ADUser>
{
    public ADUserValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Name cannot be null or empty.")
            .MaximumLength(50).WithMessage("Name cannot exceed 50 characters.");

        RuleFor(x => x.NameTercih).NotEmpty().WithMessage("NameTercih cannot be null or empty.")
            .MaximumLength(50).WithMessage("NameTercih cannot exceed 50 characters.");

        RuleFor(x => x.SurName).NotEmpty().WithMessage("Surname cannot be null or empty.")
            .MaximumLength(50).WithMessage("Surname cannot exceed 50 characters.");

        RuleFor(x => x.SurNameTercih).NotEmpty().WithMessage("SurNameTercih cannot be null or empty.")
            .MaximumLength(50).WithMessage("SurNameTercih cannot exceed 50 characters.");

        RuleFor(x => x.City).NotEmpty().WithMessage("City cannot be null or empty.")
            .MaximumLength(50).WithMessage("City cannot exceed 50 characters.");

        RuleFor(x => x.Office).NotEmpty().WithMessage("Office cannot be null or empty.")
            .MaximumLength(50).WithMessage("Office cannot exceed 50 characters.");

        RuleFor(x => x.Company).NotEmpty().WithMessage("Company cannot be null or empty.")
            .MaximumLength(50).WithMessage("Company cannot exceed 50 characters.");

        RuleFor(x => x.Department).NotEmpty().WithMessage("Department cannot be null or empty.")
            .MaximumLength(50).WithMessage("Department cannot exceed 50 characters.");

        RuleFor(x => x.State).NotEmpty().WithMessage("State cannot be null or empty.")
            .MaximumLength(100).WithMessage("State cannot exceed 100 characters.");

        RuleFor(x => x.Title).NotEmpty().WithMessage("Title cannot be null or empty.")
            .MaximumLength(50).WithMessage("Title cannot exceed 50 characters.");

        RuleFor(x => x.MobilePhone).NotEmpty().WithMessage("MobilePhone cannot be null or empty.")
            .MaximumLength(30).WithMessage("MobilePhone cannot exceed 30 characters.");

        RuleFor(x => x.EmployeeNumber).NotEmpty().WithMessage("EmployeeNumber cannot be null or empty.")
            .MaximumLength(30).WithMessage("EmployeeNumber cannot exceed 30 characters.");

        RuleFor(x => x.ManagerEmployeeNumber).NotEmpty().WithMessage("ManagerEmployeeNumber cannot be null or empty.")
            .MaximumLength(30).WithMessage("ManagerEmployeeNumber cannot exceed 30 characters.");

        RuleFor(x => x.Country).NotEmpty().WithMessage("Country cannot be null or empty.")
            .MaximumLength(3).WithMessage("Country cannot exceed 3 characters.");

        RuleFor(x => x.ActionType).NotEmpty().WithMessage("ActionType cannot be null or empty.")
            .MaximumLength(1).WithMessage("ActionType cannot exceed 1 character.");

        RuleFor(x => x.Manager).NotEmpty().WithMessage("Manager cannot be null or empty.")
            .MaximumLength(50).WithMessage("Manager cannot exceed 50 characters.");

        RuleFor(x => x.DisplayName).NotEmpty().WithMessage("DisplayName cannot be null or empty.")
            .MaximumLength(50).WithMessage("DisplayName cannot exceed 50 characters.");

        RuleFor(x => x.ReferenceGuid).NotEmpty().WithMessage("ReferenceGuid cannot be null or empty.")
            .MaximumLength(50).WithMessage("ReferenceGuid cannot exceed 50 characters.");

        RuleFor(x => x.TermDate).NotEmpty().WithMessage("TermDate cannot be null or empty.")
            .MaximumLength(10).WithMessage("TermDate cannot exceed 10 characters.");
    }
}