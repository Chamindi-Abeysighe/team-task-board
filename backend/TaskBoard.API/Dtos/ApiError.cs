namespace TaskBoard.API.Dtos;

// The one error shape used by the whole API
public record ApiError(
    int Status,
    string Error,
    string Message,
    Dictionary<string, string[]>? Details = null);