namespace SchoolEvaluations.Models
{
    public class Holiday
    { public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public DateOnly Date { get; set; }
        public int AcademicSettingId { get; set; }
        public AcademicSetting? AcademicSetting { get; set; } = null!;
    }
}