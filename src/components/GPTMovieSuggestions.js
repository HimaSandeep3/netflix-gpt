import React from "react";
import { useSelector } from "react-redux";
import MovieList from "./MovieList";

const GPTMovieSuggestions = ({ onMovieClick }) => {
  const results = useSelector((store) => store.gpt.results);
  if (!results) return null;
  if (results.length === 0) {
    return <p className="p-6 text-center text-gray-300">No movies found. Try describing it differently.</p>;
  }
  return (
    <div className="pb-10 space-y-8 lg:space-y-10">
      {results.map(({ title, movies }) => (
        <MovieList key={title} title={title} movies={movies} onMovieClick={onMovieClick} />
      ))}
    </div>
  );
};

export default GPTMovieSuggestions;
