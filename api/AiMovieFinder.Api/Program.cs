using System.Threading.RateLimiting;
using AiMovieFinder.Api;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

const string RecommendationsPolicy = "recommendations";
const int MaxQueryLength = 200;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

builder.Services.AddOptions<FirebaseOptions>().BindConfiguration("Firebase").ValidateDataAnnotations().ValidateOnStart();
builder.Services.AddOptions<TmdbOptions>().BindConfiguration("Tmdb").ValidateDataAnnotations().ValidateOnStart();
builder.Services.AddOptions<GeminiOptions>().BindConfiguration("Gemini").ValidateDataAnnotations().ValidateOnStart();

builder.Services.AddMemoryCache();
builder.Services.AddHttpClient<TmdbClient>();
builder.Services.AddHttpClient<GeminiClient>();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<UpstreamExceptionHandler>();

builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins(config.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
    .WithMethods("GET", "POST")
    .WithHeaders("Authorization", "Content-Type")));

// Checks the signature, issuer, audience and expiry as described in
// https://firebase.google.com/docs/auth/admin/verify-id-tokens
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
builder.Services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
    .Configure<IOptions<FirebaseOptions>>((jwt, firebase) =>
    {
        var issuer = $"https://securetoken.google.com/{firebase.Value.ProjectId}";
        jwt.Authority = issuer;
        jwt.MapInboundClaims = false;
        jwt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = issuer,
            ValidAudience = firebase.Value.ProjectId,
            ValidAlgorithms = [SecurityAlgorithms.RsaSha256],
            NameClaimType = "sub"
        };
    });

// Every endpoint needs a verified email unless it opts out
builder.Services.AddAuthorizationBuilder().SetFallbackPolicy(new AuthorizationPolicyBuilder()
    .RequireAuthenticatedUser()
    .RequireAssertion(c => !string.IsNullOrEmpty(c.User.FindFirst("sub")?.Value))
    .RequireClaim("email_verified", "true")
    .Build());

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(c => PerMinute(c, 120));
    options.AddPolicy(RecommendationsPolicy, c => PerMinute(c, 10));
});

var app = builder.Build();

app.UseExceptionHandler();
app.UseCors();
app.UseAuthentication();
app.UseRateLimiter();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok()).AllowAnonymous();

var categories = new Dictionary<string, string>
{
    ["now-playing"] = "now_playing",
    ["popular"] = "popular",
    ["top-rated"] = "top_rated",
    ["upcoming"] = "upcoming"
};

app.MapGet("/api/movies/{category}", async (string category, TmdbClient tmdb, CancellationToken ct) =>
    categories.TryGetValue(category, out var tmdbCategory)
        ? Results.Ok(await tmdb.GetListAsync(tmdbCategory, ct))
        : Results.NotFound());

app.MapGet("/api/movies/{id:int}/trailer", async (int id, TmdbClient tmdb, CancellationToken ct) =>
    Results.Ok(new { key = await tmdb.GetTrailerKeyAsync(id, ct) }));

app.MapPost("/api/recommendations", async (RecommendationRequest request, GeminiClient gemini, TmdbClient tmdb, CancellationToken ct) =>
{
    var query = request.Query?.Trim();
    if (string.IsNullOrEmpty(query) || query.Length > MaxQueryLength)
        return Results.Problem($"Query must be 1 to {MaxQueryLength} characters.", statusCode: StatusCodes.Status400BadRequest);

    var titles = await gemini.SuggestTitlesAsync(query, ct);
    var rows = await Task.WhenAll(titles.Select(async title => new { title, movies = await tmdb.SearchAsync(title, ct) }));
    return Results.Ok(rows.Where(row => row.movies.Count > 0));
}).RequireRateLimiting(RecommendationsPolicy);

app.Run();

// Limits signed-in users individually; anonymous calls share a limit per IP address
static RateLimitPartition<string> PerMinute(HttpContext context, int permits) =>
    RateLimitPartition.GetFixedWindowLimiter(
        context.User.FindFirst("sub")?.Value is { Length: > 0 } uid ? $"user:{uid}" : $"ip:{context.Connection.RemoteIpAddress}",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = permits, Window = TimeSpan.FromMinutes(1) });

public sealed record RecommendationRequest(string? Query);

public partial class Program;
