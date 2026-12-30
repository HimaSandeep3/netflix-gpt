using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Http;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;

namespace AiMovieFinder.Api.Tests;

public sealed class ApiTests : IDisposable
{
    private const string Project = "test-project";
    private const string Site = "https://site.example";
    private static readonly RsaSecurityKey Key = new(RSA.Create(2048));

    private readonly FakeUpstream _upstream = new();
    private readonly WebApplicationFactory<Program> _factory;

    public ApiTests() => _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(host =>
    {
        host.UseEnvironment("Production");
        host.UseSetting("Firebase:ProjectId", Project);
        host.UseSetting("Cors:AllowedOrigins:0", Site);
        host.UseSetting("Tmdb:AccessToken", "tmdb-secret");
        host.UseSetting("Gemini:ApiKey", "gemini-secret");
        host.ConfigureTestServices(services =>
        {
            services.ConfigureAll<HttpClientFactoryOptions>(o =>
                o.HttpMessageHandlerBuilderActions.Add(b => b.PrimaryHandler = _upstream));
            services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, o =>
            {
                var oidc = new OpenIdConnectConfiguration { Issuer = $"https://securetoken.google.com/{Project}" };
                oidc.SigningKeys.Add(Key);
                o.ConfigurationManager = new StaticConfigurationManager<OpenIdConnectConfiguration>(oidc);
            });
        });
    });

    public void Dispose() => _factory.Dispose();

    private static string Token(string sub = "user-1", bool verified = true, string audience = Project,
        string issuer = $"https://securetoken.google.com/{Project}", int expiresInMinutes = 60, RsaSecurityKey? key = null) =>
        new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = issuer,
            Audience = audience,
            IssuedAt = DateTime.UtcNow.AddHours(-2),
            NotBefore = DateTime.UtcNow.AddHours(-2),
            Expires = DateTime.UtcNow.AddMinutes(expiresInMinutes),
            Claims = new Dictionary<string, object> { ["sub"] = sub, ["email_verified"] = verified },
            SigningCredentials = new SigningCredentials(key ?? Key, SecurityAlgorithms.RsaSha256)
        });

    private HttpClient Client(string? token)
    {
        var client = _factory.CreateClient();
        if (token is not null) client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    public static TheoryData<string?> InvalidTokens => new()
    {
        null,
        "garbage",
        Token(audience: "other-project"),
        Token(issuer: "https://securetoken.google.com/other-project"),
        Token(expiresInMinutes: -30),
        Token(key: new RsaSecurityKey(RSA.Create(2048)))
    };

    [Theory]
    [MemberData(nameof(InvalidTokens))]
    public async Task Rejects_missing_or_invalid_tokens(string? token)
    {
        var response = await Client(token).GetAsync("/api/movies/popular");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Empty(_upstream.Requests);
    }

    [Fact]
    public async Task Rejects_unverified_email() =>
        Assert.Equal(HttpStatusCode.Forbidden, (await Client(Token(verified: false)).GetAsync("/api/movies/popular")).StatusCode);

    [Fact]
    public async Task Returns_movies_using_the_server_side_token()
    {
        var movies = await Client(Token()).GetFromJsonAsync<JsonElement>("/api/movies/now-playing");

        Assert.Equal("Alien", movies[0].GetProperty("originalTitle").GetString());
        Assert.Equal("/p.jpg", movies[0].GetProperty("posterPath").GetString());
        var request = Assert.Single(_upstream.Requests);
        Assert.EndsWith("/3/movie/now_playing", request.Uri.AbsolutePath);
        Assert.Equal("Bearer tmdb-secret", request.Authorization);
    }

    [Fact]
    public async Task Unknown_category_is_not_forwarded()
    {
        Assert.Equal(HttpStatusCode.NotFound, (await Client(Token()).GetAsync("/api/movies/latest")).StatusCode);
        Assert.Empty(_upstream.Requests);
    }

    [Fact]
    public async Task Trailer_skips_teasers_and_other_sites()
    {
        var trailer = await Client(Token()).GetFromJsonAsync<JsonElement>("/api/movies/7/trailer");
        Assert.Equal("official", trailer.GetProperty("key").GetString());
    }

    [Fact]
    public async Task Recommendations_encode_titles_and_drop_empty_results()
    {
        var response = await Client(Token()).PostAsJsonAsync("/api/recommendations", new { query = "buddy films" });
        var rows = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal("Fast & Furious #1", Assert.Single(rows.EnumerateArray()).GetProperty("title").GetString());
        Assert.Contains(_upstream.Requests, r => r.Uri.Query.Contains("query=Fast%20%26%20Furious%20%231&"));
        Assert.Contains(_upstream.Requests, r => r.GeminiKey == "gemini-secret");
    }

    [Theory]
    [InlineData(0)]
    [InlineData(201)]
    public async Task Recommendations_reject_bad_query_length(int length)
    {
        var response = await Client(Token()).PostAsJsonAsync("/api/recommendations", new { query = new string('a', length) });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(_upstream.Requests);
    }

    [Fact]
    public async Task Recommendations_are_limited_per_user()
    {
        var client = Client(Token());
        for (var i = 0; i < 10; i++)
            Assert.Equal(HttpStatusCode.OK, (await client.PostAsJsonAsync("/api/recommendations", new { query = "x" })).StatusCode);

        Assert.Equal(HttpStatusCode.TooManyRequests, (await client.PostAsJsonAsync("/api/recommendations", new { query = "x" })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await Client(Token("user-2")).PostAsJsonAsync("/api/recommendations", new { query = "x" })).StatusCode);
    }

    [Theory]
    [InlineData(HttpStatusCode.Unauthorized, HttpStatusCode.BadGateway)]
    [InlineData(HttpStatusCode.TooManyRequests, HttpStatusCode.ServiceUnavailable)]
    public async Task Upstream_failures_are_not_leaked(HttpStatusCode upstream, HttpStatusCode expected)
    {
        _upstream.Failure = upstream;
        var client = Client(Token());
        client.DefaultRequestHeaders.Add("Origin", Site);
        var response = await client.GetAsync("/api/movies/popular");

        Assert.Equal(expected, response.StatusCode);
        Assert.True(response.Headers.Contains("Access-Control-Allow-Origin"), "the browser must be able to read the error");
        Assert.DoesNotContain("upstream-detail", await response.Content.ReadAsStringAsync());
    }

    [Theory]
    [InlineData(Site, true)]
    [InlineData("https://evil.example", false)]
    public async Task Cors_allows_only_the_configured_site(string origin, bool allowed)
    {
        var request = new HttpRequestMessage(HttpMethod.Options, "/api/movies/popular");
        request.Headers.Add("Origin", origin);
        request.Headers.Add("Access-Control-Request-Method", "GET");
        request.Headers.Add("Access-Control-Request-Headers", "authorization");

        Assert.Equal(allowed, (await Client(null).SendAsync(request)).Headers.Contains("Access-Control-Allow-Origin"));
    }

    private sealed record SentRequest(Uri Uri, string? Authorization, string? GeminiKey);

    private sealed class FakeUpstream : HttpMessageHandler
    {
        public System.Collections.Concurrent.ConcurrentQueue<SentRequest> Requests { get; } = new();
        public HttpStatusCode? Failure { get; set; }

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            var uri = request.RequestUri!;
            Requests.Enqueue(new(uri, request.Headers.Authorization?.ToString(),
                request.Headers.TryGetValues("x-goog-api-key", out var keys) ? keys.Single() : null));

            var body = uri switch
            {
                _ when Failure is not null => "upstream-detail",
                _ when uri.AbsolutePath.EndsWith(":generateContent") =>
                    """{"candidates":[{"content":{"parts":[{"text":"[\"Fast & Furious #1\",\"Nothing\"]"}]}}]}""",
                _ when uri.AbsolutePath.EndsWith("/videos") =>
                    """{"results":[{"key":"vimeo","site":"Vimeo","type":"Trailer","official":true},{"key":"teaser","site":"YouTube","type":"Teaser","official":true},{"key":"fan","site":"YouTube","type":"Trailer","official":false},{"key":"official","site":"YouTube","type":"Trailer","official":true}]}""",
                _ when uri.Query.Contains("query=Nothing") => """{"results":[]}""",
                _ => """{"results":[{"id":1,"original_title":"Alien","overview":"In space","poster_path":"/p.jpg"}]}"""
            };
            return Task.FromResult(new HttpResponseMessage(Failure ?? HttpStatusCode.OK)
            {
                Content = new StringContent(body, Encoding.UTF8, "application/json")
            });
        }
    }
}
