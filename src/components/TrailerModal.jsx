import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Play, Film, Plus, Check, AlertCircle } from "lucide-react";
import {
  closeTrailerModal,
  selectTrailerVideo,
} from "../features/movies/moviesSlice";
import {
  addToWatchlist,
  findWatchlistKey,
} from "../features/watchlist/watchlistSlice";

export default function TrailerModal() {
  const dispatch = useDispatch();
  const { open, movie, status, best, videos, unavailableReason } = useSelector(
    (s) => s.movies.trailerModal
  );
  const watchlistItems = useSelector((s) => s.watchlist.items);
  const inWatchlist = Boolean(movie && findWatchlistKey(watchlistItems, movie));

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") dispatch(closeTrailerModal());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dispatch]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      onClick={() => dispatch(closeTrailerModal())}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${movie?.Title || "Movie"} trailer`}
        onClick={(e) => e.stopPropagation()}
        className="pop w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-sidebar shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-crimson/15 text-crimson">
              <Film className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-bold text-paper">
                {movie?.Title || "Movie Trailer"}
              </h2>
              <p className="text-xs text-mute">
                {best ? `${best.type}${best.official ? " • Official" : ""}` : "Trailer Player"}
                {movie?.Year && movie.Year !== "N/A" ? ` • ${movie.Year}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {movie && (
              <button
                type="button"
                onClick={() => dispatch(addToWatchlist(movie))}
                disabled={inWatchlist}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 text-xs font-semibold text-paper transition hover:border-crimson disabled:border-emerald-500/40 disabled:text-emerald-400"
              >
                {inWatchlist ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> In Watchlist
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" /> Watchlist
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => dispatch(closeTrailerModal())}
              aria-label="Close trailer modal"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel text-mute transition hover:border-crimson hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-black">
          {status === "loading" && (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 text-mute">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-crimson border-t-transparent" />
              <p className="text-sm">Finding official trailer...</p>
            </div>
          )}

          {status !== "loading" && best?.key && (
            <div className="aspect-video w-full">
              <iframe
                key={best.key}
                src={`https://www.youtube-nocookie.com/embed/${best.key}?autoplay=1&rel=0&modestbranding=1`}
                title={`${movie?.Title || "Movie"} — ${best.name || "Official Trailer"}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          )}

          {status !== "loading" && !best?.key && (
            <div className="flex aspect-video w-full flex-col items-center justify-center px-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-crimson/15 text-crimson">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-white">Trailer Unavailable</h3>
              <p className="mt-2 max-w-md text-sm text-neutral-400">
                {unavailableReason ||
                  "An official trailer could not be found for this movie."}
              </p>
            </div>
          )}
        </div>

        {videos.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-line bg-panel/60 px-5 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-mute">
              Available Videos:
            </span>
            {videos.slice(0, 5).map((v) => {
              const active = best?.key === v.key;
              return (
                <button
                  key={v.id || v.key}
                  type="button"
                  onClick={() => dispatch(selectTrailerVideo(v))}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "bg-crimson text-white"
                      : "border border-line bg-panel text-mute hover:text-paper"
                  }`}
                >
                  <Play className="h-3 w-3" />
                  <span className="max-w-[180px] truncate">{v.name || v.type}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
