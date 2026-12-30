import { useCallback, useEffect, useState } from "react";
import { useDispatch, useStore } from "react-redux";
import { getMovies } from "../utils/api";
import { setMovies } from "../utils/movieSlice";

export const CATEGORIES = [
  { id: "now-playing", title: "Now Playing" },
  { id: "popular", title: "Popular" },
  { id: "top-rated", title: "Top Rated" },
  { id: "upcoming", title: "Upcoming" },
];

// Loads every category that is not in the store yet
const useMovies = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    const missing = CATEGORIES.filter(({ id }) => !store.getState().movies[id]);
    const results = await Promise.allSettled(
      missing.map(async ({ id }) =>
        dispatch(setMovies({ category: id, movies: await getMovies(id) }))
      )
    );
    setFailed(results.some(({ status }) => status === "rejected"));
  }, [dispatch, store]);

  useEffect(() => {
    load();
  }, [load]);

  return { failed, retry: load };
};

export default useMovies;
