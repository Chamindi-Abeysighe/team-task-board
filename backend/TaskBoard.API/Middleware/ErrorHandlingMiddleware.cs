using TaskBoard.API.Dtos;
using TaskBoard.API.Exceptions;

namespace TaskBoard.API.Middleware;

public class ErrorHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ErrorHandlingMiddleware> _logger;

    public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (NotFoundException ex)
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            await context.Response.WriteAsJsonAsync(new ApiError(404, "NotFound", ex.Message));
        }
        catch (ValidationFailedException ex)
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            var details = new Dictionary<string, string[]> { [ex.Field] = new[] { ex.Message } };
            await context.Response.WriteAsJsonAsync(
                new ApiError(400, "ValidationFailed", "One or more fields are invalid.", details));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled error");
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
            await context.Response.WriteAsJsonAsync(
                new ApiError(500, "ServerError", "Something went wrong."));
        }
    }
}