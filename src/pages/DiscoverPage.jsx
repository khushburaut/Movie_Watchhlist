import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { SlidersHorizontal, RotateCcw, Film } from "lucide-react";
import SearchBar from "../components/SearchBar";
import MovieCard from "../components/MovieCard";
import { CardSkeleton } from "../components/Poster";
import {
  TMDB_GENRES,
  getMovieId,
  isSameMovie,
  parseGenres,
} from "../services/movieNormalizer";
import { discoverTmdbMovies, filterAndSortCatalog } from "../services/tmdb";
import { clearSearchResults } from "../features/movies/moviesSlice";

const YEARS = [
  { value: "all", label: "All Years" },
  { value: "2025", label: "2025" },
  { value: "2024", label: "2024" },
  { value: "2023", label: "2023" },
  { value: "2022", label: "2022" },
  { value: "2020s", label: "2020s" },
  { value: "2010s", label: "2010s" },
  { value: "2000s", label: "2000s" },
  { value: "1990s", label: "1990s" },
];

const RATINGS = [
  { value: "0", label: "Any Rating" },
  { value: "8", label: "8.0+ Masterpieces" },
  { value: "7", label: "7.0+ Great" },
  { value: "6", label: "6.0+ Good" },
  { value: "5", label: "5.0+" },
];

const SORTS = [
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Highest Rating" },
  { value: "release_date", label: "Release Date" },
  { value: "title", label: "Title (A-Z)" },
];

export default function DiscoverPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [genreId, setGenreId] = useState("");
  const [year, setYear] = useState("all");
  const [minRating, setMinRating] = useState("0");
  const [sortBy, setSortBy] = useState("popularity");

  const [tmdbItems, setTmdbItems] = useState([]);
  const [discoverLoading, setDiscoverLoading] = useState(true);
  const [discoverError, setDiscoverError] = useState(null);

  const { results: omdbResults, status: omdbStatus, error: omdbError } = useSelector(
    (s) => s.movies
  );

  const setQuery = (nextQ) => {
    if (nextQ) setSearchParams({ q: nextQ }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const selectedGenre = TMDB_GENRES.find((g) => String(g.id) === String(genreId));
  const genreName = selectedGenre?.name || "all";

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setDiscoverLoading(true);
      setDiscoverError(null);
      try {
        const res = await discoverTmdbMovies({
          query,
          genreId,
          genreName,
          year,
          minRating: Number(minRating),
          sortBy,
        });
        if (!cancelled) {
          setTmdbItems(res.results || []);
        }
      } catch (err) {
        if (!cancelled) {
          setDiscoverError(err.message || "Could not load discovery catalog.");
        }
      } finally {
        if (!cancelled) setDiscoverLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, genreId, genreName, year, minRating, sortBy]);

  // Combine OMDb search results (when searching by title) with TMDB discover results without duplicates
  const displayedMovies = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length >= 2 && omdbStatus === "succeeded" && omdbResults.length > 0) {
      const merged = [...omdbResults];
      tmdbItems.forEach((m) => {
        if (!merged.some((existing) => isSameMovie(existing, m))) {
          merged.push(m);
        }
      });
      return filterAndSortCatalog(merged, {
        genreName,
        year,
        minRating: Number(minRating),
        sortBy,
      });
    }
    return tmdbItems;
  }, [query, omdbStatus, omdbResults, tmdbItems, genreName, year, minRating, sortBy]);

  const handleReset = () => {
    setGenreId("");
    setYear("all");
    setMinRating("0");
    setSortBy("popularity");
    setSearchParams({}, { replace: true });
    dispatch(clearSearchResults());
  };

  const hasFilters =
    query.trim() || genreId || year !== "all" || minRating !== "0" || sortBy !== "popularity";

  const isLoading = discoverLoading || (query.trim().length >= 2 && omdbStatus === "loading");

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
          Discover Movies
        </h1>
        <p className="mt-1 text-sm text-mute">
          Search via OMDb &amp; TMDB, filter by genre, year, or rating, and watch trailers instantly.
        </p>
      </div>

      <div className="mb-6 rounded-2xl border border-line bg-sidebar/90 p-4 sm:p-5">
        <div className="mb-4">
          <SearchBar value={query} onChange={setQuery} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-mute">
            Genre
            <select
              value={genreId}
              onChange={(e) => setGenreId(e.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-sm font-normal text-paper focus:border-crimson focus:outline-none"
            >
              <option value="">All Genres</option>
              {TMDB_GENRES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-mute">
            Release Year
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-sm font-normal text-paper focus:border-crimson focus:outline-none"
            >
              {YEARS.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-mute">
            Minimum Rating
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-sm font-normal text-paper focus:border-crimson focus:outline-none"
            >
              {RATINGS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-mute">
            Sort By
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-sm font-normal text-paper focus:border-crimson focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasFilters}
              className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-line bg-panel px-4 text-sm font-semibold text-paper transition hover:border-crimson disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" /> Reset Filters
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs text-mute">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-crimson" />
            Showing {displayedMovies.length}{" "}
            {displayedMovies.length === 1 ? "movie" : "movies"}
            {selectedGenre ? ` in ${selectedGenre.name}` : ""}
          </span>

          {query.trim().length >= 2 && omdbStatus === "failed" && omdbError && (
            <span className="text-amber-400">OMDb note: {omdbError}</span>
          )}
        </div>
      </div>

      {discoverError && (
        <div role="alert" className="mb-6 rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm text-danger">
          {discoverError}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : displayedMovies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line py-16 text-center">
          <Film className="mb-3 h-10 w-10 text-mute" />
          <h2 className="font-display text-lg font-bold text-paper">No matching movies</h2>
          <p className="mt-1 max-w-md text-sm text-mute">
            Try adjusting your title search, genre, release year, or minimum rating filter.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 rounded-xl bg-crimson px-4 py-2 text-sm font-semibold text-white hover:brightness-110"
            >
              Reset all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {displayedMovies.map((movie) => (
            <MovieCard
              key={`${getMovieId(movie)}-${parseGenres(movie)[0] || ""}`}
              movie={movie}
            />
          ))}
        </div>
      )}
    </div>
  );
}
