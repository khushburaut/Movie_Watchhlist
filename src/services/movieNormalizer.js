export const TMDB_GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

const GENRE_BY_ID = Object.fromEntries(TMDB_GENRES.map((g) => [g.id, g.name]));

export function getMovieId(movie) {
  if (!movie) return "";
  if (movie.imdbID) return movie.imdbID;
  if (movie.tmdbId) return `tmdb-${movie.tmdbId}`;
  if (movie.id) return `tmdb-${movie.id}`;
  return "";
}

export function parseRuntimeMinutes(runtime) {
  if (typeof runtime === "number" && Number.isFinite(runtime) && runtime > 0) {
    return runtime;
  }
  if (typeof runtime !== "string") return null;
  const match = runtime.match(/(\d+)/);
  if (!match) return null;
  const mins = Number(match[1]);
  return Number.isFinite(mins) && mins > 0 ? mins : null;
}

export function parseGenres(movie) {
  if (!movie) return [];
  if (Array.isArray(movie.Genres) && movie.Genres.length > 0) {
    return movie.Genres;
  }
  if (Array.isArray(movie.genres) && movie.genres.length > 0) {
    return movie.genres.map((g) => (typeof g === "string" ? g : g.name)).filter(Boolean);
  }
  if (Array.isArray(movie.genre_ids) && movie.genre_ids.length > 0) {
    return movie.genre_ids.map((id) => GENRE_BY_ID[id]).filter(Boolean);
  }
  if (typeof movie.Genre === "string" && movie.Genre !== "N/A") {
    return movie.Genre.split(",").map((g) => g.trim()).filter(Boolean);
  }
  return [];
}

export function normalizeTmdbMovie(m) {
  if (!m) return null;
  const genres = parseGenres(m);
  const tmdbId = m.id ?? m.tmdbId;
  const imdbID = m.external_ids?.imdb_id || m.imdb_id || m.imdbID || `tmdb-${tmdbId}`;
  const releaseDate = m.release_date || m.releaseDate || "";
  const year = releaseDate ? releaseDate.slice(0, 4) : m.Year || "N/A";

  const crew = m.credits?.crew || [];
  const directors = crew.filter((c) => c.job === "Director").map((c) => c.name);
  const castList = (m.credits?.cast || []).slice(0, 10).map((c) => ({
    id: c.id,
    name: c.name,
    character: c.character || "",
    profilePath: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null,
  }));

  const runtimeMinutes = parseRuntimeMinutes(m.runtime ?? m.Runtime);

  return {
    imdbID,
    tmdbId,
    Title: m.title || m.original_title || m.Title || "Untitled",
    Year: year,
    releaseDate,
    Poster: m.poster_path
      ? `https://image.tmdb.org/t/p/w500${m.poster_path}`
      : m.Poster || "N/A",
    Backdrop: m.backdrop_path
      ? `https://image.tmdb.org/t/p/original${m.backdrop_path}`
      : m.Backdrop || null,
    Plot: m.overview || m.Plot || "",
    Genre: genres.length ? genres.join(", ") : "N/A",
    Genres: genres,
    imdbRating:
      typeof m.vote_average === "number" && m.vote_average > 0
        ? m.vote_average.toFixed(1)
        : m.imdbRating || "N/A",
    voteCount: m.vote_count || 0,
    popularity: m.popularity || 0,
    Runtime: runtimeMinutes ? `${runtimeMinutes} min` : m.Runtime || "N/A",
    runtimeMinutes,
    Director: directors.length ? directors.join(", ") : m.Director || "N/A",
    Actors: castList.length
      ? castList.slice(0, 5).map((c) => c.name).join(", ")
      : m.Actors || "N/A",
    Cast: castList,
    recommendations: Array.isArray(m.recommendations?.results)
      ? m.recommendations.results.slice(0, 12).map(normalizeTmdbMovie)
      : [],
    source: "tmdb",
  };
}

export function normalizeOmdbMovie(m) {
  if (!m) return null;
  const genres = parseGenres(m);
  const runtimeMinutes = parseRuntimeMinutes(m.Runtime);
  return {
    ...m,
    imdbID: m.imdbID,
    Title: m.Title || "Untitled",
    Year: m.Year || "N/A",
    releaseDate: m.Released && m.Released !== "N/A" ? m.Released : m.Year || "",
    Poster: m.Poster || "N/A",
    Backdrop: m.Backdrop || (m.Poster && m.Poster !== "N/A" ? m.Poster : null),
    Plot: m.Plot && m.Plot !== "N/A" ? m.Plot : "",
    Genre: m.Genre || (genres.length ? genres.join(", ") : "N/A"),
    Genres: genres,
    imdbRating: m.imdbRating || "N/A",
    Runtime: m.Runtime || "N/A",
    runtimeMinutes,
    Director: m.Director || "N/A",
    Actors: m.Actors || "N/A",
    Cast: m.Cast || [],
    popularity: Number(m.popularity) || 50,
    source: "omdb",
  };
}

export function isSameMovie(a, b) {
  if (!a || !b) return false;
  if (a.imdbID && b.imdbID && a.imdbID === b.imdbID) return true;
  if (a.tmdbId && b.tmdbId && Number(a.tmdbId) === Number(b.tmdbId)) return true;
  const titleA = (a.Title || "").trim().toLowerCase();
  const titleB = (b.Title || "").trim().toLowerCase();
  const yearA = String(a.Year || "").slice(0, 4);
  const yearB = String(b.Year || "").slice(0, 4);
  return Boolean(titleA && titleA === titleB && yearA && yearA === yearB);
}
