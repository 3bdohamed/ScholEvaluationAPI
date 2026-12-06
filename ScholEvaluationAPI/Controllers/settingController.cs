using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ScholEvaluationAPI.Data;
using ScholEvaluationAPI.Models;
using SchoolEvaluations.Models;

namespace ScholEvaluationAPI.Controllers
{
    [ApiController]
    [Route("api/setting")]
    public class settingController : Controller
    {
        private readonly appdbcontext _context;
        private readonly ILogger<StudentController> _logger;
        public settingController(appdbcontext appdbcontext, ILogger<StudentController> logger)
        {
            _context = appdbcontext;
            _logger = logger;
        }
        [HttpGet]
        [Route("getAcademicSetting")]
        [Authorize(Roles = "Manager,Student,Teacher")]
        public IActionResult getAcademicSetting()
        {
            AcademicSetting academicsetting = _context.AcademicSettings
                .Include(setting => setting.Holidays)
                .FirstOrDefault();
            if(academicsetting == null)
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
                 _context.AcademicSettings.AddAsync(academicSetting);
                 _context.SaveChangesAsync();
                return NotFound("Academic setting not found.");
            }
            return Ok(academicsetting);
        }
        [HttpPut]
        [Route("updateAcademicSetting")]
        [Authorize(Roles = "Manager")]
        public IActionResult updateAcademicSetting([FromBody] AcademicSetting updatedSetting)
        {
            var existingSetting = _context.AcademicSettings
                .Include(setting => setting.Holidays)
                .FirstOrDefault();
            if(existingSetting == null)
            {
                return NotFound("Academic setting not found.");
            }
            // Update the existing setting with the new values
            if(!string.IsNullOrEmpty(updatedSetting.schoolName))
                existingSetting.schoolName = updatedSetting.schoolName;

            if (!string.IsNullOrEmpty(updatedSetting.Administration))
                existingSetting.Administration = updatedSetting.Administration;

            if (!string.IsNullOrEmpty(updatedSetting.government))
                existingSetting.government = updatedSetting.government;

            if (!string.IsNullOrEmpty(updatedSetting.DefaultLanguage))
                existingSetting.DefaultLanguage = updatedSetting.DefaultLanguage;

            if (updatedSetting.MaxAllowedAbsencesSec1 != null)
                existingSetting.MaxAllowedAbsencesSec1 = updatedSetting.MaxAllowedAbsencesSec1;

            if (updatedSetting.MaxAllowedAbsencesSec2 != null)
                existingSetting.MaxAllowedAbsencesSec2 = updatedSetting.MaxAllowedAbsencesSec2;

            if (updatedSetting.MaxAllowedAbsencesSec3 != null)
                existingSetting.MaxAllowedAbsencesSec3 = updatedSetting.MaxAllowedAbsencesSec3;

            if (updatedSetting.PassingDegreePercentageSec1 != null)
                existingSetting.PassingDegreePercentageSec1 = updatedSetting.PassingDegreePercentageSec1;

            if (updatedSetting.PassingDegreePercentageSec2 != null)
                existingSetting.PassingDegreePercentageSec2 = updatedSetting.PassingDegreePercentageSec2;

            if (updatedSetting.PassingDegreePercentageSec3 != null)
                existingSetting.PassingDegreePercentageSec3 = updatedSetting.PassingDegreePercentageSec3;

            if (updatedSetting.RequiredAttendancePercentageSec1 != null)
                existingSetting.RequiredAttendancePercentageSec1 = updatedSetting.RequiredAttendancePercentageSec1;

            if (updatedSetting.RequiredAttendancePercentageSec2 != null)
                existingSetting.RequiredAttendancePercentageSec2 = updatedSetting.RequiredAttendancePercentageSec2;

            if (updatedSetting.RequiredAttendancePercentageSec3 != null)
                existingSetting.RequiredAttendancePercentageSec3 = updatedSetting.RequiredAttendancePercentageSec3;

            if (updatedSetting.TermEndDate != null)
                existingSetting.TermEndDate = updatedSetting.TermEndDate;

            if (updatedSetting.TermStartDate != null)
                existingSetting.TermStartDate = updatedSetting.TermStartDate;

            if(!string.IsNullOrEmpty(updatedSetting.TermName))
                existingSetting.TermName = updatedSetting.TermName;

            if(updatedSetting.AutoLockOnTermEnd != null)
                existingSetting.AutoLockOnTermEnd = updatedSetting.AutoLockOnTermEnd;

            if(updatedSetting.EnableStudentPortal != null)
                existingSetting.EnableStudentPortal = updatedSetting.EnableStudentPortal;

            if(updatedSetting.IsActive != null)
                existingSetting.IsActive = updatedSetting.IsActive;

            if(updatedSetting.DefaultLanguage != null)
                existingSetting.DefaultLanguage = updatedSetting.DefaultLanguage;
            if (updatedSetting.Holidays != null && updatedSetting.Holidays.Count > 0)
            {
                // Remove existing holidays
                _context.Holidays.RemoveRange(existingSetting.Holidays);
                // Add new holidays
                foreach (var holiday in updatedSetting.Holidays)
                {
                    holiday.AcademicSettingId = existingSetting.Id; // Ensure the AcademicSettingId is set
                    _context.Holidays.Add(holiday);
                }
            }
            // ... update other properties as needed
            _context.SaveChanges();
            return Ok(existingSetting);
        }
        [HttpPost]
        [Route("holiday")]
        [Authorize(Roles = "Manager")]
        public IActionResult addHoliday([FromBody] Holiday newHoliday)
        {
            _logger.LogInformation("Received request to add holiday: {@Holiday}", newHoliday);
            if (newHoliday == null || string.IsNullOrWhiteSpace(newHoliday.Name) || newHoliday.Date == default)
            {
                return BadRequest("Invalid holiday data.");
            }

            var existingSetting = _context.AcademicSettings.FirstOrDefault();
            if (existingSetting == null)
            {
                return NotFound("Academic setting not found.");
            }
           
            var holiday = new Holiday
            {
                Name = newHoliday.Name.Trim(),
                Date = newHoliday.Date,
                AcademicSettingId = existingSetting.Id
            };
            _context.Holidays.Add(holiday);
            _context.SaveChanges();
            return Ok(holiday);
        }

