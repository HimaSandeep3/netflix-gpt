import { act, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import configReducer from "../utils/configSlice";
import gptReducer from "../utils/gptSlice";
import moviesReducer from "../utils/movieSlice";
import userReducer, { addUser } from "../utils/userSlice";
import Browse from "./Browse";

jest.mock("firebase/auth", () => ({ signOut: jest.fn() }));
jest.mock("../utils/Firebase", () => ({
  auth: { currentUser: { getIdToken: async (force) => (force ? "fresh" : "cached") } },
}));

const movie = (id, originalTitle) => ({ id, originalTitle, overview: "", posterPath: `/${id}.jpg` });
const reply = (status, body, type = "application/json") => ({
  ok: status < 400,
  status,
  headers: { get: () => type },
  json: async () => body,
});
const trailer = () => screen.queryByTitle("Movie trailer")?.getAttribute("src");

const renderBrowse = () => {
  const store = configureStore({
    reducer: { user: userReducer, movies: moviesReducer, gpt: gptReducer, config: configReducer },
  });
  store.dispatch(addUser({ uid: "1", email: "me@example.com", displayName: "Hima", emailVerified: true }));
  render(
    <Provider store={store}>
      <Browse />
    </Provider>
  );
};

let routes;
beforeEach(() => {
  window.scrollTo = jest.fn();
  routes = {
    "/api/movies/now-playing": () => reply(200, [movie(1, "Alien")]),
    "/api/movies/popular": () => reply(200, [movie(2, "Heat")]),
    "/api/movies/top-rated": () => reply(200, []),
    "/api/movies/upcoming": () => reply(200, []),
    "/api/movies/1/trailer": () => reply(200, { key: "alien-key" }),
    "/api/movies/2/trailer": () => reply(200, { key: null }),
  };
  global.fetch = jest.fn(async (url, options) => routes[new URL(url).pathname](options));
});

test("does not keep the old trailer when the next movie has none", async () => {
  renderBrowse();
  expect(await screen.findByTitle("Movie trailer")).toBeInTheDocument();
  expect(trailer()).toContain("/alien-key?");

  fireEvent.click(screen.getByAltText("Heat"));
  expect(await screen.findByRole("heading", { name: "Heat" })).toBeInTheDocument();
  expect(trailer()).toBeUndefined();
  expect(screen.getByRole("button", { name: "Play" })).toBeDisabled();
});

test("survives an empty list and a failure, then recovers on retry", async () => {
  routes["/api/movies/now-playing"] = () => reply(200, []);
  routes["/api/movies/popular"] = () => reply(502);
  renderBrowse();
  expect(await screen.findByText(/could not be loaded/)).toBeInTheDocument();

  routes["/api/movies/popular"] = () => reply(200, [movie(2, "Heat")]);
  fireEvent.click(screen.getByText("Try again"));
  expect(await screen.findByAltText("Heat")).toBeInTheDocument();
  expect(screen.queryByText(/could not be loaded/)).not.toBeInTheDocument();
});

test("waits for a sleeping server and says so", async () => {
  jest.useFakeTimers();
  try {
    const awake = routes;
    const asleep = () => reply(504, null, "text/html");
    routes = Object.fromEntries(Object.keys(awake).map((path) => [path, asleep]));
    renderBrowse();
    for (let i = 0; i < 6; i++) await act(async () => jest.advanceTimersByTime(1000));
    expect(screen.getByText(/Waking up the server/)).toBeInTheDocument();

    routes = awake;
    for (let i = 0; i < 6; i++) await act(async () => jest.advanceTimersByTime(1000));
    expect(screen.getByAltText("Heat")).toBeInTheDocument();
    expect(screen.queryByText(/Waking up the server/)).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

test("refreshes a token issued before the email was verified", async () => {
  routes["/api/movies/popular"] = ({ headers }) =>
    headers.Authorization === "Bearer fresh" ? reply(200, [movie(2, "Heat")]) : reply(403);
  renderBrowse();
  expect(await screen.findByAltText("Heat")).toBeInTheDocument();
});

test("recommendations report rate limiting, then open the clicked movie", async () => {
  routes["/api/recommendations"] = () => reply(429);
  renderBrowse();
  fireEvent.click(screen.getByRole("button", { name: "Movie Recommendation" }));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "space horror" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByText(/Too many searches/)).toBeInTheDocument();

  routes["/api/recommendations"] = () => reply(200, [{ title: "Heat", movies: [movie(2, "Heat")] }]);
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  fireEvent.click(await screen.findByAltText("Heat"));
  expect(await screen.findByText("Now Playing")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Heat" })).toBeInTheDocument();
});
