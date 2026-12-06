using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace SchoolEvaluations.Models
{
    public class AcademicSetting
    {
        [Key]
        public int Id { get; set; }
        //local information
        public string schoolName { get; set; } = string.Empty;
        public string government { get; set; } = string.Empty;
        public string Administration { get; set; } = string.Empty;

        // --- 1. Term Identity & Dates ---
        [Required, MaxLength(150)]
        public string TermName { get; set; } = string.Empty;
        [Required]
        public DateOnly TermStartDate { get; set; }

        [Required]
        public DateOnly TermEndDate { get; set; }

        // --- 2. Attendance Rules ---
        [Range(0, 100)]
        public decimal RequiredAttendancePercentageSec1 { get; set; } = 75.0m;
        [Range(0, 100)]
        public decimal RequiredAttendancePercentageSec2 { get; set; } = 75.0m;
        [Range(0, 100)]
        public decimal RequiredAttendancePercentageSec3 { get; set; } = 75.0m;

        public int? MaxAllowedAbsencesSec1 { get; set; } = 30;
        public int? MaxAllowedAbsencesSec2 { get; set; } = 30;
        public int? MaxAllowedAbsencesSec3 { get; set; } = 30;

        // --- 3. Grading & Evaluation Rules ---
        [Range(0, 100)]
        public decimal PassingDegreePercentageSec1 { get; set; } = 60.0m;
        [Range(0, 100)]
        public decimal PassingDegreePercentageSec2 { get; set; } = 60.0m;
        [Range(0, 100)]
        public decimal PassingDegreePercentageSec3 { get; set; } = 60.0m;


        /// <summary>
        /// Null = unlimited attempts per exercise.
        /// </summary>
        //public int? MaxExerciseAttempts { get; set; } = 3;
        //public bool AllowLateSubmissions { get; set; } = false;
        //public bool ShowCorrectAnswersAfterSubmit { get; set; } = true;



        // --- 4. System & Portal Controls ---
        public bool AutoLockOnTermEnd { get; set; } = true;

        public bool EnableStudentPortal { get; set; } = true;

        [MaxLength(5)]
        public string DefaultLanguage { get; set; } = "en"; // "en" or "ar"

        public bool IsActive { get; set; } = true;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Property
        public ICollection<Holiday> Holidays { get; set; } = new List<Holiday>();
    }
}