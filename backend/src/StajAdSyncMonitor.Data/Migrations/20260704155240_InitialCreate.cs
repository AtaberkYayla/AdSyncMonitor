using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StajAdSyncMonitor.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "dbo");

            migrationBuilder.CreateTable(
                name: "ADUser",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    SecondName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    NameTercih = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    SurName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    SecondSurName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    SurNameTercih = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    City = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Office = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Company = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Department = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    State = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    MobilePhone = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    EmployeeNumber = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    ManagerEmployeeNumber = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Country = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Manager = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CreateTime = table.Column<DateTimeOffset>(type: "datetimeoffset(7)", nullable: true),
                    UpdateTime = table.Column<DateTimeOffset>(type: "datetimeoffset(7)", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: true),
                    ActionType = table.Column<string>(type: "nvarchar(1)", maxLength: 1, nullable: false),
                    DisplayName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    ReferenceGuid = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    TermDate = table.Column<string>(type: "varchar(10)", maxLength: 10, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ADUser", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ADUser_ActionType",
                schema: "dbo",
                table: "ADUser",
                column: "ActionType");

            migrationBuilder.CreateIndex(
                name: "IX_ADUser_Status",
                schema: "dbo",
                table: "ADUser",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_ADUser_SurName_Name",
                schema: "dbo",
                table: "ADUser",
                columns: new[] { "SurName", "Name" });

            migrationBuilder.CreateIndex(
                name: "IX_ADUser_UpdateTime",
                schema: "dbo",
                table: "ADUser",
                column: "UpdateTime");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ADUser",
                schema: "dbo");
        }
    }
}
