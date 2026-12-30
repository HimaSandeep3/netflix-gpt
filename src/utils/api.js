import { auth } from "./Firebase";

// In production the API is expected on the same origin unless REACT_APP_API_URL is set
const API_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:5080");

const send = async (path, { body, signal }, forceRefresh) => {
  const token = await auth.currentUser?.getIdToken(forceRefresh);
  return fetch(API_URL + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
    signal,
  });
};

const request = async (path, options = {}) => {
  let response = await send(path, options, false);
  if (response.status === 403) {
    // The cached token may have been issued before the email was verified
    response = await send(path, options, true);
  }
  if (!response.ok) {
    const error = new Error(`API request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

export const getMovies = (category) => request(`/api/movies/${category}`);

export const getTrailerKey = async (movieId, signal) =>
  (await request(`/api/movies/${movieId}/trailer`, { signal })).key;

export const getRecommendations = (query, signal) =>
  request("/api/recommendations", { body: { query }, signal });
