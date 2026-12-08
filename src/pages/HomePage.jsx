import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Play,
  Plus,
  Check,
  Info,
  Sparkles,
  Star,
  ChevronLeft,
  ChevronRight,
  Compass,
} from "lucide-react";
import { loadHomeFeeds, openTrailerModal } from "../features/movies/moviesSlice";
import {
  addToWatchlist,
  findWatchlistKey,
  selectAll,
} from "../features/watchlist/watchlistSlice";
import { recordRecentView } from "../features/recent/recentSlice";
import { getMovieId, parseGenres } from "../services/movieNormalizer";
import MovieCarousel from "../components/MovieCarousel";

export default function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { homeFeeds } = useSelector((s) => s.movies);
  const watchlistItems = useSelector((s) => s.watchlist.items);
  const allLibrary = useSelector(selectAll);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (homeFeeds.status === "idle") {
      dispatch(loadHomeFeeds());
    }
  }, [dispatch, homeFeeds.status]);

  const featuredPool = useMemo(() => {
    const list = homeFeeds.trending.length ? homeFeeds.trending : homeFeeds.popular;
    return list.slice(0, 5);
  }, [homeFeeds.trending, homeFeeds.popular]);

  const hero = featuredPool[heroIndex % Math.max(featuredPool.length, 1)] || null;
  const heroInWatchlist = Boolean(hero && findWatchlistKey(watchlistItems, hero));

  // Personalize recommendations using genres from user's library/favorites
  const personalizedRecommended = useMemo(() => {
    const basePool = [
      ...homeFeeds.recommended,
      ...homeFeeds.topRated,
      ...homeFeeds.popular,
    ];
    const seen = new Set();
    const deduped = basePool.filter((m) => {
      const id = getMovieId(m);
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });

    if (!allLibrary.length) return deduped.slice(0, 14);

    const genreScore = {};
    allLibrary.forEach((entry) => {
      const weight = entry.favorite ? 3 : entry.rating >= 4 ? 2 : 1;
      parseGenres(entry.movie).forEach((g) => {
        genreScore[g] = (genreScore[g] || 0) + weight;
      });
    });

    return [...deduped]
      .sort((a, b) => {
        const scoreMovie = (m) =>
          parseGenres(m).reduce((sum, g) => sum + (genreScore[g] || 0), 0);
        return scoreMovie(b) - scoreMovie(a);
      })
      .slice(0, 14);
  }, [homeFeeds.recommended, homeFeeds.topRated, homeFeeds.popular, allLibrary]);

  const isLoading = homeFeeds.status === "loading" || homeFeeds.status === "idle";

  const openHeroDetails = () => {
    if (!hero) return;
    dispatch(recordRecentView(hero));
    navigate(`/movie/${encodeURIComponent(getMovieId(hero))}`, {
      state: { movie: hero },
    });
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      {homeFeeds.usingFallback && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-crimson/30 bg-crimson/10 px-4 py-2.5 text-xs text-paper">
          <span>
            Showing curated CineVault catalog. Add{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono">
              VITE_TMDB_API_KEY
            </code>{" "}
            in your local <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono">.env</code>{" "}
            for live TMDB feeds and official YouTube trailers.
          </span>
          <Link
            to="/discover"
            className="font-semibold text-crimson underline-offset-4 hover:underline"
          >
            Search with OMDb →
          </Link>
        </div>
      )}

      {/* Featured Movie Banner */}
      {isLoading && !hero ? (
        <div className="mb-10 h-[420px] animate-pulse rounded-3xl border border-line bg-panel sm:h-[480px]" />
      ) : hero ? (
        <section
          aria-label="Featured movie"
          className="relative mb-12 overflow-hidden rounded-3xl border border-line bg-sidebar shadow-2xl"
        >
          <div className="relative min-h-[420px] sm:min-h-[490px] flex items-end">
            {(hero.Backdrop || (hero.Poster && hero.Poster !== "N/A")) ? (
              <img
                src={hero.Backdrop || hero.Poster}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-60 transition-transform duration-700"
              />
            ) : (
              <div
                aria-hidden="true"
                className={`absolute inset-0 bg-gradient-to-br ${
                  hero.accentGradient || "from-red-950 via-zinc-950 to-black"
                }`}
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0b0b0b] via-[#0b0b0b]/80 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0b0b0b] via-transparent to-[#0b0b0b]/30"
            />

            <div className="relative z-10 max-w-2xl p-6 sm:p-10 lg:p-12">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  <Sparkles className="h-3.5 w-3.5" /> Featured Tonight
                </span>
                {hero.imdbRating && hero.imdbRating !== "N/A" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-semibold text-amber-400 backdrop-blur-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    {hero.imdbRating}
                  </span>
                )}
                {hero.Year && hero.Year !== "N/A" && (
                  <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-medium text-white/90">
                    {hero.Year}
                  </span>
                )}
                {hero.Genres?.slice(0, 2).map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs text-white/80"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {hero.Title}
              </h1>

              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                {hero.Plot || "Explore cast, ratings, and official trailers inside CineVault."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    dispatch(recordRecentView(hero));
                    dispatch(openTrailerModal(hero));
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-crimson px-5 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(229,9,20,0.45)] transition hover:brightness-110 active:scale-95"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Watch Trailer
                </button>

                <button
                  type="button"
                  onClick={() => dispatch(addToWatchlist(hero))}
                  disabled={heroInWatchlist}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20 disabled:border-emerald-400/50 disabled:bg-emerald-500/20 disabled:text-emerald-300"
                >
                  {heroInWatchlist ? (
                    <>
                      <Check className="h-4 w-4" /> In Watchlist
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Add to Watchlist
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={openHeroDetails}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-sm font-semibold text-white/90 backdrop-blur-md transition hover:border-white/40"
                >
                  <Info className="h-4 w-4" /> Details
                </button>
              </div>
            </div>

            {featuredPool.length > 1 && (
              <div className="absolute bottom-5 right-6 z-10 hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() =>
                    setHeroIndex((i) => (i - 1 + featuredPool.length) % featuredPool.length)
                  }
                  aria-label="Previous featured movie"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white hover:border-crimson"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex gap-1.5 px-1">
                  {featuredPool.map((m, idx) => (
                    <button
                      key={getMovieId(m)}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`Show ${m.Title}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === heroIndex ? "w-6 bg-crimson" : "w-2 bg-white/35 hover:bg-white/60"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHeroIndex((i) => (i + 1) % featuredPool.length)}
                  aria-label="Next featured movie"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white hover:border-crimson"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      ) : null}

      <MovieCarousel
        title="Trending Movies"
        subtitle="What cinema lovers are streaming and saving this week"
        movies={homeFeeds.trending}
        loading={isLoading}
        action={
          <Link
            to="/discover"
            className="hidden items-center gap-1 rounded-full border border-line bg-panel px-3 py-1.5 text-xs font-semibold text-mute hover:border-crimson hover:text-paper sm:inline-flex"
          >
            <Compass className="h-3.5 w-3.5" /> Explore All
          </Link>
        }
      />

      <MovieCarousel
        title="Popular Movies"
        subtitle="Crowd favorites and blockbuster hits"
        movies={homeFeeds.popular}
        loading={isLoading}
      />

      <MovieCarousel
        title="Recently Released"
        subtitle="Fresh arrivals in theaters and digital"
        movies={homeFeeds.recent}
        loading={isLoading}
      />

      <MovieCarousel
        title="Recommended For You"
        subtitle={
          allLibrary.length > 0
            ? "Tailored from your watchlist, favorites, and personal ratings"
            : "Hand-picked essentials to kick off your CineVault library"
        }
        movies={personalizedRecommended}
        loading={isLoading}
      />
    </div>
  );
}
