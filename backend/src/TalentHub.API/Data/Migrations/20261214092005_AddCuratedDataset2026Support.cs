using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCuratedDataset2026Support : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_DevelopmentPlans_ResultId",
                table: "DevelopmentPlans");

            migrationBuilder.AddColumn<DateOnly>(
                name: "ChangeEffectiveDate",
                table: "MentorProfiles",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "RegistrationDate",
                table: "MentorProfiles",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ExternalKey",
                table: "MentorAssignments",
                type: "varchar(100)",
                unicode: false,
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AcceptanceDecision",
                table: "Feedbacks",
                type: "varchar(50)",
                unicode: false,
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ExternalKey",
                table: "Evidences",
                type: "varchar(100)",
                unicode: false,
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CareerDirection",
                table: "Employees",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "NoPlanReason",
                table: "Employees",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "ResultId",
                table: "DevelopmentPlans",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AddColumn<DateTime>(
                name: "ActivatedAt",
                table: "DevelopmentPlans",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AttentionReason",
                table: "DevelopmentPlans",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CancelledAt",
                table: "DevelopmentPlans",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CareerDirection",
                table: "DevelopmentPlans",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "DevelopmentPlans",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ExternalKey",
                table: "DevelopmentPlans",
                type: "varchar(100)",
                unicode: false,
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "PreviousPlanId",
                table: "DevelopmentPlans",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Reason",
                table: "DevelopmentPlans",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "StartOn",
                table: "DevelopmentPlans",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ExternalKey",
                table: "DevelopmentPlanItems",
                type: "varchar(100)",
                unicode: false,
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CancelledAt",
                table: "DevelopmentGoals",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "DevelopmentGoals",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ExternalKey",
                table: "DevelopmentGoals",
                type: "varchar(100)",
                unicode: false,
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ReplacesGoalId",
                table: "DevelopmentGoals",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "SubmittedForAcceptanceAt",
                table: "DevelopmentGoals",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MentorAssignments_ExternalKey",
                table: "MentorAssignments",
                column: "ExternalKey",
                unique: true,
                filter: "[ExternalKey] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Evidences_ExternalKey",
                table: "Evidences",
                column: "ExternalKey",
                unique: true,
                filter: "[ExternalKey] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_DevelopmentPlans_ExternalKey",
                table: "DevelopmentPlans",
                column: "ExternalKey",
                unique: true,
                filter: "[ExternalKey] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_DevelopmentPlans_PreviousPlanId",
                table: "DevelopmentPlans",
                column: "PreviousPlanId");

            migrationBuilder.CreateIndex(
                name: "IX_DevelopmentPlans_ResultId",
                table: "DevelopmentPlans",
                column: "ResultId",
                unique: true,
                filter: "[ResultId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_DevelopmentPlanItems_ExternalKey",
                table: "DevelopmentPlanItems",
                column: "ExternalKey",
                unique: true,
                filter: "[ExternalKey] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_DevelopmentGoals_ExternalKey",
                table: "DevelopmentGoals",
                column: "ExternalKey",
                unique: true,
                filter: "[ExternalKey] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_DevelopmentGoals_ReplacesGoalId",
                table: "DevelopmentGoals",
                column: "ReplacesGoalId");

            migrationBuilder.AddForeignKey(
                name: "FK_DevelopmentGoals_DevelopmentGoals_ReplacesGoalId",
                table: "DevelopmentGoals",
                column: "ReplacesGoalId",
                principalTable: "DevelopmentGoals",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_DevelopmentPlans_DevelopmentPlans_PreviousPlanId",
                table: "DevelopmentPlans",
                column: "PreviousPlanId",
                principalTable: "DevelopmentPlans",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DevelopmentGoals_DevelopmentGoals_ReplacesGoalId",
                table: "DevelopmentGoals");

            migrationBuilder.DropForeignKey(
                name: "FK_DevelopmentPlans_DevelopmentPlans_PreviousPlanId",
                table: "DevelopmentPlans");

            migrationBuilder.DropIndex(
                name: "IX_MentorAssignments_ExternalKey",
                table: "MentorAssignments");

            migrationBuilder.DropIndex(
                name: "IX_Evidences_ExternalKey",
                table: "Evidences");

            migrationBuilder.DropIndex(
                name: "IX_DevelopmentPlans_ExternalKey",
                table: "DevelopmentPlans");

            migrationBuilder.DropIndex(
                name: "IX_DevelopmentPlans_PreviousPlanId",
                table: "DevelopmentPlans");

            migrationBuilder.DropIndex(
                name: "IX_DevelopmentPlans_ResultId",
                table: "DevelopmentPlans");

            migrationBuilder.DropIndex(
                name: "IX_DevelopmentPlanItems_ExternalKey",
                table: "DevelopmentPlanItems");

            migrationBuilder.DropIndex(
                name: "IX_DevelopmentGoals_ExternalKey",
                table: "DevelopmentGoals");

            migrationBuilder.DropIndex(
                name: "IX_DevelopmentGoals_ReplacesGoalId",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "ChangeEffectiveDate",
                table: "MentorProfiles");

            migrationBuilder.DropColumn(
                name: "RegistrationDate",
                table: "MentorProfiles");

            migrationBuilder.DropColumn(
                name: "ExternalKey",
                table: "MentorAssignments");

            migrationBuilder.DropColumn(
                name: "AcceptanceDecision",
                table: "Feedbacks");

            migrationBuilder.DropColumn(
                name: "ExternalKey",
                table: "Evidences");

            migrationBuilder.DropColumn(
                name: "CareerDirection",
                table: "Employees");

            migrationBuilder.DropColumn(
                name: "NoPlanReason",
                table: "Employees");

            migrationBuilder.DropColumn(
                name: "ActivatedAt",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "AttentionReason",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "CancelledAt",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "CareerDirection",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "ExternalKey",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "PreviousPlanId",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "Reason",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "StartOn",
                table: "DevelopmentPlans");

            migrationBuilder.DropColumn(
                name: "ExternalKey",
                table: "DevelopmentPlanItems");

            migrationBuilder.DropColumn(
                name: "CancelledAt",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "ExternalKey",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "ReplacesGoalId",
                table: "DevelopmentGoals");

            migrationBuilder.DropColumn(
                name: "SubmittedForAcceptanceAt",
                table: "DevelopmentGoals");

            migrationBuilder.AlterColumn<Guid>(
                name: "ResultId",
                table: "DevelopmentPlans",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_DevelopmentPlans_ResultId",
                table: "DevelopmentPlans",
                column: "ResultId",
                unique: true);
        }
    }
}
