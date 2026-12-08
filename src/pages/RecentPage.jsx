import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Clock, Trash2, Play, Plus, Check, Star, Compass } from "lucide-react";
import { openTrailerModal } from "../features/movies/moviesSlice";
import { addToWatchlist, findWatchlistKey } from "../features/watchlist/watchlistSlice";
import { clearRecentViews, removeRecentView } from "../features/recent/recentSlice";
import { getMovieId } from "../services/movieNormalizer";
import { Poster } from "../components/Poster";

function formatViewedTime(iso) {
  if (!iso) return "Recently";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function RecentPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const recentItems = useSelector((s) => s.recent.items);
  const watchlistItems = useSelector((s) => s.watchlist.items);

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-crimson">
            <Clock className="h-4 w-4" /> Viewing History
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
            Recently Viewed
          </h1>
          <p className="mt-1 text-sm text-mute">
            Movies whose details or trailers you explored recently.
          </p>
        </div>

        {recentItems.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch(clearRecentViews())}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-4 py-2 text-xs font-semibold text-mute transition hover:border-danger hover:text-danger"
          >
            <Trash2 className="h-4 w-4" /> Clear History
          </button>
        )}
      </div>

      {recentItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line py-16 text-center">
          <Clock className="mb-3 h-10 w-10 text-mute" />
          <h2 className="font-display text-lg font-bold text-paper">No recent movies yet</h2>
          <p className="mt-1 max-w-md text-sm text-mute">
            Open any movie's details or play a trailer and it will appear right here for quick access.
          </p>
          <Link
            to="/discover"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-crimson px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
          >
            <Compass className="h-4 w-4" /> Discover Movies
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentItems.map(({ movie, viewedAt }) => {
            const id = getMovieId(movie);
            const inWatchlist = Boolean(findWatchlistKey(watchlistItems, movie));
            const openDetails = () =>
              navigate(`/movie/${encodeURIComponent(id)}`, { state: { movie } });

            return (
              <article
                key={id}
                className="flex gap-4 rounded-2xl border border-line bg-panel/80 p-3.5 transition hover:border-crimson/50"
              >
                <button
                  type="button"
                  onClick={openDetails}
                  className="w-24 shrink-0 overflow-hidden rounded-xl"
                >
                  <Poster src={movie.Poster} title={movie.Title} year={movie.Year} />
                </button>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" onClick={openDetails} className="text-left min-w-0">
                      <h2 className="truncate font-display text-base font-bold text-paper hover:text-crimson">
                        {movie.Title}
                      </h2>
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch(removeRecentView(id))}
                      aria-label={`Remove ${movie.Title} from recent`}
                      className="rounded-lg p-1 text-mute hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-mute">
                    <span>{movie.Year !== "N/A" ? movie.Year : "—"}</span>
                    {movie.imdbRating && movie.imdbRating !== "N/A" && (
                      <span className="inline-flex items-center gap-1 text-amber-400">
                        <Star className="h-3 w-3 fill-amber-400" />
                        {movie.imdbRating}
                      </span>
                    )}
                    <span>•</span>
                    <span>Viewed {formatViewedTime(viewedAt)}</span>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => dispatch(openTrailerModal(movie))}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-crimson px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110"
                    >
                      <Play className="h-3.5 w-3.5 fill-white" /> Trailer
                    </button>
                    <button
                      type="button"
                      onClick={openDetails}
                      className="rounded-lg border border-line bg-elevated px-3 py-1.5 text-xs font-semibold text-paper hover:border-crimson"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch(addToWatchlist(movie))}
                      disabled={inWatchlist}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-xs font-semibold text-paper hover:border-crimson disabled:text-emerald-400"
                    >
                      {inWatchlist ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      {inWatchlist ? "Saved" : "Watchlist"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
