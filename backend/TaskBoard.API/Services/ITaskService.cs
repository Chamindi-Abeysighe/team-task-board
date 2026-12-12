using TaskBoard.API.Dtos;

namespace TaskBoard.API.Services;

public interface ITaskService
{
    Task<PagedResult<TaskResponse>> ListAsync(string userId, int projectId, TaskQuery query);
    Task<TaskResponse> CreateAsync(string userId, int projectId, SaveTaskRequest request);
    Task<TaskResponse> UpdateAsync(string userId, int taskId, SaveTaskRequest request);
    Task DeleteAsync(string userId, int taskId);
}