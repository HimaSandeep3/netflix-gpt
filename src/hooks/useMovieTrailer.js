import { useState, useEffect } from "react";
import { getTrailerKey } from "../utils/api";

const useMovieTrailer = (movieId) => {
  const [trailer, setTrailer] = useState(null);

  useEffect(() => {
    if (!movieId) return;
    const controller = new AbortController();
    getTrailerKey(movieId, controller.signal)
      .then((key) => {
        if (!controller.signal.aborted) setTrailer({ movieId, key });
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error("Could not load trailer:", error.message);
      });
    return () => controller.abort();
  }, [movieId]);

  // Never return the previous movie's trailer
  return trailer?.movieId === movieId ? trailer?.key : null;
};

export default useMovieTrailer;
