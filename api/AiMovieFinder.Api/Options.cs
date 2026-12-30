using System.ComponentModel.DataAnnotations;

namespace AiMovieFinder.Api;

public sealed class FirebaseOptions
{
    [Required] public string ProjectId { get; set; } = "";
}

public sealed class TmdbOptions
{
    [Required] public string BaseUrl { get; set; } = "";

    [Required(ErrorMessage = "Tmdb:AccessToken is missing. Set it with user secrets or the Tmdb__AccessToken environment variable.")]
    public string AccessToken { get; set; } = "";
}

public sealed class GeminiOptions
{
    [Required] public string BaseUrl { get; set; } = "";
    [Required] public string Model { get; set; } = "";

    [Required(ErrorMessage = "Gemini:ApiKey is missing. Set it with user secrets or the Gemini__ApiKey environment variable.")]
    public string ApiKey { get; set; } = "";
}
