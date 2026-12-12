namespace TaskBoard.API.Models;

public class TaskItem
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Status { get; set; } = TaskStatuses.ToDo;
    public string Priority { get; set; } = TaskPriorities.Medium;
    public DateOnly? DueDate { get; set; }
    public string? AssigneeId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public Project? Project { get; set; }
}

public static class TaskStatuses
{
    public const string ToDo = "To Do";
    public const string InProgress = "In Progress";
    public const string Done = "Done";
    public static readonly string[] All = { ToDo, InProgress, Done };
}

public static class TaskPriorities
{
    public const string Low = "Low";
    public const string Medium = "Medium";
    public const string High = "High";
    public static readonly string[] All = { Low, Medium, High };
}