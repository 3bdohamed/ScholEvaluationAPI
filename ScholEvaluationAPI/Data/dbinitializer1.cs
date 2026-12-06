using Microsoft.AspNetCore.Identity;
using ScholEvaluationAPI.Models;
using SchoolEvaluations.Models;
namespace ScholEvaluationAPI.Data
{
    public static class dbinitializer1
    {
        public static readonly PasswordHasher<Manegar> _hasher = new PasswordHasher<Manegar>();
        public static async Task SeedManagerAsync(appdbcontext context)
        {
            if (!context.Manegars.Any())
            {
                var manager = new Manegar
                {
                    Name = "admin_manager",
                    addexercise = true,
                    addsubject = true,
                    addteacher = true,
                    addstudent = true,
                    linkteachertostudent = true,
                    isOnlyManegar = true
                };
                manager.Password = _hasher.HashPassword(manager, "superpassword123!");
                await context.Manegars.AddAsync(manager);
                await context.SaveChangesAsync();
               
            }
        }
        public static async Task SeedAcademicSettingAsync(appdbcontext context)
        {
            if (!context.AcademicSettings.Any())
            {
                var academicSetting = new AcademicSetting
                {
                    schoolName = "Default School",
                    government = "Default Government",
                    Administration = "Default Administration",
                    TermName = "Default Term",
                    TermStartDate = DateOnly.FromDateTime(DateTime.UtcNow),
                    TermEndDate = DateOnly.FromDateTime(DateTime.UtcNow.AddMonths(3)),
                    RequiredAttendancePercentageSec1 = 75.0m,
                    RequiredAttendancePercentageSec2 = 75.0m,
                    RequiredAttendancePercentageSec3 = 75.0m,
                    MaxAllowedAbsencesSec1 = 30,
                    MaxAllowedAbsencesSec2 = 30,
                    MaxAllowedAbsencesSec3 = 30,
                    PassingDegreePercentageSec1 = 60.0m,
                    PassingDegreePercentageSec2 = 60.0m,
                    PassingDegreePercentageSec3 = 60.0m,
                    AutoLockOnTermEnd = true,
                    EnableStudentPortal = true
                };
                await context.AcademicSettings.AddAsync(academicSetting);
                await context.SaveChangesAsync();
            }
        }
    }
}
