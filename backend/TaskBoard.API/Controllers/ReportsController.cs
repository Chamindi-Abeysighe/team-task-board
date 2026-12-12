using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskBoard.API.Dtos;
using TaskBoard.API.Extensions;
using TaskBoard.API.Services;

namespace TaskBoard.API.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reports;

    public ReportsController(IReportService reports) => _reports = reports;

    [HttpGet("overdue-by-user")]
    public async Task<ActionResult<List<OverdueByUserResponse>>> OverdueByUser()
        => Ok(await _reports.GetOverdueByUserAsync(User.GetUserId()));
}