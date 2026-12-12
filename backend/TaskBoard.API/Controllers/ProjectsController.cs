using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskBoard.API.Dtos;
using TaskBoard.API.Extensions;
using TaskBoard.API.Services;

namespace TaskBoard.API.Controllers;

[ApiController]
[Route("api/projects")]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projects;

    public ProjectsController(IProjectService projects) => _projects = projects;

    [HttpGet]
    public async Task<ActionResult<List<ProjectResponse>>> List()
        => Ok(await _projects.GetForUserAsync(User.GetUserId()));

    [HttpPost]
    public async Task<ActionResult<ProjectResponse>> Create(CreateProjectRequest request)
    {
        var created = await _projects.CreateAsync(User.GetUserId(), request);
        return Created($"/api/projects/{created.Id}", created);   // 201
    }
}