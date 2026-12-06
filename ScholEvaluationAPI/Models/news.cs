namespace ScholEvaluationAPI.Models
{
    public class news
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? targeted { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
