import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Download, Play, ShieldAlert, Search, Film, Info } from "lucide-react";
import { loadHomeFeeds, openTrailerModal } from "../features/movies/moviesSlice";
import { selectAll } from "../features/watchlist/watchlistSlice";
import { getMovieId, isSameMovie } from "../services/movieNormalizer";
import { Poster } from "../components/Poster";

export default function DownloadTrailerPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("");

  const library = useSelector(selectAll);
  const { homeFeeds } = useSelector((s) => s.movies);

  useEffect(() => {
    if (homeFeeds.status === "idle") {
      dispatch(loadHomeFeeds());
    }
  }, [dispatch, homeFeeds.status]);

  const movies = useMemo(() => {
    const combined = [
      ...library.map((i) => i.movie),
      ...homeFeeds.trending,
      ...homeFeeds.popular,
      ...homeFeeds.recent,
    ];
    const unique = [];
    combined.forEach((m) => {
      if (m && !unique.some((u) => isSameMovie(u, m))) unique.push(m);
    });

    const q = filter.trim().toLowerCase();
    if (!q) return unique;
    return unique.filter(
      (m) =>
        (m.Title || "").toLowerCase().includes(q) ||
        (m.Genre || "").toLowerCase().includes(q)
    );
  }, [library, homeFeeds, filter]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-crimson">
            <Film className="h-4 w-4" /> Trailer Hub
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
            Trailers &amp; Authorized Downloads
          </h1>
          <p className="mt-1 text-sm text-mute">
            Stream official TMDB trailers directly inside CineVault.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter trailers by title..."
            className="w-full rounded-xl border border-line bg-panel py-2.5 pl-10 pr-3 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div>
          <p className="font-semibold text-amber-300">
            Authorized Trailer Playback Policy
          </p>
          <p className="mt-0.5 text-amber-100/85">
            Official trailers returned by TMDB are hosted on YouTube and are available for
            in-app streaming only. CineVault does not extract or download YouTube videos
            without authorization — direct downloads are enabled only when a video source
            explicitly permits downloading. Use <strong>Watch Trailer</strong> on any title
            below to play it inside CineVault.
          </p>
        </div>
      </div>

      {movies.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-line p-12 text-center text-sm text-mute">
          No movies match "{filter}".
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {movies.map((movie) => {
            const id = getMovieId(movie);
            const canDownload = Boolean(movie.allowDownload && movie.downloadUrl);

            return (
              <article
                key={id}
                className="flex gap-4 rounded-2xl border border-line bg-panel/80 p-3.5 transition hover:border-crimson/50"
              >
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/movie/${encodeURIComponent(id)}`, { state: { movie } })
                  }
                  className="w-20 shrink-0 overflow-hidden rounded-xl"
                >
                  <Poster src={movie.Poster} title={movie.Title} year={movie.Year} />
                </button>

                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="truncate font-display text-base font-bold text-paper">
                    {movie.Title}
                  </h2>
                  <p className="mt-0.5 text-xs text-mute">
                    {movie.Year !== "N/A" ? movie.Year : "—"}
                    {movie.Genre && movie.Genre !== "N/A" ? ` • ${movie.Genre}` : ""}
                  </p>

                  <span
                    className={`mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      canDownload
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-elevated text-mute"
                    }`}
                  >
                    {canDownload
                      ? "Direct Download Permitted"
                      : "Streaming Only (YouTube)"}
                  </span>

                  <div className="mt-auto flex flex-wrap gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => dispatch(openTrailerModal(movie))}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-crimson px-3.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-110"
                    >
                      <Play className="h-3.5 w-3.5 fill-white" />
                      Watch Trailer
                    </button>

                    {canDownload && (
                      <a
                        href={movie.downloadUrl}
                        download
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/movie/${encodeURIComponent(id)}`, { state: { movie } })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-elevated px-3 py-1.5 text-xs font-semibold text-paper hover:border-crimson"
                    >
                      <Info className="h-3.5 w-3.5" /> Details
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
