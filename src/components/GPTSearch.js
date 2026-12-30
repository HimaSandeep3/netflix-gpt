import React from "react";
import GPTMovieSuggestions from "./GPTMovieSuggestions";
import GPTSearchBar from "./GPTSearchBar";

const GPTSearch = ({ onMovieClick }) => (
  <>
    <GPTSearchBar />
    <GPTMovieSuggestions onMovieClick={onMovieClick} />
  </>
);

export default GPTSearch;
