import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, Play, Plus, Check, Star, ListPlus } from "lucide-react";
import { openTrailerModal } from "../features/movies/moviesSlice";
import {
  addToWatchlist,
  removeFromWatchlist,
  toggleFavorite,
  findWatchlistKey,
} from "../features/watchlist/watchlistSlice";
import { recordRecentView } from "../features/recent/recentSlice";
import { setAmbient } from "../features/ui/uiSlice";
import { getMovieId } from "../services/movieNormalizer";
import { Poster } from "./Poster";
import Tilt from "./Tilt";
import AddToPlaylistMenu from "./AddToPlaylistMenu";

export default function MovieCard({ movie, compact = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [playlistOpen, setPlaylistOpen] = useState(false);

  const items = useSelector((s) => s.watchlist.items);
  const watchlistKey = findWatchlistKey(items, movie);
  const entry = watchlistKey ? items[watchlistKey] : null;
  const added = Boolean(entry);
  const favorite = Boolean(entry?.favorite);
  const movieId = getMovieId(movie);

  const glow = () => dispatch(setAmbient(movie.Poster));

  const openDetails = () => {
    dispatch(recordRecentView(movie));
    navigate(`/movie/${encodeURIComponent(movieId)}`, { state: { movie } });
  };

  const handleWatchlistClick = () => {
    if (added) {
      dispatch(removeFromWatchlist(watchlistKey));
    } else {
      dispatch(addToWatchlist(movie));
    }
  };

  const handleTrailer = (e) => {
    e.stopPropagation();
    dispatch(recordRecentView(movie));
    dispatch(openTrailerModal(movie));
  };

  const rating =
    movie.imdbRating && movie.imdbRating !== "N/A" ? movie.imdbRating : null;

  return (
    <>
      <article
        onMouseEnter={glow}
        className={`group flex flex-col gap-2.5 rounded-2xl border border-line/70 bg-panel/75 p-2.5 transition-all duration-200 hover:-translate-y-1 hover:border-crimson/60 hover:bg-panel hover:shadow-[0_14px_34px_rgba(0,0,0,0.55)] ${
          compact ? "w-[180px] shrink-0 sm:w-[205px]" : "w-full"
        }`}
      >
        <div className="relative">
          <button
            type="button"
            onClick={openDetails}
            onFocus={glow}
            className="block w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
          >
            <Tilt>
              <Poster src={movie.Poster} title={movie.Title} year={movie.Year} />
            </Tilt>
          </button>

          {rating && (
            <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur-xs">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {rating}
            </span>
          )}

          <button
            type="button"
            onClick={() => dispatch(toggleFavorite(movie))}
            aria-pressed={favorite}
            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
            title={favorite ? "Favorited" : "Add to favorites"}
            className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
              favorite
                ? "border-crimson bg-crimson text-white shadow"
                : "border-white/15 bg-black/60 text-white/80 hover:border-crimson hover:text-white"
            }`}
          >
            <Heart className={`h-4 w-4 ${favorite ? "fill-white" : ""}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={openDetails}
          className="text-left focus-visible:outline-none"
        >
          <h3 className="line-clamp-1 font-display text-sm font-bold text-paper transition-colors group-hover:text-crimson sm:text-[15px]">
            {movie.Title}
          </h3>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-mute">
            <span>{movie.Year && movie.Year !== "N/A" ? movie.Year : "—"}</span>
            {movie.Genres?.[0] && (
              <>
                <span>•</span>
                <span className="truncate">{movie.Genres[0]}</span>
              </>
            )}
          </div>
        </button>

        <div className="mt-auto flex items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={handleTrailer}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-crimson px-2.5 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            <span>Trailer</span>
          </button>

          <button
            type="button"
            onClick={handleWatchlistClick}
            aria-pressed={added}
            title={added ? "In Watchlist (click to remove)" : "Add to Watchlist"}
            aria-label={added ? "Remove from Watchlist" : "Add to Watchlist"}
            className={`flex h-8 items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition active:scale-95 ${
              added
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                : "border-line bg-elevated text-paper hover:border-crimson"
            }`}
          >
            {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span className="hidden xl:inline">{added ? "Saved" : "List"}</span>
          </button>

          <button
            type="button"
            onClick={() => setPlaylistOpen(true)}
            title="Add to playlist"
            aria-label={`Add ${movie.Title} to playlist`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-mute transition hover:border-crimson hover:text-paper"
          >
            <ListPlus className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>

      <AddToPlaylistMenu
        movie={movie}
        open={playlistOpen}
        onClose={() => setPlaylistOpen(false)}
      />
    </>
  );
}
