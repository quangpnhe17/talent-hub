using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TalentHub.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSysAdminRole : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Users_RolesMask",
                table: "Users");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Users_RolesMask",
                table: "Users",
                sql: "[RolesMask] >= 1 AND [RolesMask] <= 15 AND ([RolesMask] & 1) = 1");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Users_RolesMask",
                table: "Users");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Users_RolesMask",
                table: "Users",
                sql: "[RolesMask] >= 1 AND [RolesMask] <= 7 AND ([RolesMask] & 1) = 1");
        }
    }
}
