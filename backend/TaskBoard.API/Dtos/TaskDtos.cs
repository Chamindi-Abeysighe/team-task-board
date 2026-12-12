using System.ComponentModel.DataAnnotations;

namespace TaskBoard.API.Dtos;

// Used for both creating and updating a task
public class SaveTaskRequest
{
    [Required(ErrorMessage = "Title is required.")]
    [StringLength(150, ErrorMessage = "Title must be at most 150 characters.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Title cannot be blank.")]
    public string Title { get; set; } = string.Empty;

    [StringLength(2000, ErrorMessage = "Description must be at most 2000 characters.")]
    public string? Description { get; set; }

    [AllowedValues("To Do", "In Progress", "Done",
        ErrorMessage = "Status must be To Do, In Progress or Done.")]
    public string Status { get; set; } = "To Do";

    [AllowedValues("Low", "Medium", "High",
        ErrorMessage = "Priority must be Low, Medium or High.")]
    public string Priority { get; set; } = "Medium";

    public DateOnly? DueDate { get; set; }

    public string? AssigneeId { get; set; }
}

// Query string for the list endpoint: ?status=&priority=&search=&page=&pageSize=
public class TaskQuery
{
    public string? Status { get; set; }
    public string? Priority { get; set; }
    public string? Search { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Page must be 1 or more.")]
    public int Page { get; set; } = 1;

    [Range(1, 100, ErrorMessage = "PageSize must be between 1 and 100.")]
    public int PageSize { get; set; } = 20;
}

public record TaskResponse(
    int Id,
    int ProjectId,
    string Title,
    string? Description,
    string Status,
    string Priority,
    DateOnly? DueDate,
    string? AssigneeId,
    DateTime CreatedAt,
    DateTime UpdatedAt);

public record PagedResult<T>(List<T> Items, int Page, int PageSize, int TotalCount);