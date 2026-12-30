import React from "react";
import { posterUrl } from "../utils/constants";

const VideoBackground = ({ videoId, posterPath, playWithAudio }) => {
  const params = new URLSearchParams({
    autoplay: 1,
    controls: 0,
    loop: 1,
    mute: playWithAudio ? 0 : 1,
    playlist: videoId, // required for loop
    playsinline: 1,
    rel: 0,
  });

  return (
    <div className="relative w-full overflow-hidden bg-black aspect-video md:absolute md:aspect-auto md:inset-0">
      {videoId ? (
        <iframe
          key={`${videoId}-${playWithAudio}`}
          title="Movie trailer"
          className="w-full aspect-video md:absolute md:top-1/2 md:-translate-y-1/2"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?${params}`}
          allow="autoplay; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        posterPath && (
          <img src={posterUrl(posterPath, "w780")} alt="" className="object-cover w-full h-full opacity-50" />
        )
      )}
    </div>
  );
};

export default VideoBackground;
