import React from 'react'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faInfoCircle } from "@fortawesome/free-solid-svg-icons";

const VideoTitle = ({ title, overview, canPlay, onPlayClick }) => {
  return (
    <div className="relative flex items-end pt-5 page-x md:absolute md:inset-0 md:pb-12 md:bg-gradient-to-t md:from-black md:via-black/50 md:to-transparent">
      <div className="max-w-2xl">
        <h1 className="mb-2 pb-1 text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl lg:text-5xl !leading-tight line-clamp-2 md:drop-shadow-lg">{title}</h1>
        <p className="mb-5 text-sm text-gray-300 sm:text-base lg:text-lg line-clamp-3">{overview}</p>
        <div className="flex gap-3">
          <button
            className="flex-1 text-black bg-white btn sm:flex-none enabled:hover:bg-gray-300 whitespace-nowrap"
            disabled={!canPlay}
            onClick={onPlayClick}
          >
            <FontAwesomeIcon icon={faPlay} />
            <span>Play</span>
          </button>
          <button
            className="flex-1 btn-secondary sm:flex-none whitespace-nowrap"
            onClick={() => window.open(`https://www.imdb.com/find?q=${encodeURIComponent(title)}`, "_blank", "noopener")}
          >
            <FontAwesomeIcon icon={faInfoCircle} />
            <span>More Info</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoTitle
