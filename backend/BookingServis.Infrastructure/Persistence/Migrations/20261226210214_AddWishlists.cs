using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookingServis.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddWishlists : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "WishlistLists",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WishlistLists", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WishlistLists_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "WishlistItems",
                columns: table => new
                {
                    WishlistListId = table.Column<Guid>(type: "uuid", nullable: false),
                    AccommodationId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WishlistItems", x => new { x.WishlistListId, x.AccommodationId });
                    table.ForeignKey(
                        name: "FK_WishlistItems_Accommodations_AccommodationId",
                        column: x => x.AccommodationId,
                        principalTable: "Accommodations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_WishlistItems_WishlistLists_WishlistListId",
                        column: x => x.WishlistListId,
                        principalTable: "WishlistLists",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_WishlistItems_AccommodationId",
                table: "WishlistItems",
                column: "AccommodationId");

            migrationBuilder.CreateIndex(
                name: "IX_WishlistLists_UserId",
                table: "WishlistLists",
                column: "UserId");

            // Keep the existing favorites: each traveler gets one list named "Wishlist"
            // that holds everything they had saved before.
            migrationBuilder.Sql("""
                INSERT INTO "WishlistLists" ("Id", "UserId", "Name", "CreatedAt")
                SELECT gen_random_uuid(), f."UserId", 'Wishlist', now()
                FROM (SELECT DISTINCT "UserId" FROM "Favorites") f;
                """);

            migrationBuilder.Sql("""
                INSERT INTO "WishlistItems" ("WishlistListId", "AccommodationId", "CreatedAt")
                SELECT l."Id", f."AccommodationId", f."CreatedAt"
                FROM "Favorites" f
                JOIN "WishlistLists" l ON l."UserId" = f."UserId";
                """);

            migrationBuilder.DropTable(
                name: "Favorites");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WishlistItems");

            migrationBuilder.DropTable(
                name: "WishlistLists");

            migrationBuilder.CreateTable(
                name: "Favorites",
                columns: table => new
                {
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    AccommodationId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Favorites", x => new { x.UserId, x.AccommodationId });
                    table.ForeignKey(
                        name: "FK_Favorites_Accommodations_AccommodationId",
                        column: x => x.AccommodationId,
                        principalTable: "Accommodations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Favorites_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Favorites_AccommodationId",
                table: "Favorites",
                column: "AccommodationId");
        }
    }
}
