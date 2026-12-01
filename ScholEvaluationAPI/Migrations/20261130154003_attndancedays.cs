using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ScholEvaluationAPI.Migrations
{
    /// <inheritdoc />
    public partial class attndancedays : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AttendanceDays",
                table: "students",
                type: "TEXT",
                nullable: false,
                defaultValue: "[]");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AttendanceDays",
                table: "students");
        }
    }
}
