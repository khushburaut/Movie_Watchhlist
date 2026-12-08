import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Play,
  Plus,
  Check,
  Heart,
  Clock,
  Calendar,
  Star,
  ListPlus,
  CheckCircle2,
  Eye,
  User,
} from "lucide-react";
import { fetchMovieDetails, openTrailerModal } from "../features/movies/moviesSlice";
import {
  addToWatchlist,
  removeFromWatchlist,
  toggleFavorite,
  toggleWatched,
  toggleWatching,
  setRating,
  setReview,
  enrichMovieMetadata,
  findWatchlistKey,
} from "../features/watchlist/watchlistSlice";
import { recordRecentView } from "../features/recent/recentSlice";
import { setAmbient } from "../features/ui/uiSlice";
import { fetchMovieTrailer } from "../services/tmdb";
import { getMovieId, parseGenres } from "../services/movieNormalizer";
import { Poster } from "../components/Poster";
import Stars from "../components/Stars";
import MovieCarousel from "../components/MovieCarousel";
import AddToPlaylistMenu from "../components/AddToPlaylistMenu";

export default function MovieDetailsPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id || "");
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const initialMovie = location.state?.movie || null;

  const { selected, detailsStatus } = useSelector((s) => s.movies);
  const watchlistItems = useSelector((s) => s.watchlist.items);

  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [draftReview, setDraftReview] = useState(null);
  const [reviewSaved, setReviewSaved] = useState(false);
  const [fetchedTrailer, setFetchedTrailer] = useState(null);

  const activeMovie =
    selected && (getMovieId(selected) === decodedId || selected.imdbID === decodedId)
      ? selected
      : initialMovie;

  const watchlistKey = activeMovie ? findWatchlistKey(watchlistItems, activeMovie) : null;
  const entry = watchlistKey ? watchlistItems[watchlistKey] : null;
  const reviewText = draftReview !== null ? draftReview : entry?.review || "";

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(fetchMovieDetails(initialMovie || decodedId));
  }, [decodedId, initialMovie, dispatch]);

  const activeMovieId = activeMovie ? getMovieId(activeMovie) : "";
  const activeMovieTmdbId = activeMovie?.tmdbId || null;
  const activeMovieHasEmbeddedTrailer = Boolean(activeMovie?.trailer?.key);

  useEffect(() => {
    if (!activeMovie) return;
    dispatch(recordRecentView(activeMovie));
    dispatch(setAmbient(activeMovie.Poster));
    dispatch(enrichMovieMetadata(activeMovie));
  }, [activeMovie, dispatch]);

  useEffect(() => {
    let cancelled = false;
    if (!activeMovieId || activeMovieHasEmbeddedTrailer) return;
    fetchMovieTrailer({
      imdbID: activeMovieId,
      tmdbId: activeMovieTmdbId,
      Title: activeMovie?.Title,
      Year: activeMovie?.Year,
    }).then((res) => {
      if (!cancelled) setFetchedTrailer(res);
    });
    return () => {
      cancelled = true;
    };
  }, [activeMovieId, activeMovieTmdbId, activeMovieHasEmbeddedTrailer, activeMovie?.Title, activeMovie?.Year]);

  const inlineTrailer = activeMovie?.trailer?.key
    ? { best: activeMovie.trailer, unavailableReason: null }
    : fetchedTrailer;

  const handleSaveReview = (e) => {
    e.preventDefault();
    if (!activeMovie) return;
    if (!watchlistKey) {
      dispatch(addToWatchlist(activeMovie));
    }
    dispatch(setReview({ id: watchlistKey || getMovieId(activeMovie), review: reviewText }));
    setReviewSaved(true);
    setTimeout(() => setReviewSaved(false), 2000);
  };

  if (detailsStatus === "loading" && !activeMovie) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-80 rounded-3xl bg-panel" />
        <div className="h-32 rounded-2xl bg-panel" />
      </div>
    );
  }

  if (!activeMovie) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-panel p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-paper">Movie Not Found</h1>
        <p className="mt-2 text-sm text-mute">
          We couldn't load details for this title right now.
        </p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-crimson px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Go Back
        </button>
      </div>
    );
  }

  const genres = parseGenres(activeMovie);
  const cast = activeMovie.Cast || [];

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-3.5 py-2 text-xs font-semibold text-mute transition hover:border-crimson hover:text-paper"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Cinematic Backdrop Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-line bg-sidebar">
        {(activeMovie.Backdrop || (activeMovie.Poster && activeMovie.Poster !== "N/A")) && (
          <img
            src={activeMovie.Backdrop || activeMovie.Poster}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b0b0b] via-[#0b0b0b]/85 to-[#0b0b0b]/50"
        />

        <div className="relative z-10 grid gap-8 p-6 sm:p-8 lg:grid-cols-[240px_1fr] lg:p-10">
          <div className="mx-auto w-48 sm:w-56 lg:w-full">
            <Poster
              src={activeMovie.Poster}
              title={activeMovie.Title}
              year={activeMovie.Year}
              className="shadow-2xl"
            />
          </div>

          <div className="flex flex-col justify-center">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
              {activeMovie.imdbRating && activeMovie.imdbRating !== "N/A" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-3 py-1 font-bold text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {activeMovie.imdbRating} / 10
                </span>
              )}
              {(activeMovie.releaseDate || activeMovie.Year) && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-neutral-200">
                  <Calendar className="h-3.5 w-3.5 text-crimson" />
                  {activeMovie.releaseDate || activeMovie.Year}
                </span>
              )}
              {activeMovie.Runtime && activeMovie.Runtime !== "N/A" && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-neutral-200">
                  <Clock className="h-3.5 w-3.5 text-crimson" />
                  {activeMovie.Runtime}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {activeMovie.Title}
            </h1>

            {genres.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-lg border border-white/10 bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-neutral-200 sm:text-base">
              {activeMovie.Plot || "Overview is not available for this title."}
            </p>

            {activeMovie.Director && activeMovie.Director !== "N/A" && (
              <p className="mt-3 text-sm text-neutral-400">
                <span className="font-semibold text-white">Director:</span>{" "}
                {activeMovie.Director}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => dispatch(openTrailerModal(activeMovie))}
                className="inline-flex items-center gap-2 rounded-xl bg-crimson px-5 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)] transition hover:brightness-110"
              >
                <Play className="h-4 w-4 fill-white" />
                Watch Trailer
              </button>

              <button
                type="button"
                onClick={() => {
                  if (watchlistKey) dispatch(removeFromWatchlist(watchlistKey));
                  else dispatch(addToWatchlist(activeMovie));
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  watchlistKey
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {watchlistKey ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {watchlistKey ? "In Watchlist" : "Add to Watchlist"}
              </button>

              <button
                type="button"
                onClick={() => dispatch(toggleFavorite(activeMovie))}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  entry?.favorite
                    ? "border-crimson bg-crimson/20 text-crimson"
                    : "border-white/20 bg-white/10 text-white hover:border-crimson"
                }`}
              >
                <Heart className={`h-4 w-4 ${entry?.favorite ? "fill-crimson" : ""}`} />
                {entry?.favorite ? "Favorited" : "Favorite"}
              </button>

              {watchlistKey && (
                <>
                  <button
                    type="button"
                    onClick={() => dispatch(toggleWatching(watchlistKey))}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-3 text-sm font-semibold transition ${
                      entry?.watching
                        ? "border-amber-400 bg-amber-400/15 text-amber-300"
                        : "border-white/20 bg-black/40 text-neutral-300 hover:text-white"
                    }`}
                  >
                    <Eye className="h-4 w-4" />
                    {entry?.watching ? "Watching" : "Mark Watching"}
                  </button>

                  <button
                    type="button"
                    onClick={() => dispatch(toggleWatched(watchlistKey))}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-3 text-sm font-semibold transition ${
                      entry?.watched
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                        : "border-white/20 bg-black/40 text-neutral-300 hover:text-white"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {entry?.watched ? "Watched" : "Mark Watched"}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setPlaylistOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/40 px-4 py-3 text-sm font-semibold text-white hover:border-crimson"
              >
                <ListPlus className="h-4 w-4" />
                Add to Playlist
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Rating & Review + Trailer Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-panel p-6">
          <h2 className="font-display text-xl font-bold text-paper">
            Personal Rating &amp; Review
          </h2>
          <p className="mt-1 text-xs text-mute">
            Rate this film and keep private notes in your CineVault library.
          </p>

          <div className="mt-4 flex items-center gap-3">
            <Stars
              value={entry?.rating ?? 0}
              label={`Rate ${activeMovie.Title}`}
              onChange={(rating) =>
                dispatch(
                  setRating({
                    id: watchlistKey || getMovieId(activeMovie),
                    rating,
                    movie: activeMovie,
                  })
                )
              }
            />
            <span className="text-sm font-semibold text-paper">
              {entry?.rating ? `${entry.rating} / 5 stars` : "Not rated yet"}
            </span>
          </div>

          <form onSubmit={handleSaveReview} className="mt-4 space-y-3">
            <textarea
              rows={4}
              value={reviewText}
              onChange={(e) => setDraftReview(e.target.value)}
              placeholder="Write your thoughts, favorite scenes, or who recommended it..."
              className="w-full rounded-xl border border-line bg-sidebar p-3 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="rounded-xl bg-crimson px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Save Review
              </button>
              {reviewSaved && (
                <span className="text-xs font-semibold text-emerald-400">
                  Saved to your library!
                </span>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-line bg-panel p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-paper">Official Trailer</h2>
            <button
              type="button"
              onClick={() => dispatch(openTrailerModal(activeMovie))}
              className="text-xs font-semibold text-crimson hover:underline"
            >
              Open Theater Mode
            </button>
          </div>

          {inlineTrailer?.best?.key ? (
            <div className="aspect-video overflow-hidden rounded-xl border border-line bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${inlineTrailer.best.key}?rel=0&modestbranding=1`}
                title={`${activeMovie.Title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center rounded-xl border border-dashed border-line bg-sidebar px-4 text-center">
              <Play className="mb-2 h-8 w-8 text-crimson" />
              <p className="text-sm font-semibold text-paper">
                {inlineTrailer
                  ? "Trailer currently unavailable inline"
                  : "Checking TMDB for official trailer..."}
              </p>
              {inlineTrailer?.unavailableReason && (
                <p className="mt-1 max-w-sm text-xs text-mute">
                  {inlineTrailer.unavailableReason}
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Cast Section */}
      {(cast.length > 0 || (activeMovie.Actors && activeMovie.Actors !== "N/A")) && (
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-paper">Cast</h2>
          {cast.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {cast.map((person) => (
                <div
                  key={person.id || person.name}
                  className="flex items-center gap-3 rounded-xl border border-line bg-panel p-3"
                >
                  {person.profilePath ? (
                    <img
                      src={person.profilePath}
                      alt={person.name}
                      className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-elevated text-mute">
                      <User className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-paper">{person.name}</p>
                    {person.character && (
                      <p className="truncate text-xs text-mute">{person.character}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {activeMovie.Actors.split(",").map((actor) => (
                <span
                  key={actor.trim()}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-3.5 py-2 text-sm text-paper"
                >
                  <User className="h-4 w-4 text-crimson" />
                  {actor.trim()}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {activeMovie.recommendations?.length > 0 && (
        <MovieCarousel
          title="More Like This"
          subtitle="Related movies you might enjoy"
          movies={activeMovie.recommendations}
        />
      )}

      <AddToPlaylistMenu
        movie={activeMovie}
        open={playlistOpen}
        onClose={() => setPlaylistOpen(false)}
      />
    </div>
  );
}
