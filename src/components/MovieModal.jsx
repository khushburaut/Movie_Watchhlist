import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { X, Play, Plus, Check, Heart, ExternalLink } from "lucide-react";
import { clearSelected, openTrailerModal } from "../features/movies/moviesSlice";
import {
  addToWatchlist,
  toggleFavorite,
  findWatchlistKey,
} from "../features/watchlist/watchlistSlice";
import { getMovieId } from "../services/movieNormalizer";
import { Poster } from "./Poster";

const val = (v) => (v && v !== "N/A" ? v : "Not listed");

export default function MovieModal() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selected, detailsStatus } = useSelector((s) => s.movies);
  const watchlistItems = useSelector((s) => s.watchlist.items);
  const key = selected ? findWatchlistKey(watchlistItems, selected) : null;
  const entry = key ? watchlistItems[key] : null;
  const added = Boolean(entry);
  const favorite = Boolean(entry?.favorite);
  const open = detailsStatus !== "idle";

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && dispatch(clearSelected());
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dispatch]);

  if (!open) return null;

  const hasPoster = selected && selected.Poster && selected.Poster !== "N/A";
  const rows = selected && [
    ["Genre", selected.Genre],
    ["Director", selected.Director],
    ["Actors", selected.Actors],
    ["Runtime", selected.Runtime],
    ["Rating", selected.imdbRating],
  ];

  const handleOpenFullPage = () => {
    if (!selected) return;
    const id = getMovieId(selected);
    dispatch(clearSelected());
    navigate(`/movie/${encodeURIComponent(id)}`, { state: { movie: selected } });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => dispatch(clearSelected())}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={selected?.Title || "Movie details"}
        onClick={(e) => e.stopPropagation()}
        className="pop relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line bg-sidebar p-5 sm:p-6"
      >
        {hasPoster && (
          <img
            src={selected.Poster}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-20 blur-2xl"
          />
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => dispatch(clearSelected())}
            aria-label="Close movie modal"
            className="absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel text-mute hover:text-paper"
          >
            <X className="h-4 w-4" />
          </button>

          {detailsStatus === "loading" && (
            <div className="grid animate-pulse gap-6 sm:grid-cols-[200px_1fr]" aria-busy="true">
              <div className="aspect-[2/3] rounded-xl bg-elevated" />
              <div className="space-y-3 pt-8">
                <div className="h-7 w-2/3 rounded bg-elevated" />
                <div className="h-4 w-full rounded bg-elevated" />
                <div className="h-4 w-5/6 rounded bg-elevated" />
              </div>
            </div>
          )}

          {detailsStatus === "failed" && (
            <p className="py-10 text-center text-mute">
              Could not load details for this movie. Close this and try again.
            </p>
          )}

          {detailsStatus === "succeeded" && selected && (
            <div className="grid gap-6 sm:grid-cols-[210px_1fr]">
              <Poster src={selected.Poster} title={selected.Title} year={selected.Year} />
              <div>
                <h2 className="pr-12 font-display text-2xl font-extrabold text-paper">
                  {selected.Title}
                </h2>
                <p className="mb-4 text-sm text-mute">{selected.Year}</p>
                <p className="mb-5 text-sm leading-relaxed text-paper/90">
                  {val(selected.Plot)}
                </p>
                <dl className="mb-6 grid grid-cols-[100px_1fr] gap-y-2 text-sm">
                  {rows.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-mute">{k}</dt>
                      <dd className="text-paper">{val(v)}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => dispatch(openTrailerModal(selected))}
                    className="inline-flex items-center gap-2 rounded-xl bg-crimson px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    Watch Trailer
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(addToWatchlist(selected))}
                    disabled={added}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel px-4 py-2 text-sm font-semibold text-paper transition hover:border-crimson disabled:border-emerald-500/40 disabled:text-emerald-400"
                  >
                    {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    {added ? "In Watchlist" : "Add to Watchlist"}
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(toggleFavorite(selected))}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                      favorite
                        ? "border-crimson bg-crimson/15 text-crimson"
                        : "border-line bg-panel text-mute hover:text-paper"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${favorite ? "fill-crimson" : ""}`} />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenFullPage}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel px-3.5 py-2 text-sm font-semibold text-paper hover:border-crimson"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Full Details
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