        [HttpPut]
        [Route("holiday/{id}")]
        [Authorize(Roles = "Manager")]
        public IActionResult updateHoliday(int id, [FromBody] Holiday updatedHoliday)
        {
            if (updatedHoliday == null || string.IsNullOrWhiteSpace(updatedHoliday.Name) || updatedHoliday.Date == default)
            {
                return BadRequest("Invalid holiday data.");
            }

            var existingHoliday = _context.Holidays.FirstOrDefault(holiday => holiday.Id == id);
            if (existingHoliday == null)
            {
                return NotFound("Holiday not found.");
            }

            existingHoliday.Name = updatedHoliday.Name.Trim();
            existingHoliday.Date = updatedHoliday.Date;
            _context.SaveChanges();
            return Ok(existingHoliday);
        }

        [HttpDelete]
        [Route("holiday/{id}")]
        [Authorize(Roles = "Manager")]
        public IActionResult deleteHoliday(int id)
        {
            var existingHoliday = _context.Holidays.FirstOrDefault(holiday => holiday.Id == id);
            if (existingHoliday == null)
            {
                return NotFound("Holiday not found.");
            }

            _context.Holidays.Remove(existingHoliday);
            _context.SaveChanges();
            return NoContent();
        }

        [HttpPost]
        [Route("news")]
        [Authorize(Roles = "Manager")]
        public IActionResult addnews([FromBody] news newNews)
        {
            if (newNews == null || string.IsNullOrEmpty(newNews.Title) || string.IsNullOrEmpty(newNews.Content))
            {
                return BadRequest("Invalid news data.");
            }
            newNews.CreatedAt = DateTime.UtcNow;
            newNews.UpdatedAt = DateTime.UtcNow;
            _context.news.Add(newNews);
            _context.SaveChanges();
            return Ok(newNews);
        }
        [HttpDelete]
        [Route("news/{id}")]
        [Authorize(Roles = "Manager")]
        public IActionResult deletenews(int id)
        {
            var existingNews = _context.news.FirstOrDefault(n => n.Id == id);
            if (existingNews == null)
            {
                return NotFound("News not found.");
            }
            _context.news.Remove(existingNews);
            _context.SaveChanges();
            return Ok("News deleted successfully.");
        }
        [HttpPut]
        [Route("news/{id}")]
        [Authorize(Roles = "Manager")]
        public IActionResult updatenews(int id, [FromBody] news updatedNews)
        {
            if (updatedNews == null || string.IsNullOrEmpty(updatedNews.Title) || string.IsNullOrEmpty(updatedNews.Content))
            {
                return BadRequest("Invalid news data.");
            }

            var existingNews = _context.news.FirstOrDefault(n => n.Id == id);
            if (existingNews == null)
            {
                return NotFound("News not found.");
            }

            existingNews.Title = updatedNews.Title;
            existingNews.targeted = updatedNews.targeted;
            existingNews.Content = updatedNews.Content;
            existingNews.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();
            return Ok(existingNews);
        }
        [HttpGet]
        [Route("news")]
        [Authorize(Roles = "Manager,Student,Teacher")]
        public IActionResult getnews()
        {
            var newsList = _context.news.ToList();
            return Ok(newsList);
        }
    }
}
