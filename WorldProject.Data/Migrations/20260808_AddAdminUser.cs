using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WorldProject.Data.Migrations
{
    public partial class AddAdminUser : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Username", "Email", "Password", "Role", "IsLocked", "Points" },
                values: new object[,]
                {
                    { "AhYakir", "admin@ahyakir.com", "admin123", "Admin", false, 1000 },
                    { "DemoUser", "demo@example.com", "demo123", "User", false, 0 }
                });
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Email",
                keyValue: "admin@ahyakir.com");

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Email",
                keyValue: "demo@example.com");
        }
    }
}
