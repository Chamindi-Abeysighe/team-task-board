using Microsoft.EntityFrameworkCore;
using TaskBoard.API.Data;
using TaskBoard.API.Dtos;
using TaskBoard.API.Exceptions;
using TaskBoard.API.Models;

namespace TaskBoard.API.Services;

public class TaskService : ITaskService
{
    private readonly AppDbContext _db;

    public TaskService(AppDbContext db) => _db = db;

    public async Task<PagedResult<TaskResponse>> ListAsync(string userId, int projectId, TaskQuery query)
    {
        await EnsureProjectOwnedAsync(userId, projectId);

        if (query.Status != null && !TaskStatuses.All.Contains(query.Status))
            throw new ValidationFailedException("status", "Status must be To Do, In Progress or Done.");
        if (query.Priority != null && !TaskPriorities.All.Contains(query.Priority))
            throw new ValidationFailedException("priority", "Priority must be Low, Medium or High.");

        var q = _db.Tasks.AsNoTracking().Where(t => t.ProjectId == projectId);

        if (query.Status != null) q = q.Where(t => t.Status == query.Status);
        if (query.Priority != null) q = q.Where(t => t.Priority == query.Priority);
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var search = query.Search.Trim();
            q = q.Where(t => t.Title.Contains(search));
        }

        var total = await q.CountAsync();

        var items = await q
            .OrderByDescending(t => t.CreatedAt)
            .ThenByDescending(t => t.Id)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(t => new TaskResponse(t.Id, t.ProjectId, t.Title, t.Description, t.Status,
                t.Priority, t.DueDate, t.AssigneeId, t.CreatedAt, t.UpdatedAt))
            .ToListAsync();

        return new PagedResult<TaskResponse>(items, query.Page, query.PageSize, total);
    }

    public async Task<TaskResponse> CreateAsync(string userId, int projectId, SaveTaskRequest request)
    {
        await EnsureProjectOwnedAsync(userId, projectId);

        var assigneeId = Clean(request.AssigneeId);
        await EnsureAssigneeExistsAsync(assigneeId);

        // A new task cannot have a due date in the past
        if (request.DueDate is { } due && due < Today())
            throw new ValidationFailedException("dueDate", "Due date cannot be in the past.");

        var task = new TaskItem
        {
            ProjectId = projectId,
            Title = request.Title.Trim(),
            Description = Clean(request.Description),
            Status = request.Status,
            Priority = request.Priority,
            DueDate = request.DueDate,
            AssigneeId = assigneeId
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();
        return Map(task);
    }

    public async Task<TaskResponse> UpdateAsync(string userId, int taskId, SaveTaskRequest request)
    {
        var task = await FindOwnedTaskAsync(userId, taskId);

        var assigneeId = Clean(request.AssigneeId);
        await EnsureAssigneeExistsAsync(assigneeId);

        // Only reject a past date if the user is changing it, so an already-overdue
        // task can still be edited or moved to Done.
        if (request.DueDate is { } due && due < Today() && due != task.DueDate)
            throw new ValidationFailedException("dueDate", "Due date cannot be in the past.");

        task.Title = request.Title.Trim();
        task.Description = Clean(request.Description);
        task.Status = request.Status;
        task.Priority = request.Priority;
        task.DueDate = request.DueDate;
        task.AssigneeId = assigneeId;

        await _db.SaveChangesAsync();
        return Map(task);
    }

    public async Task DeleteAsync(string userId, int taskId)
    {
        var task = await FindOwnedTaskAsync(userId, taskId);
        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();
    }

    // ---- helpers ----

    private async Task EnsureProjectOwnedAsync(string userId, int projectId)
    {
        var owned = await _db.Projects.AnyAsync(p => p.Id == projectId && p.OwnerId == userId);
        if (!owned) throw new NotFoundException("Project not found.");
    }

    private async Task<TaskItem> FindOwnedTaskAsync(string userId, int taskId)
    {
        var task = await _db.Tasks
            .FirstOrDefaultAsync(t => t.Id == taskId && t.Project!.OwnerId == userId);
        return task ?? throw new NotFoundException("Task not found.");
    }

    private async Task EnsureAssigneeExistsAsync(string? assigneeId)
    {
        if (assigneeId == null) return;
        if (!await _db.Users.AnyAsync(u => u.Id == assigneeId))
            throw new ValidationFailedException("assigneeId", "Assignee does not exist.");
    }

    private static DateOnly Today() => DateOnly.FromDateTime(DateTime.Today);

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static TaskResponse Map(TaskItem t) =>
        new(t.Id, t.ProjectId, t.Title, t.Description, t.Status, t.Priority,
            t.DueDate, t.AssigneeId, t.CreatedAt, t.UpdatedAt);
}