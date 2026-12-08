import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Play, Heart, Eye, CheckCircle2, Trash2, Shuffle } from "lucide-react";
import { fetchMovieDetails, openTrailerModal } from "../features/movies/moviesSlice";
import {
  removeFromWatchlist,
  toggleWatched,
  toggleWatching,
  toggleFavorite,
  setRating,
  selectAll,
  selectToWatch,
  selectWatching,
  selectWatched,
  selectFavorites,
} from "../features/watchlist/watchlistSlice";
import { recordRecentView } from "../features/recent/recentSlice";
import { setAmbient } from "../features/ui/uiSlice";
import { getMovieId } from "../services/movieNormalizer";
import { Poster } from "./Poster";
import Tilt from "./Tilt";
import Stars from "./Stars";

const EMPTY = {
  toWatch: "Nothing queued yet. Discover movies or search above to build your watchlist.",
  watching: "Mark any movie as Currently Watching to track what you're in the middle of.",
  watched: "Movies you mark as watched will appear here.",
  favorites: "Tap the heart on any movie card to save your favorites here.",
};

const SORTS = {
  added: { label: "Recently added", fn: null },
  title: { label: "Title A-Z", fn: (a, b) => a.movie.Title.localeCompare(b.movie.Title) },
  year: { label: "Newest first", fn: (a, b) => (parseInt(b.movie.Year, 10) || 0) - (parseInt(a.movie.Year, 10) || 0) },
  rating: { label: "My rating", fn: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) },
};

function WatchCard({ item }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { movie, watched, watching, favorite } = item;
  const id = getMovieId(movie);
  const glow = () => dispatch(setAmbient(movie.Poster));

  const openDetails = () => {
    dispatch(recordRecentView(movie));
    navigate(`/movie/${encodeURIComponent(id)}`, { state: { movie } });
  };

  return (
    <article className="flex flex-col gap-2.5 rounded-2xl border border-line/70 bg-panel/75 p-2.5 transition hover:border-crimson/50">
      <div className="relative">
        <button
          type="button"
          onClick={openDetails}
          onMouseEnter={glow}
          onFocus={glow}
          className="block w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
        >
          <Tilt>
            <Poster src={movie.Poster} title={movie.Title} year={movie.Year} />
          </Tilt>
        </button>

        {watched && (
          <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[11px] font-bold text-black">
            Watched
          </span>
        )}
        {!watched && watching && (
          <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-black">
            Watching
          </span>
        )}

        <button
          type="button"
          onClick={() => dispatch(toggleFavorite(movie))}
          aria-pressed={favorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
            favorite
              ? "border-crimson bg-crimson text-white"
              : "border-white/15 bg-black/60 text-white/80 hover:border-crimson"
          }`}
        >
          <Heart className={`h-4 w-4 ${favorite ? "fill-white" : ""}`} />
        </button>
      </div>

      <button type="button" onClick={openDetails} className="text-left">
        <h3 className="line-clamp-1 font-display text-sm font-bold text-paper hover:text-crimson">
          {movie.Title}
        </h3>
        <p className="text-xs text-mute">{movie.Year}</p>
      </button>

      <Stars
        value={item.rating ?? 0}
        label={`Your rating for ${movie.Title}`}
        onChange={(rating) => dispatch(setRating({ id, rating }))}
      />

      <div className="mt-auto grid grid-cols-2 gap-1.5 pt-1">
        <button
          type="button"
          onClick={() => dispatch(toggleWatched(id))}
          aria-pressed={watched}
          className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
            watched
              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
              : "border-line bg-elevated text-paper hover:border-crimson"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{watched ? "Watched" : "Watched?"}</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(toggleWatching(id))}
          aria-pressed={watching}
          className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
            watching
              ? "border-amber-400/60 bg-amber-400/15 text-amber-300"
              : "border-line bg-elevated text-mute hover:text-paper"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{watching ? "Watching" : "Watch now"}</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(openTrailerModal(movie))}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-crimson px-2 py-1.5 text-[11px] font-semibold text-white transition hover:brightness-110"
        >
          <Play className="h-3 w-3 fill-white" />
          <span>Trailer</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(removeFromWatchlist(id))}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-elevated px-2 py-1.5 text-[11px] font-semibold text-mute transition hover:border-danger hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Remove</span>
        </button>
      </div>
    </article>
  );
}

function pickRandomItem(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function WatchlistTabs() {
  const dispatch = useDispatch();
  const [tab, setTab] = useState("toWatch");
  const [sort, setSort] = useState("added");
  const [shuffleTitle, setShuffleTitle] = useState(null);
  const timers = useRef([]);

  const all = useSelector(selectAll);
  const lists = {
    toWatch: useSelector(selectToWatch),
    watching: useSelector(selectWatching),
    watched: useSelector(selectWatched),
    favorites: useSelector(selectFavorites),
  };

  const tabs = [
    ["toWatch", "To Watch"],
    ["watching", "Currently Watching"],
    ["watched", "Watched"],
    ["favorites", "Favorites"],
  ];

  const sorter = SORTS[sort].fn;
  const items = sorter ? [...lists[tab]].sort(sorter) : lists[tab];

  useEffect(
    () => () => timers.current.forEach((id) => { clearInterval(id); clearTimeout(id); }),
    []
  );

  // Slot-machine style random pick preserved from original Reel Shelf
  const pickForTonight = () => {
    const pool = lists.toWatch;
    if (!pool.length || shuffleTitle) return;
    const pick = pickRandomItem(pool);
    const finish = () => {
      setShuffleTitle(null);
      dispatch(fetchMovieDetails(pick.movie));
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || pool.length === 1) return finish();

    setShuffleTitle(pool[0].movie.Title);
    const tick = setInterval(() => {
      setShuffleTitle(pickRandomItem(pool).movie.Title);
    }, 90);
    const stop = setTimeout(() => {
      clearInterval(tick);
      finish();
    }, 1300);
    timers.current = [tick, stop];
  };

  return (
    <section aria-label="Your library">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-line">
        <div role="tablist" className="flex flex-wrap gap-4 sm:gap-6">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors sm:text-base ${
                tab === id
                  ? "border-crimson text-paper"
                  : "border-transparent text-mute hover:text-paper"
              }`}
            >
              {label}{" "}
              <span className="ml-1 rounded-full bg-panel px-2 py-0.5 text-xs font-normal text-mute">
                {lists[id].length}
              </span>
            </button>
          ))}
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-mute">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-line bg-panel px-2.5 py-1.5 text-sm text-paper focus:border-crimson focus:outline-none"
            >
              {Object.entries(SORTS).map(([id, { label }]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          {tab === "toWatch" && lists.toWatch.length > 0 && (
            <button
              type="button"
              onClick={pickForTonight}
              disabled={Boolean(shuffleTitle)}
              className="inline-flex w-44 items-center justify-center gap-1.5 truncate rounded-lg border border-crimson px-3 py-1.5 text-sm font-semibold text-crimson transition-colors hover:bg-crimson hover:text-white disabled:bg-crimson disabled:text-white"
            >
              <Shuffle className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{shuffleTitle ?? "Pick for tonight"}</span>
            </button>
          )}
        </div>
      </div>

      {all.length === 0 || items.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-line p-10 text-center text-sm text-mute">
          {EMPTY[tab]}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => (
            <WatchCard key={getMovieId(item.movie)} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
