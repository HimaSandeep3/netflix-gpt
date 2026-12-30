import React from "react";
import { useSelector } from "react-redux";
import { CATEGORIES } from "../hooks/useMovies";
import MovieList from "./MovieList";

const SecondaryContainer = ({ onMovieClick, loading }) => {
  const movies = useSelector((store) => store.movies);

  return (
    <div className="w-full py-8 space-y-8 lg:space-y-10">
      {CATEGORIES.filter(({ id }) => (movies[id] ? movies[id].length > 0 : loading)).map(({ id, title }) => (
        <MovieList key={id} title={title} movies={movies[id]} onMovieClick={onMovieClick} />
      ))}
    </div>
  );
};

export default SecondaryContainer;
