namespace TaskBoard.API.Models;

public class Project
{
    public int Id { get; set; }
    public string OwnerId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }

    public List<TaskItem> Tasks { get; set; } = new();
}