using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class RefineEmployeeSkillCategories : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "CloudSkills",
                table: "Employees",
                newName: "OtherSkills");

            migrationBuilder.AddColumn<string>(
                name: "Languages",
                table: "Employees",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Languages",
                table: "Employees");

            migrationBuilder.RenameColumn(
                name: "OtherSkills",
                table: "Employees",
                newName: "CloudSkills");
        }
    }
}
