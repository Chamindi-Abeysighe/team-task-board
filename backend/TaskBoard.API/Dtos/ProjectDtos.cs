using System.ComponentModel.DataAnnotations;

namespace TaskBoard.API.Dtos;

public class CreateProjectRequest
{
    [Required(ErrorMessage = "Name is required.")]
    [StringLength(150, ErrorMessage = "Name must be at most 150 characters.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Name cannot be blank.")]
    public string Name { get; set; } = string.Empty;

    [StringLength(2000, ErrorMessage = "Description must be at most 2000 characters.")]
    public string? Description { get; set; }
}

public record ProjectResponse(int Id, string Name, string? Description, DateTime CreatedAt);