namespace TaskBoard.API.Dtos;

public record OverdueByUserResponse(string UserId, string DisplayName, int OverdueCount);