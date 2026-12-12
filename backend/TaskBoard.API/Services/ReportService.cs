using Microsoft.EntityFrameworkCore;
using TaskBoard.API.Data;
using TaskBoard.API.Dtos;

namespace TaskBoard.API.Services;

public class ReportService : IReportService
{
    private readonly AppDbContext _db;

    public ReportService(AppDbContext db) => _db = db;

    // Shape of one row returned by the SQL query below
    private class OverdueRow
    {
        public string UserId { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public long OverdueCount { get; set; }
    }

    public async Task<List<OverdueByUserResponse>> GetOverdueByUserAsync(string userId)
    {
        // One query: JOIN users, tasks and projects, then GROUP BY assignee.
        // Only projects owned by the signed-in user are counted.
        // {userId} is sent as a SQL parameter, so it is safe from SQL injection.
        var rows = await _db.Database.SqlQuery<OverdueRow>($@"
            SELECT u.id AS UserId,
                   u.display_name AS DisplayName,
                   COUNT(t.id) AS OverdueCount
            FROM users u
            JOIN tasks t ON t.assignee_id = u.id
            JOIN projects p ON p.id = t.project_id
            WHERE p.owner_id = {userId}
              AND t.due_date < CURDATE()
              AND t.status <> 'Done'
            GROUP BY u.id, u.display_name
            ORDER BY OverdueCount DESC")
            .ToListAsync();

        return rows
            .Select(r => new OverdueByUserResponse(r.UserId, r.DisplayName, (int)r.OverdueCount))
            .ToList();
    }
}