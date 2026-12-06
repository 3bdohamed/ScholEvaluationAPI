using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ScholEvaluationAPI.Migrations
{
    /// <inheritdoc />
    public partial class academicsetting : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AcademicSettings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    schoolName = table.Column<string>(type: "TEXT", nullable: false),
                    government = table.Column<string>(type: "TEXT", nullable: false),
                    Administration = table.Column<string>(type: "TEXT", nullable: false),
                    TermName = table.Column<string>(type: "TEXT", maxLength: 150, nullable: false),
                    TermStartDate = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    TermEndDate = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    RequiredAttendancePercentageSec1 = table.Column<decimal>(type: "TEXT", nullable: false),
                    RequiredAttendancePercentageSec2 = table.Column<decimal>(type: "TEXT", nullable: false),
                    RequiredAttendancePercentageSec3 = table.Column<decimal>(type: "TEXT", nullable: false),
                    MaxAllowedAbsencesSec1 = table.Column<int>(type: "INTEGER", nullable: true),
                    MaxAllowedAbsencesSec2 = table.Column<int>(type: "INTEGER", nullable: true),
                    MaxAllowedAbsencesSec3 = table.Column<int>(type: "INTEGER", nullable: true),
                    PassingDegreePercentageSec1 = table.Column<decimal>(type: "TEXT", nullable: false),
                    PassingDegreePercentageSec2 = table.Column<decimal>(type: "TEXT", nullable: false),
                    PassingDegreePercentageSec3 = table.Column<decimal>(type: "TEXT", nullable: false),
                    AutoLockOnTermEnd = table.Column<bool>(type: "INTEGER", nullable: false),
                    EnableStudentPortal = table.Column<bool>(type: "INTEGER", nullable: false),
                    DefaultLanguage = table.Column<string>(type: "TEXT", maxLength: 5, nullable: false),
                    IsActive = table.Column<bool>(type: "INTEGER", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AcademicSettings", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "news",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Title = table.Column<string>(type: "TEXT", nullable: false),
                    targeted = table.Column<string>(type: "TEXT", nullable: true),
                    Content = table.Column<string>(type: "TEXT", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_news", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Holidays",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Date = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    AcademicSettingId = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Holidays", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Holidays_AcademicSettings_AcademicSettingId",
                        column: x => x.AcademicSettingId,
                        principalTable: "AcademicSettings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Holidays_AcademicSettingId",
                table: "Holidays",
                column: "AcademicSettingId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Holidays");

            migrationBuilder.DropTable(
                name: "news");

            migrationBuilder.DropTable(
                name: "AcademicSettings");
        }
    }
}
