using System.Security.Claims;

namespace TaskBoard.API.Extensions;

public static class ClaimsPrincipalExtensions
{
    // The Firebase user id of the signed-in user (from the verified token)
    public static string GetUserId(this ClaimsPrincipal user) =>
        user.FindFirst("user_id")?.Value
        ?? throw new InvalidOperationException("No user id in token.");
}