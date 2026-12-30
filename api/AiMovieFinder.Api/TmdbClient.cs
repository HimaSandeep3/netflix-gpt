using System.Net.Http.Headers;
using System.Text.Json;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

namespace AiMovieFinder.Api;

public sealed record Movie(int Id, string? OriginalTitle, string? Overview, string? PosterPath);

public sealed class TmdbClient
{
    private static readonly JsonSerializerOptions Json = new() { PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower };
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(10);

    private readonly HttpClient _http;
    private readonly IMemoryCache _cache;

    public TmdbClient(HttpClient http, IMemoryCache cache, IOptions<TmdbOptions> options)
    {
        _http = http;
        _cache = cache;
        _http.BaseAddress = new Uri(options.Value.BaseUrl);
        _http.Timeout = TimeSpan.FromSeconds(10);
        _http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", options.Value.AccessToken);
    }

    public async Task<IReadOnlyList<Movie>> GetListAsync(string category, CancellationToken ct) =>
        (await _cache.GetOrCreateAsync($"list:{category}", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheDuration;
            return await GetResultsAsync<Movie>($"movie/{category}?language=en-US&page=1", ct);
        }))!;

    public Task<IReadOnlyList<Movie>> SearchAsync(string title, CancellationToken ct) =>
        GetResultsAsync<Movie>($"search/movie?query={Uri.EscapeDataString(title)}&include_adult=false&language=en-US&page=1", ct);

    public async Task<string?> GetTrailerKeyAsync(int movieId, CancellationToken ct)
    {
        var videos = await GetResultsAsync<Video>($"movie/{movieId}/videos?language=en-US", ct);
        return videos
            .Where(v => v.Type == "Trailer" && v.Site == "YouTube")
            .OrderByDescending(v => v.Official)
            .FirstOrDefault()?.Key;
    }

    private async Task<IReadOnlyList<T>> GetResultsAsync<T>(string path, CancellationToken ct)
    {
        var page = await _http.GetFromJsonAsync<Page<T>>(path, Json, ct);
        return page?.Results ?? throw new JsonException("TMDB response had no results.");
    }

    private sealed record Page<T>(IReadOnlyList<T>? Results);

    private sealed record Video(string? Key, string? Site, string? Type, bool Official);
}
