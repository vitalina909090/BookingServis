using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookingServis.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddAccommodations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Accommodations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    OwnerId = table.Column<Guid>(type: "uuid", nullable: false),
                    Status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    Country = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    City = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    Street = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    Building = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    PostalCode = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    Title = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    Description = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: true),
                    CheckInFrom = table.Column<TimeOnly>(type: "time without time zone", nullable: true),
                    CheckOutUntil = table.Column<TimeOnly>(type: "time without time zone", nullable: true),
                    QuietHoursFrom = table.Column<TimeOnly>(type: "time without time zone", nullable: true),
                    PetsAllowed = table.Column<bool>(type: "boolean", nullable: false),
                    SmokingAllowed = table.Column<bool>(type: "boolean", nullable: false),
                    EventsAllowed = table.Column<bool>(type: "boolean", nullable: false),
                    AdditionalRules = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    CheckInMethod = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    CheckInInstructions = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    InstantBook = table.Column<bool>(type: "boolean", nullable: true),
                    MinNights = table.Column<int>(type: "integer", nullable: true),
                    MaxNights = table.Column<int>(type: "integer", nullable: true),
                    AdvanceNoticeDays = table.Column<int>(type: "integer", nullable: true),
                    CancellationPolicy = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    RegistrationNumber = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Accommodations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Accommodations_AspNetUsers_OwnerId",
                        column: x => x.OwnerId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Accommodations_OwnerId",
                table: "Accommodations",
                column: "OwnerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Accommodations");
        }
    }
}
