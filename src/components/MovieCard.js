import React from "react";
import { posterUrl } from "../utils/constants";

export const CARD_SIZE = "w-32 sm:w-40 lg:w-48 2xl:w-56 shrink-0 aspect-[2/3] rounded-xl";

const MovieCard = ({ movie, onClick }) => {
  if (!movie.posterPath) {
    return null;
  }
  return (
    <button
      type="button"
      className={`${CARD_SIZE} group/card relative overflow-hidden bg-white/5 ring-1 ring-white/10 hover:ring-2 hover:ring-orange-500 focus-visible:-outline-offset-2 transition-shadow`}
      onClick={onClick}
    >
      <img
        className="object-cover w-full h-full transition-transform duration-300 group-hover/card:scale-105"
        src={posterUrl(movie.posterPath)}
        alt={movie.originalTitle}
        loading="lazy"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 p-3 pt-12 text-sm font-semibold text-left transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black to-transparent group-hover/card:opacity-100 group-focus-visible/card:opacity-100"
      >
        {movie.originalTitle}
      </span>
    </button>
  );
};

export default MovieCard;
