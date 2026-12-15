using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddProjectType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Type",
                table: "Projects",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Unclassified");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Projects_Type",
                table: "Projects",
                sql: "[Type] IN ('Unclassified', 'Internal', 'Client', 'Research')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Projects_Type",
                table: "Projects");

            migrationBuilder.DropColumn(
                name: "Type",
                table: "Projects");
        }
    }
}
