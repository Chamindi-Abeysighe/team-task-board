using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskBoard.API.Dtos;
using TaskBoard.API.Extensions;
using TaskBoard.API.Services;

namespace TaskBoard.API.Controllers;

[ApiController]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _tasks;

    public TasksController(ITaskService tasks) => _tasks = tasks;

    [HttpGet("api/projects/{projectId:int}/tasks")]
    public async Task<ActionResult<PagedResult<TaskResponse>>> List(int projectId, [FromQuery] TaskQuery query)
        => Ok(await _tasks.ListAsync(User.GetUserId(), projectId, query));

    [HttpPost("api/projects/{projectId:int}/tasks")]
    public async Task<ActionResult<TaskResponse>> Create(int projectId, SaveTaskRequest request)
    {
        var created = await _tasks.CreateAsync(User.GetUserId(), projectId, request);
        return Created($"/api/tasks/{created.Id}", created);   // 201
    }

    [HttpPut("api/tasks/{id:int}")]
    public async Task<ActionResult<TaskResponse>> Update(int id, SaveTaskRequest request)
        => Ok(await _tasks.UpdateAsync(User.GetUserId(), id, request));

    [HttpDelete("api/tasks/{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _tasks.DeleteAsync(User.GetUserId(), id);
        return NoContent();   // 204
    }
}