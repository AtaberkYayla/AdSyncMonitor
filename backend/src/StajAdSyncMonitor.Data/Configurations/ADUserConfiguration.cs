using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StajAdSyncMonitor.Data.Entities;

namespace StajAdSyncMonitor.Data.Configurations;

public class ADUserConfiguration : IEntityTypeConfiguration<ADUser>
{
    public void Configure(EntityTypeBuilder<ADUser> builder)
    {
        builder.ToTable("ADUser", "dbo");

        builder.HasKey(u => u.Id);
        builder.Property(u => u.Id)
            .ValueGeneratedOnAdd()
            .UseIdentityColumn(1, 1);

        builder.Property(u => u.Name).HasMaxLength(50).IsRequired();
        builder.Property(u => u.SecondName).HasMaxLength(50);
        builder.Property(u => u.NameTercih).HasMaxLength(50).IsRequired();

        builder.Property(u => u.SurName).HasMaxLength(50).IsRequired();
        builder.Property(u => u.SecondSurName).HasMaxLength(50);
        builder.Property(u => u.SurNameTercih).HasMaxLength(50).IsRequired();

        builder.Property(u => u.City).HasMaxLength(50).IsRequired();
        builder.Property(u => u.Office).HasMaxLength(50).IsRequired();
        builder.Property(u => u.Company).HasMaxLength(50).IsRequired();
        builder.Property(u => u.Department).HasMaxLength(50).IsRequired();
        builder.Property(u => u.State).HasMaxLength(100).IsRequired();
        builder.Property(u => u.Title).HasMaxLength(50).IsRequired();

        builder.Property(u => u.MobilePhone).HasMaxLength(30).IsRequired();
        builder.Property(u => u.EmployeeNumber).HasMaxLength(30).IsRequired();
        builder.Property(u => u.ManagerEmployeeNumber).HasMaxLength(30).IsRequired();
        builder.Property(u => u.Country).HasMaxLength(50).IsRequired();
        builder.Property(u => u.Manager).HasMaxLength(50).IsRequired();

        builder.Property(u => u.CreateTime).HasColumnType("datetimeoffset(7)");
        builder.Property(u => u.UpdateTime).HasColumnType("datetimeoffset(7)");

        builder.Property(u => u.Status).HasMaxLength(10);
        builder.Property(u => u.ActionType).HasMaxLength(1).IsRequired();

        builder.Property(u => u.DisplayName).HasMaxLength(50);
        builder.Property(u => u.ReferenceGuid).HasMaxLength(50);


        builder.Property(u => u.TermDate)
            .HasMaxLength(10)
            .HasColumnType("varchar(10)");

        builder.HasIndex(u => u.Status).HasDatabaseName("IX_ADUser_Status");
        builder.HasIndex(u => u.ActionType).HasDatabaseName("IX_ADUser_ActionType");
        builder.HasIndex(u => u.UpdateTime).HasDatabaseName("IX_ADUser_UpdateTime");
        builder.HasIndex(u => new { u.SurName, u.Name }).HasDatabaseName("IX_ADUser_SurName_Name");
    }
}