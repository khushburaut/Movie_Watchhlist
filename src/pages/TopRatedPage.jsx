import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Award, Filter } from "lucide-react";
import { loadTopRated } from "../features/movies/moviesSlice";
import MovieCard from "../components/MovieCard";
import { CardSkeleton } from "../components/Poster";
import { TMDB_GENRES, getMovieId, parseGenres } from "../services/movieNormalizer";

const TOP_SORTS = [
  { value: "rating_desc", label: "Highest Rated" },
  { value: "rating_asc", label: "Rating: Low to High" },
  { value: "popularity", label: "Most Popular" },
  { value: "newest", label: "Newest Releases" },
];

export default function TopRatedPage() {
  const dispatch = useDispatch();
  const { items, status } = useSelector((s) => s.movies.topRated);
  const [genre, setGenre] = useState("all");
  const [sort, setSort] = useState("rating_desc");

  useEffect(() => {
    if (status === "idle") {
      dispatch(loadTopRated());
    }
  }, [dispatch, status]);

  const availableGenres = useMemo(() => {
    const set = new Set();
    items.forEach((m) => parseGenres(m).forEach((g) => set.add(g)));
    if (set.size === 0) return TMDB_GENRES.map((g) => g.name);
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    let list = [...items];
    if (genre !== "all") {
      list = list.filter((m) =>
        parseGenres(m).some((g) => g.toLowerCase() === genre.toLowerCase())
      );
    }

    const num = (v) => parseFloat(v) || 0;
    if (sort === "rating_desc") list.sort((a, b) => num(b.imdbRating) - num(a.imdbRating));
    else if (sort === "rating_asc") list.sort((a, b) => num(a.imdbRating) - num(b.imdbRating));
    else if (sort === "popularity") list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    else if (sort === "newest")
      list.sort((a, b) => (parseInt(b.Year, 10) || 0) - (parseInt(a.Year, 10) || 0));

    return list;
  }, [items, genre, sort]);

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-crimson">
            <Award className="h-4 w-4" /> Critically Acclaimed
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
            Top Rated Movies
          </h1>
          <p className="mt-1 text-sm text-mute">
            All-time audience and critic favorites, ready for your watchlist.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-mute">
            <Filter className="h-4 w-4 text-crimson" />
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              aria-label="Filter top rated by genre"
              className="rounded-xl border border-line bg-panel px-3 py-2 text-sm text-paper focus:border-crimson focus:outline-none"
            >
              <option value="all">All Genres</option>
              {availableGenres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort top rated movies"
            className="rounded-xl border border-line bg-panel px-3 py-2 text-sm text-paper focus:border-crimson focus:outline-none"
          >
            {TOP_SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {status === "loading" || status === "idle" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-line p-12 text-center text-sm text-mute">
          No top-rated movies match the "{genre}" genre filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {filtered.map((movie) => (
            <MovieCard key={getMovieId(movie)} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
