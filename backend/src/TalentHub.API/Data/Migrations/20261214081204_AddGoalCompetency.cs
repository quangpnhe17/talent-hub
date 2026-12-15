using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddGoalCompetency : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Competency",
                table: "DevelopmentPlanItems",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CompetencyType",
                table: "DevelopmentPlanItems",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "EngineeringSkill");

            migrationBuilder.AddColumn<string>(
                name: "CurrentLevel",
                table: "DevelopmentPlanItems",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Developing");

            migrationBuilder.AddColumn<string>(
                name: "TargetLevel",
                table: "DevelopmentPlanItems",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Proficient");

            migrationBuilder.AddColumn<string>(
                name: "Competency",
                table: "DevelopmentGoals",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CompetencyType",
                table: "DevelopmentGoals",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "EngineeringSkill");

            migrationBuilder.AddColumn<string>(
                name: "CurrentLevel",
                table: "DevelopmentGoals",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Developing");

            migrationBuilder.AddColumn<string>(
                name: "TargetLevel",
                table: "DevelopmentGoals",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Proficient");

            // Gán năng lực theo vai trò cho dữ liệu đã có (BA: nghiệp vụ, Dev/Test: công nghệ, PM: quản lý).
            migrationBuilder.Sql(DemoCompetencies.BackfillSql());
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Competency",
                table: "DevelopmentPlanItems");

            migrationBuilder.DropColumn(
                name: "CompetencyType",
                table: "DevelopmentPlanItems");

            migrationBuilder.DropColumn(
                name: "CurrentLevel",
                table: "DevelopmentPlanItems");

            migrationBuilder.DropColumn(
                name: "TargetLevel",
                table: "DevelopmentPlanItems");

            migrationBuilder.DropColumn(
                name: "Competency",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "CompetencyType",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "CurrentLevel",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "TargetLevel",
                table: "DevelopmentGoals");
        }
    }
}
