using Microsoft.EntityFrameworkCore;
using TaskBoard.API.Data;
using TaskBoard.API.Dtos;
using TaskBoard.API.Models;

namespace TaskBoard.API.Services;

public class ProjectService : IProjectService
{
    private readonly AppDbContext _db;

    public ProjectService(AppDbContext db) => _db = db;

    public async Task<List<ProjectResponse>> GetForUserAsync(string userId)
    {
        // The Where clause is the ownership check: only this user's projects
        return await _db.Projects
            .AsNoTracking()
            .Where(p => p.OwnerId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new ProjectResponse(p.Id, p.Name, p.Description, p.CreatedAt))
            .ToListAsync();
    }

    public async Task<ProjectResponse> CreateAsync(string userId, CreateProjectRequest request)
    {
        var project = new Project
        {
            OwnerId = userId,   // always taken from the verified token, never from the request body
            Name = request.Name.Trim(),
            Description = request.Description?.Trim()
        };

        _db.Projects.Add(project);
        await _db.SaveChangesAsync();

        return new ProjectResponse(project.Id, project.Name, project.Description, project.CreatedAt);
    }
}