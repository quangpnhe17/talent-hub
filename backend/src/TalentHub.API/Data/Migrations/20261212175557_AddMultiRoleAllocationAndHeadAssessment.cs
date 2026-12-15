using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddMultiRoleAllocationAndHeadAssessment : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AssessmentTemplates_CycleId_Source",
                table: "AssessmentTemplates");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTemplates_Source",
                table: "AssessmentTemplates");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTasks_Source",
                table: "AssessmentTasks");

            migrationBuilder.AddColumn<int>(
                name: "AllocationPercent",
                table: "ProjectAssignments",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "NeedsAllocationReview",
                table: "ProjectAssignments",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "EligibleDays",
                table: "CycleParticipants",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "ExpectedHeadEffortDays",
                table: "CycleParticipants",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "ExpectedPerfEffortDays",
                table: "CycleParticipants",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "ExpectedPmEffortDays",
                table: "CycleParticipants",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "ExpectedTlEffortDays",
                table: "CycleParticipants",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "SegmentsSnapshotJson",
                table: "CycleParticipants",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "UncoveredHeadEffortDays",
                table: "CycleParticipants",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "UncoveredPmEffortDays",
                table: "CycleParticipants",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "UncoveredTlEffortDays",
                table: "CycleParticipants",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "TargetRole",
                table: "AssessmentTemplates",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "AssignmentKey",
                table: "AssessmentTasks",
                type: "varchar(260)",
                unicode: false,
                maxLength: 260,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(200)",
                oldUnicode: false,
                oldMaxLength: 200);

            migrationBuilder.AddColumn<int>(
                name: "AllocationPercent",
                table: "AssessmentTasks",
                type: "int",
                nullable: false,
                defaultValue: 100);

            migrationBuilder.AddColumn<decimal>(
                name: "EffectiveEffortDays",
                table: "AssessmentTasks",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "EvaluateeRole",
                table: "AssessmentTasks",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SegmentKey",
                table: "AssessmentTasks",
                type: "varchar(160)",
                unicode: false,
                maxLength: 160,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "BreakdownJson",
                table: "AssessmentResults",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "HeadCoverage",
                table: "AssessmentResults",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "HeadScore",
                table: "AssessmentResults",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "InsufficientReasonsJson",
                table: "AssessmentResults",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "PerformanceCoverage",
                table: "AssessmentResults",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "ProjectParticipationRatio",
                table: "AssessmentResults",
                type: "decimal(9,4)",
                precision: 9,
                scale: 4,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<int>(
                name: "ScoringVersion",
                table: "AssessmentResults",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.AddColumn<int>(
                name: "ScoringVersion",
                table: "AssessmentCycles",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.CreateTable(
                name: "ProjectHeadAssignments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    HeadEmployeeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StartOn = table.Column<DateOnly>(type: "date", nullable: false),
                    EndExclusive = table.Column<DateOnly>(type: "date", nullable: true),
                    EndReason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    RowVersion = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectHeadAssignments", x => x.Id);
                    table.CheckConstraint("CK_ProjectHeadAssignments_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");
                    table.ForeignKey(
                        name: "FK_ProjectHeadAssignments_Employees_HeadEmployeeId",
                        column: x => x.HeadEmployeeId,
                        principalTable: "Employees",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ProjectHeadAssignments_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectAssignments_EmployeeId_StartOn_EndExclusive",
                table: "ProjectAssignments",
                columns: new[] { "EmployeeId", "StartOn", "EndExclusive" });

            migrationBuilder.AddCheckConstraint(
                name: "CK_ProjectAssignments_Allocation",
                table: "ProjectAssignments",
                sql: "[AllocationPercent] IS NULL OR ([AllocationPercent] >= 1 AND [AllocationPercent] <= 100)");

            migrationBuilder.CreateIndex(
                name: "IX_AssessmentTemplates_CycleId_Source_TargetRole",
                table: "AssessmentTemplates",
                columns: new[] { "CycleId", "Source", "TargetRole" },
                unique: true);

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTemplates_Source",
                table: "AssessmentTemplates",
                sql: "[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTemplates_TargetRole",
                table: "AssessmentTemplates",
                sql: "[TargetRole] IS NULL OR [TargetRole] IN ('PM', 'TL', 'Member')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTasks_Allocation",
                table: "AssessmentTasks",
                sql: "[AllocationPercent] >= 1 AND [AllocationPercent] <= 100");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTasks_EffectiveEffort",
                table: "AssessmentTasks",
                sql: "[EffectiveEffortDays] >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTasks_EvaluateeRole",
                table: "AssessmentTasks",
                sql: "[EvaluateeRole] IS NULL OR [EvaluateeRole] IN ('PM', 'TL', 'Member')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTasks_Source",
                table: "AssessmentTasks",
                sql: "[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentResults_ScoringVersion",
                table: "AssessmentResults",
                sql: "[ScoringVersion] IN (1, 2)");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentCycles_ScoringVersion",
                table: "AssessmentCycles",
                sql: "[ScoringVersion] IN (1, 2)");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectHeadAssignments_HeadEmployeeId",
                table: "ProjectHeadAssignments",
                column: "HeadEmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectHeadAssignments_ProjectId_StartOn",
                table: "ProjectHeadAssignments",
                columns: new[] { "ProjectId", "StartOn" });

            // Safe conditional backfill for legacy ProjectAssignments:
            // - Non-overlapping assignments receive AllocationPercent = 100, NeedsAllocationReview = 0.
            // - Overlapping assignments (multi-project concurrent or multi-role in same project) keep AllocationPercent = NULL
            //   and are flagged NeedsAllocationReview = 1 for explicit HRBP confirmation (never fabricate or auto-split).
            // - Never auto-assign ProjectHeadAssignments retroactively.
            migrationBuilder.Sql(@"
                UPDATE pa
                SET AllocationPercent = CASE
                        WHEN EXISTS (
                            SELECT 1
                            FROM ProjectAssignments other
                            WHERE other.EmployeeId = pa.EmployeeId
                              AND other.Id <> pa.Id
                              AND other.StartOn < ISNULL(pa.EndExclusive, '9999-12-31')
                              AND pa.StartOn < ISNULL(other.EndExclusive, '9999-12-31')
                        ) THEN NULL
                        ELSE 100
                    END,
                    NeedsAllocationReview = CASE
                        WHEN EXISTS (
                            SELECT 1
                            FROM ProjectAssignments other
                            WHERE other.EmployeeId = pa.EmployeeId
                              AND other.Id <> pa.Id
                              AND other.StartOn < ISNULL(pa.EndExclusive, '9999-12-31')
                              AND pa.StartOn < ISNULL(other.EndExclusive, '9999-12-31')
                        ) THEN 1
                        ELSE 0
                    END
                FROM ProjectAssignments pa
                WHERE pa.AllocationPercent IS NULL;

                UPDATE AssessmentTasks
                SET EffectiveEffortDays = CASE WHEN Source = 'Self' THEN 0 ELSE CAST(ObservedDays AS decimal(9,4)) END
                WHERE EffectiveEffortDays = 0;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProjectHeadAssignments");

            migrationBuilder.DropIndex(
                name: "IX_ProjectAssignments_EmployeeId_StartOn_EndExclusive",
                table: "ProjectAssignments");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ProjectAssignments_Allocation",
                table: "ProjectAssignments");

            migrationBuilder.DropIndex(
                name: "IX_AssessmentTemplates_CycleId_Source_TargetRole",
                table: "AssessmentTemplates");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTemplates_Source",
                table: "AssessmentTemplates");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTemplates_TargetRole",
                table: "AssessmentTemplates");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTasks_Allocation",
                table: "AssessmentTasks");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTasks_EffectiveEffort",
                table: "AssessmentTasks");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTasks_EvaluateeRole",
                table: "AssessmentTasks");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentTasks_Source",
                table: "AssessmentTasks");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentResults_ScoringVersion",
                table: "AssessmentResults");

            migrationBuilder.DropCheckConstraint(
                name: "CK_AssessmentCycles_ScoringVersion",
                table: "AssessmentCycles");

            migrationBuilder.DropColumn(
                name: "AllocationPercent",
                table: "ProjectAssignments");

            migrationBuilder.DropColumn(
                name: "NeedsAllocationReview",
                table: "ProjectAssignments");

            migrationBuilder.DropColumn(
                name: "EligibleDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "ExpectedHeadEffortDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "ExpectedPerfEffortDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "ExpectedPmEffortDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "ExpectedTlEffortDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "SegmentsSnapshotJson",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "UncoveredHeadEffortDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "UncoveredPmEffortDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "UncoveredTlEffortDays",
                table: "CycleParticipants");

            migrationBuilder.DropColumn(
                name: "TargetRole",
                table: "AssessmentTemplates");

            migrationBuilder.DropColumn(
                name: "AllocationPercent",
                table: "AssessmentTasks");

            migrationBuilder.DropColumn(
                name: "EffectiveEffortDays",
                table: "AssessmentTasks");

            migrationBuilder.DropColumn(
                name: "EvaluateeRole",
                table: "AssessmentTasks");

            migrationBuilder.DropColumn(
                name: "SegmentKey",
                table: "AssessmentTasks");

            migrationBuilder.DropColumn(
                name: "BreakdownJson",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "HeadCoverage",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "HeadScore",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "InsufficientReasonsJson",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "PerformanceCoverage",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "ProjectParticipationRatio",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "ScoringVersion",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "ScoringVersion",
                table: "AssessmentCycles");

            migrationBuilder.AlterColumn<string>(
                name: "AssignmentKey",
                table: "AssessmentTasks",
                type: "varchar(200)",
                unicode: false,
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(260)",
                oldUnicode: false,
                oldMaxLength: 260);

            migrationBuilder.CreateIndex(
                name: "IX_AssessmentTemplates_CycleId_Source",
                table: "AssessmentTemplates",
                columns: new[] { "CycleId", "Source" },
                unique: true);

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTemplates_Source",
                table: "AssessmentTemplates",
                sql: "[Source] IN ('PM', 'TL', 'Mentor', 'Self')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_AssessmentTasks_Source",
                table: "AssessmentTasks",
                sql: "[Source] IN ('PM', 'TL', 'Mentor', 'Self')");
        }
    }
}
