using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CafeManagementApi.Migrations
{
    /// <inheritdoc />
    public partial class UpdateBookingAndPricingSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Status",
                table: "Bookings",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<DateTime>(
                name: "CancelledAt",
                table: "Bookings",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "Bookings",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "RefundRequired",
                table: "Bookings",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<byte[]>(
                name: "RowVersion",
                table: "Bookings",
                type: "rowversion",
                rowVersion: true,
                nullable: false,
                defaultValue: new byte[0]);

            migrationBuilder.CreateTable(
                name: "Consoles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    ConsoleType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    MaintenanceReason = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Consoles", x => x.Id);
                    table.CheckConstraint("CK_Consoles_Status", "[Status] IN ('Available', 'Maintenance', 'Unavailable')");
                });

            migrationBuilder.InsertData(
                table: "Consoles",
                columns: new[] { "Id", "ConsoleType", "CreatedAt", "IsDeleted", "MaintenanceReason", "Name", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, "PlayStation 5", new DateTime(2026, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, null, "Station 01", "Available", null },
                    { 2, "PlayStation 5", new DateTime(2026, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, null, "Station 02", "Available", null },
                    { 3, "Xbox Series X", new DateTime(2026, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, null, "Station 03", "Available", null },
                    { 4, "Xbox Series S", new DateTime(2026, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, "Controller servicing", "Station 04", "Maintenance", null },
                    { 5, "Nintendo Switch", new DateTime(2026, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, null, "Station 05", "Available", null },
                    { 6, "PlayStation 4", new DateTime(2026, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, null, "Station 06", "Unavailable", null }
                });

            migrationBuilder.AddCheckConstraint(
                name: "CK_PricingRules_Players",
                table: "PricingRules",
                sql: "[NumberOfPlayers] BETWEEN 1 AND 4");

            migrationBuilder.AddCheckConstraint(
                name: "CK_PricingRules_Rate",
                table: "PricingRules",
                sql: "[HourlyRate] > 0");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_Status_EndTime",
                table: "Bookings",
                columns: new[] { "Status", "EndTime" });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_Status_ExpiresAt",
                table: "Bookings",
                columns: new[] { "Status", "ExpiresAt" });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_UserId_CreatedAt",
                table: "Bookings",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.AddCheckConstraint(
                name: "CK_Bookings_Amount",
                table: "Bookings",
                sql: "[HourlyRate] > 0 AND [TotalAmount] = [HourlyRate] * [DurationHours]");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Bookings_Duration",
                table: "Bookings",
                sql: "[DurationHours] BETWEEN 1 AND 5");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Bookings_Players",
                table: "Bookings",
                sql: "[NumberOfPlayers] BETWEEN 1 AND 4");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Bookings_Status",
                table: "Bookings",
                sql: "[Status] IN ('Pending', 'Confirmed', 'Cancelled', 'Expired', 'Completed')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Bookings_TimeRange",
                table: "Bookings",
                sql: "[EndTime] > [StartTime]");

            migrationBuilder.CreateIndex(
                name: "IX_Consoles_Name",
                table: "Consoles",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_Consoles_ConsoleId",
                table: "Bookings",
                column: "ConsoleId",
                principalTable: "Consoles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_Users_UserId",
                table: "Bookings",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_Consoles_ConsoleId",
                table: "Bookings");

            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_Users_UserId",
                table: "Bookings");

            migrationBuilder.DropTable(
                name: "Consoles");

            migrationBuilder.DropCheckConstraint(
                name: "CK_PricingRules_Players",
                table: "PricingRules");

            migrationBuilder.DropCheckConstraint(
                name: "CK_PricingRules_Rate",
                table: "PricingRules");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_Status_EndTime",
                table: "Bookings");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_Status_ExpiresAt",
                table: "Bookings");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_UserId_CreatedAt",
                table: "Bookings");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Bookings_Amount",
                table: "Bookings");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Bookings_Duration",
                table: "Bookings");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Bookings_Players",
                table: "Bookings");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Bookings_Status",
                table: "Bookings");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Bookings_TimeRange",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "CancelledAt",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "RefundRequired",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "RowVersion",
                table: "Bookings");

            migrationBuilder.AlterColumn<int>(
                name: "Status",
                table: "Bookings",
                type: "int",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);
        }
    }
}
