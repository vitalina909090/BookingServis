using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookingServis.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddSearchIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_RoomTypes_AccommodationId",
                table: "RoomTypes");

            migrationBuilder.CreateIndex(
                name: "IX_RoomTypes_AccommodationId_PricePerNight",
                table: "RoomTypes",
                columns: new[] { "AccommodationId", "PricePerNight" });

            migrationBuilder.CreateIndex(
                name: "IX_Accommodations_Country_City",
                table: "Accommodations",
                columns: new[] { "Country", "City" },
                filter: "\"Status\" = 'Published'");

            migrationBuilder.CreateIndex(
                name: "IX_Accommodations_CreatedAt",
                table: "Accommodations",
                column: "CreatedAt",
                filter: "\"Status\" = 'Published'");

            migrationBuilder.CreateIndex(
                name: "IX_Accommodations_Type",
                table: "Accommodations",
                column: "Type",
                filter: "\"Status\" = 'Published'");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_RoomTypes_AccommodationId_PricePerNight",
                table: "RoomTypes");

            migrationBuilder.DropIndex(
                name: "IX_Accommodations_Country_City",
                table: "Accommodations");

            migrationBuilder.DropIndex(
                name: "IX_Accommodations_CreatedAt",
                table: "Accommodations");

            migrationBuilder.DropIndex(
                name: "IX_Accommodations_Type",
                table: "Accommodations");

            migrationBuilder.CreateIndex(
                name: "IX_RoomTypes_AccommodationId",
                table: "RoomTypes",
                column: "AccommodationId");
        }
    }
}
