using TaskBoard.API.Dtos;

namespace TaskBoard.API.Services;

public interface IReportService
{
    Task<List<OverdueByUserResponse>> GetOverdueByUserAsync(string userId);
}