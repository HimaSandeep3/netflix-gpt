import { auth } from "./Firebase";

// In production the API is expected on the same origin unless REACT_APP_API_URL is set
const API_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:5080");

const WAKE_TIMEOUT_MS = 90000;
const WAKE_RETRY_MS = 3000;

// A free host sleeps when idle. Until it is awake, the host answers with its own page instead of our JSON.
const isWaking = ({ ok, status, headers }) =>
  (ok || [502, 503, 504].includes(status)) && !headers.get("Content-Type")?.includes("json");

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
  const deadline = Date.now() + WAKE_TIMEOUT_MS;
  let response = await send(path, options, false);
  while (isWaking(response) && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, WAKE_RETRY_MS));
    options.signal?.throwIfAborted();
    response = await send(path, options, false);
  }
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
