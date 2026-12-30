# AI Movie Finder

Browse movies, watch trailers and get AI recommendations from a plain-language description.

- **Web app:** React, Redux Toolkit, Tailwind CSS, Firebase Authentication
- **API** (`/api`): ASP.NET Core on .NET 10. It calls TMDB and Gemini, so their keys never reach the browser.

## Requirements

- Node.js 20 or later
- .NET 10 SDK
- A [TMDB](https://www.themoviedb.org/settings/api) **API Read Access Token** (the long token, not the short API key)
- A [Gemini API key](https://aistudio.google.com/apikey)

## Run it locally

1. Save the API keys. User secrets are stored outside the repository.

   ```sh
   cd api/AiMovieFinder.Api
   dotnet user-secrets set "Tmdb:AccessToken" "<your TMDB read access token>"
   dotnet user-secrets set "Gemini:ApiKey" "<your Gemini API key>"
   ```

2. Start the API from the same folder. It listens on http://localhost:5080.

   ```sh
   dotnet run
   ```

3. In a second terminal, start the web app from the repository root. It opens on http://localhost:3000.

   ```sh
   npm install
   npm start
   ```

New accounts must verify their email address before they can browse.

## Settings

### API

Use user secrets locally and environment variables on a server. The API does not start if a required value is missing.

| User secret / setting | Environment variable | Required | Default |
|---|---|---|---|
| `Tmdb:AccessToken` | `Tmdb__AccessToken` | Yes | |
| `Gemini:ApiKey` | `Gemini__ApiKey` | Yes | |
| `Gemini:Model` | `Gemini__Model` | No | `gemini-3.5-flash-lite` |
| `Firebase:ProjectId` | `Firebase__ProjectId` | No | `netflixgpt-71d6a` |
| `Cors:AllowedOrigins` | `Cors__AllowedOrigins__0`, `__1`, ... | No | Development: `http://localhost:3000`. Production: the two Firebase Hosting URLs. |

Check [Gemini deprecations](https://ai.google.dev/gemini-api/docs/deprecations) from time to time and change `Gemini:Model` before the model is shut down.

### Web app

| Variable | Default |
|---|---|
| `REACT_APP_API_URL` | Development: `http://localhost:5080`. Production: the same origin as the site. |

To change it, copy `.env.example` to `.env.local`. `REACT_APP_*` values are public, so never put a secret in one.

## API endpoints

| Endpoint | Description | Limit per user |
|---|---|---|
| `GET /api/movies/{category}` | `now-playing`, `popular`, `top-rated` or `upcoming` | 120 requests a minute, shared |
| `GET /api/movies/{id}/trailer` | YouTube trailer key, or `null` | 120 requests a minute, shared |
| `POST /api/recommendations` | Body: `{ "query": "..." }`, up to 200 characters | 10 requests a minute |
| `GET /health` | Health check, no sign-in needed | |

All other endpoints need a Firebase ID token with a verified email in the `Authorization: Bearer` header.
Limits are kept in memory, so each running instance of the API counts separately.

## Tests

```sh
npm test
dotnet test api/AiMovieFinder.slnx
```

## Deploy

Firebase Hosting serves only the web app. Host the API separately, on any service that runs .NET 10.

1. Deploy the API with `Tmdb__AccessToken` and `Gemini__ApiKey` set as environment variables.
2. If the API has its own URL, set `REACT_APP_API_URL` to it and add it to `connect-src` in `firebase.json`. Otherwise the browser blocks the calls.
3. Build and deploy the web app:

   ```sh
   npm run build
   firebase deploy --only hosting
   ```

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.
