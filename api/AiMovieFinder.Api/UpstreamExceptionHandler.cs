using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics;

namespace AiMovieFinder.Api;

/// <summary>Turns TMDB and Gemini failures into clean responses that reveal no upstream details.</summary>
public sealed class UpstreamExceptionHandler(IProblemDetailsService problemDetails) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct)
    {
        var status = exception switch
        {
            HttpRequestException { StatusCode: HttpStatusCode.NotFound } when context.Request.Method == "GET" => StatusCodes.Status404NotFound,
            HttpRequestException { StatusCode: HttpStatusCode.TooManyRequests } => StatusCodes.Status503ServiceUnavailable,
            HttpRequestException or JsonException => StatusCodes.Status502BadGateway,
            TaskCanceledException when !context.RequestAborted.IsCancellationRequested => StatusCodes.Status504GatewayTimeout,
            _ => 0
        };
        if (status == 0) return false;

        context.Response.StatusCode = status;
        return await problemDetails.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = context,
            ProblemDetails = { Status = status, Title = "The movie service is unavailable right now." }
        });
    }
}
