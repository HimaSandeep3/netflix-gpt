import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard, { CARD_SIZE } from "./MovieCard";

const ARROW_CLASS =
  "hidden group-hover:flex absolute top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/80 hover:bg-orange-600 transition-colors";

// Shows placeholder cards while movies is undefined
const MovieList = ({ title, movies, onMovieClick }) => {
  const scrollRef = useRef();
  const scroll = (direction) =>
    scrollRef.current.scrollBy({ left: direction * scrollRef.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section>
      <h2 className="flex items-center gap-3 mb-3 text-lg font-bold page-x sm:text-xl lg:text-2xl">
        <span aria-hidden="true" className="w-1 h-5 bg-orange-500 rounded-full lg:h-6 shrink-0" />
        {title}
      </h2>
      <div className="relative group">
        {movies?.length > 5 && (
          <button aria-label="Scroll left" onClick={() => scroll(-1)} className={`${ARROW_CLASS} left-2`}>
            <ChevronLeft size={28} />
          </button>
        )}
        <div ref={scrollRef} className="flex gap-3 py-1 overflow-x-auto sm:gap-4 page-x no-scrollbar">
          {movies
            ? movies.map((movie) => <MovieCard key={movie.id} movie={movie} onClick={() => onMovieClick(movie)} />)
            : Array.from({ length: 12 }, (_, i) => (
                <div key={i} className={`${CARD_SIZE} bg-white/5 animate-pulse`} />
              ))}
        </div>
        {movies?.length > 5 && (
          <button aria-label="Scroll right" onClick={() => scroll(1)} className={`${ARROW_CLASS} right-2`}>
            <ChevronRight size={28} />
          </button>
        )}
      </div>
    </section>
  );
};

export default MovieList;
