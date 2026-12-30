import React from "react";
import { useSelector } from "react-redux";
import useMovieTrailer from "../hooks/useMovieTrailer";
import VideoBackground from "./VideoBackground";
import VideoTitle from "./VideoTitle";

const MainContainer = ({ selectedMovie, onPlayClick, playWithAudio, loading }) => {
  const nowPlaying = useSelector((store) => store.movies["now-playing"]);
  const movie = selectedMovie || nowPlaying?.[0];
  const videoId = useMovieTrailer(movie?.id);
  if (!movie) {
    return loading && !nowPlaying ? (
      <div className="w-full aspect-video md:max-h-[80vh] bg-white/5 animate-pulse" />
    ) : null;
  }

  // Phones show the text below the trailer, larger screens show it on top
  return (
    <section className="relative overflow-hidden md:h-[56.25vw] md:max-h-[80vh] md:min-h-[26rem]">
      <VideoBackground videoId={videoId} posterPath={movie.posterPath} playWithAudio={playWithAudio} />
      <VideoTitle
        title={movie.originalTitle}
        overview={movie.overview}
        canPlay={Boolean(videoId)}
        onPlayClick={onPlayClick}
      />
    </section>
  );
};

export default MainContainer;
