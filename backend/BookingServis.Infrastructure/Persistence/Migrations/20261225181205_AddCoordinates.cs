using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookingServis.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCoordinates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<double>(
                name: "Latitude",
                table: "Accommodations",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Longitude",
                table: "Accommodations",
                type: "double precision",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Accommodations_Latitude_Longitude",
                table: "Accommodations",
                columns: new[] { "Latitude", "Longitude" },
                filter: "\"Status\" = 'Published'");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Accommodations_Latitude_Longitude",
                table: "Accommodations");

            migrationBuilder.DropColumn(
                name: "Latitude",
                table: "Accommodations");

            migrationBuilder.DropColumn(
                name: "Longitude",
                table: "Accommodations");
        }
    }
}
