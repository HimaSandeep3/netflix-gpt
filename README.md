# AI Movie Finder

A website to browse movies, watch trailers and get AI movie suggestions. Type what you feel like watching, such as "funny space movies", and the AI picks for you.

**Live site: https://flick-genie.netlify.app**

If nobody has visited for a while, the first load can take about a minute.

## Screenshots

**Browse movies and watch trailers**

![Home page with a movie trailer and a row of movies now playing](docs/screenshots/home.png)

**Ask AI for suggestions**

![AI search results for "funny space movies"](docs/screenshots/ai-search.png)

**On a phone**

<img src="docs/screenshots/mobile.png" alt="Home page on a phone" width="300">

## Features

- Sign up and sign in with email
- Now playing, popular, top rated and upcoming movies
- Trailers
- AI movie search
- English, Hindi and Telugu
- Works on mobile, tablet and desktop

## How it works

| Part | Folder | Built with | Hosted on |
|---|---|---|---|
| Website | `src` | React, Tailwind CSS, Firebase sign-in | Netlify |
| API | `api` | ASP.NET Core (.NET 10) | Render |

The website asks the API for movies. The API gets them from TMDB, and AI suggestions from Google Gemini. The secret keys stay in the API, so visitors can't see them.

## Run it on your computer

**You need:**

- [Node.js 20 or later](https://nodejs.org)
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- A [TMDB token](https://www.themoviedb.org/settings/api): copy the long **API Read Access Token**, not the short API key
- A [Gemini API key](https://aistudio.google.com/apikey)

**1. Save your keys (only once)**

```sh
cd api/AiMovieFinder.Api
dotnet user-secrets set "Tmdb:AccessToken" "your-tmdb-token"
dotnet user-secrets set "Gemini:ApiKey" "your-gemini-key"
```

**2. Start the API**

```sh
dotnet run
```

**3. Start the website**

Open a second terminal in the main project folder:

```sh
npm install
npm start
```

Open http://localhost:3000. After you sign up, click the link in the verification email.

## Put it online for free

Host the API first, then the website.

**1. API on [Render](https://render.com)**

1. Choose **New > Blueprint** and connect this repository.
2. Choose the branch to deploy.
3. Paste your TMDB token and Gemini key when asked, then deploy.
4. Copy the API address. If it isn't `https://flickgenie-api.onrender.com`, change it in `netlify.toml` and push.

**2. Website on [Netlify](https://www.netlify.com)**

1. Import this repository and choose the same branch.
2. Deploy. The settings are already in `netlify.toml`.

The free API sleeps after 15 minutes without visitors. The next visit takes about a minute to load.

## Settings

Only the first two are required. On Render, use these names as environment variables. On your computer, use `:` instead of `__`.

| Name | What it is |
|---|---|
| `Tmdb__AccessToken` | TMDB token |
| `Gemini__ApiKey` | Gemini key |
| `Gemini__Model` | AI model. Default: `gemini-3.5-flash-lite` |
| `Firebase__ProjectId` | Firebase project used for sign-in |

Google retires old AI models. If AI search stops working, check [this list](https://ai.google.dev/gemini-api/docs/deprecations) and change `Gemini__Model`.

## Common problems

| Problem | Fix |
|---|---|
| "Address already in use" | The API is already running. Close the other window. |
| The API stops with "is missing" | Save your keys again (step 1). |
| Movies don't load | Check that the API is running. |
| "Too many searches" | Wait a minute. Each user gets 10 AI searches a minute. |

## Run the tests

```sh
npm test
dotnet test api/AiMovieFinder.slnx
```

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.
