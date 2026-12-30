import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useMovies from "../hooks/useMovies";
import { toggleGPTSearchView } from "../utils/gptSlice";
import GPTSearch from "./GPTSearch";
import Layout from "./Layout";
import MainContainer from "./MainContainer";
import SecondaryContainer from "./SecondaryContainer";

const Browse = () => {
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [playWithAudio, setPlayWithAudio] = useState(false);
  const { failed, retry } = useMovies();
  const showGPTSearch = useSelector((store) => store.gpt.showGPTSearch);
  const dispatch = useDispatch();

  const handleMovieClick = (movie) => {
    setSelectedMovie(movie);
    setPlayWithAudio(false); // muted until the user clicks Play
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleGPTMovieClick = (movie) => {
    handleMovieClick(movie);
    dispatch(toggleGPTSearchView()); // the player is only shown on the browse view
  };

  return (
    <Layout>
      {showGPTSearch ? (
        <GPTSearch onMovieClick={handleGPTMovieClick} />
      ) : (
        <>
          {failed && (
            <div role="alert" className="p-4 m-4 border rounded-lg sm:mx-6 lg:mx-10 bg-red-950 border-red-800">
              Some movies could not be loaded.{" "}
              <button className="font-bold underline" onClick={retry}>
                Try again
              </button>
            </div>
          )}
          <MainContainer
            selectedMovie={selectedMovie}
            playWithAudio={playWithAudio}
            onPlayClick={() => setPlayWithAudio(true)}
            loading={!failed}
          />
          <SecondaryContainer onMovieClick={handleMovieClick} loading={!failed} />
        </>
      )}
    </Layout>
  );
};

export default Browse;
