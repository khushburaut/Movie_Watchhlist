import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "./MovieCard";
import { CardSkeleton } from "./Poster";
import { getMovieId } from "../services/movieNormalizer";

export default function MovieCarousel({
  title,
  subtitle,
  movies = [],
  loading = false,
  action,
}) {
  const scrollerRef = useRef(null);

  const scrollByAmount = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.78, 300);
    el.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <section className="mb-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-paper sm:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-sm text-mute">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {action}
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${title} left`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-panel text-paper transition hover:border-crimson hover:bg-elevated"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${title} right`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-panel text-paper transition hover:border-crimson hover:bg-elevated"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="w-[180px] shrink-0 sm:w-[205px]">
              <CardSkeleton />
            </div>
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-mute">
          No movies available in this section right now.
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="no-scrollbar flex gap-4 overflow-x-auto pb-2 scroll-smooth"
        >
          {movies.map((movie) => (
            <MovieCard key={getMovieId(movie)} movie={movie} compact />
          ))}
        </div>
      )}
    </section>
  );
}
