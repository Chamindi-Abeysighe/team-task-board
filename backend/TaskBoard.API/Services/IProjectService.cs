using TaskBoard.API.Dtos;

namespace TaskBoard.API.Services;

public interface IProjectService
{
    Task<List<ProjectResponse>> GetForUserAsync(string userId);
    Task<ProjectResponse> CreateAsync(string userId, CreateProjectRequest request);
}