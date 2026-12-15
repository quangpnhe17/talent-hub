using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddMentorProfiles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "MentorProfiles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    EmployeeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    FocusArea = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Expertise = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    MaxMentees = table.Column<int>(type: "int", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    RowVersion = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MentorProfiles", x => x.Id);
                    table.CheckConstraint("CK_MentorProfiles_MaxMentees", "[MaxMentees] BETWEEN 1 AND 20");
                    table.ForeignKey(
                        name: "FK_MentorProfiles_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_MentorProfiles_EmployeeId",
                table: "MentorProfiles",
                column: "EmployeeId",
                unique: true);

            // Backfill: mọi nhân sự đang/đã làm Mentor được đăng ký hồ sơ Mentor để dữ liệu cũ vẫn hợp lệ.
            migrationBuilder.Sql(@"
INSERT INTO MentorProfiles (Id, EmployeeId, FocusArea, Expertise, MaxMentees, IsActive, CreatedAt, UpdatedAt)
SELECT NEWID(), e.Id,
       CASE WHEN e.Title LIKE N'%Quản lý dự án%' THEN 'ProjectManagement' WHEN e.Title LIKE N'%nghiệp vụ%' THEN 'BusinessDomain'
            WHEN e.Title LIKE N'%kiểm thử%' THEN 'Quality' WHEN e.Title LIKE N'%giám đốc%' THEN 'Leadership' ELSE 'Technical' END,
       LEFT(CASE WHEN LEN(e.Title) > 0 THEN e.Title ELSE N'Mentor' END, 300),
       CASE WHEN x.OpenCount > 20 THEN 20 WHEN x.OpenCount < 3 THEN 3 ELSE x.OpenCount END,
       1, SYSUTCDATETIME(), SYSUTCDATETIME()
FROM Employees e
JOIN (SELECT MentorId, SUM(CASE WHEN EndExclusive IS NULL OR EndExclusive > CAST(SYSUTCDATETIME() AS date) THEN 1 ELSE 0 END) AS OpenCount
      FROM MentorAssignments GROUP BY MentorId) x ON x.MentorId = e.Id;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "MentorProfiles");
        }
    }
}
