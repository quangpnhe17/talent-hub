using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class SplitEmployeeSkillCategories : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Certificates",
                table: "Employees",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CloudSkills",
                table: "Employees",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Certificates",
                table: "Employees");

            migrationBuilder.DropColumn(
                name: "CloudSkills",
                table: "Employees");
        }
    }
}
