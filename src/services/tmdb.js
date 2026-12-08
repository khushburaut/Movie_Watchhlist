import { FALLBACK_CATALOG } from "../data/fallbackCatalog";
import { normalizeTmdbMovie, parseGenres } from "./movieNormalizer";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || import.meta.env.VITE_TMDB_KEY || "";
const TMDB_READ_TOKEN = import.meta.env.VITE_TMDB_READ_TOKEN || "";

export function hasTmdbConfig() {
  return Boolean(TMDB_API_KEY || TMDB_READ_TOKEN);
}

async function tmdbFetch(path, params = {}) {
  if (!hasTmdbConfig()) {
    throw new Error("TMDB_KEY_MISSING");
  }

  const url = new URL(`${TMDB_BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, String(v));
    }
  });

  const headers = { Accept: "application/json" };
  if (TMDB_READ_TOKEN) {
    headers.Authorization = `Bearer ${TMDB_READ_TOKEN}`;
  } else if (TMDB_API_KEY) {
    url.searchParams.set("api_key", TMDB_API_KEY);
  }

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status})`);
  }
  return res.json();
}

export function pickBestTrailer(videos = []) {
  const youtubeVideos = videos.filter(
    (v) => v && v.site === "YouTube" && typeof v.key === "string" && v.key.length > 0
  );

  const score = (v) => {
    let s = 0;
    if (v.type === "Trailer") s += 100;
    else if (v.type === "Teaser") s += 60;
    else if (v.type === "Clip") s += 20;
    else s += 10;
    if (v.official) s += 30;
    return s;
  };

  const sorted = [...youtubeVideos].sort((a, b) => score(b) - score(a));
  return {
    best: sorted[0] || null,
    allYouTube: sorted,
  };
}

export async function resolveTmdbId(movie) {
  if (!movie) return null;
  if (movie.tmdbId) return Number(movie.tmdbId);
  const imdbID = movie.imdbID || "";
  if (imdbID.startsWith("tmdb-")) {
    return Number(imdbID.replace("tmdb-", ""));
  }
  if (imdbID.startsWith("tt")) {
    const found = await tmdbFetch(`/find/${encodeURIComponent(imdbID)}`, {
      external_source: "imdb_id",
    });
    if (found.movie_results?.length) {
      return found.movie_results[0].id;
    }
  }
  if (movie.Title) {
    const search = await tmdbFetch("/search/movie", {
      query: movie.Title,
      year: movie.Year && movie.Year !== "N/A" ? String(movie.Year).slice(0, 4) : "",
    });
    if (search.results?.length) {
      return search.results[0].id;
    }
  }
  return null;
}

export async function fetchMovieTrailer(movie) {
  if (!hasTmdbConfig()) {
    return {
      best: null,
      videos: [],
      tmdbId: movie?.tmdbId || null,
      downloadable: false,
      unavailableReason:
        "TMDB API key is not configured yet. Add VITE_TMDB_API_KEY to your local .env file to stream official trailers from TMDB.",
    };
  }

  try {
    const tmdbId = await resolveTmdbId(movie);
    if (!tmdbId) {
      return {
        best: null,
        videos: [],
        tmdbId: null,
        downloadable: false,
        unavailableReason: "Could not match this title in TMDB to locate an official trailer.",
      };
    }

    const data = await tmdbFetch(`/movie/${tmdbId}/videos`, { language: "en-US" });
    let { best, allYouTube } = pickBestTrailer(data.results || []);

    if (!best) {
      const fallbackLang = await tmdbFetch(`/movie/${tmdbId}/videos`);
      const picked = pickBestTrailer(fallbackLang.results || []);
      best = picked.best;
      allYouTube = picked.allYouTube;
    }

    if (!best) {
      return {
        best: null,
        videos: [],
        tmdbId,
        downloadable: false,
        unavailableReason: "No official trailer or teaser video is available for this movie.",
      };
    }

    return {
      best,
      videos: allYouTube,
      tmdbId,
      downloadable: false,
      unavailableReason: null,
    };
  } catch (err) {
    return {
      best: null,
      videos: [],
      tmdbId: movie?.tmdbId || null,
      downloadable: false,
      unavailableReason: err.message || "Unable to fetch trailer information right now.",
    };
  }
}

export async function fetchHomeFeeds() {
  if (!hasTmdbConfig()) {
    return {
      usingFallback: true,
      trending: FALLBACK_CATALOG.filter((m) => m.categories.includes("trending")),
      popular: FALLBACK_CATALOG.filter((m) => m.categories.includes("popular")),
      recent: FALLBACK_CATALOG.filter((m) => m.categories.includes("recent")),
      topRated: FALLBACK_CATALOG.filter((m) => m.categories.includes("topRated")),
      recommended: FALLBACK_CATALOG.filter((m) => m.categories.includes("recommended")),
    };
  }

  try {
    const [trendingRes, popularRes, recentRes, topRatedRes] = await Promise.all([
      tmdbFetch("/trending/movie/week"),
      tmdbFetch("/movie/popular"),
      tmdbFetch("/movie/now_playing"),
      tmdbFetch("/movie/top_rated"),
    ]);

    const trending = (trendingRes.results || []).slice(0, 16).map(normalizeTmdbMovie);
    const popular = (popularRes.results || []).slice(0, 16).map(normalizeTmdbMovie);
    const recent = (recentRes.results || []).slice(0, 16).map(normalizeTmdbMovie);
    const topRated = (topRatedRes.results || []).slice(0, 16).map(normalizeTmdbMovie);

    return {
      usingFallback: false,
      trending,
      popular,
      recent,
      topRated,
      recommended: [...topRated.slice(0, 6), ...popular.slice(4, 10)],
    };
  } catch {
    return {
      usingFallback: true,
      error: "Live TMDB feed unavailable — showing curated catalog.",
      trending: FALLBACK_CATALOG.filter((m) => m.categories.includes("trending")),
      popular: FALLBACK_CATALOG.filter((m) => m.categories.includes("popular")),
      recent: FALLBACK_CATALOG.filter((m) => m.categories.includes("recent")),
      topRated: FALLBACK_CATALOG.filter((m) => m.categories.includes("topRated")),
      recommended: FALLBACK_CATALOG.filter((m) => m.categories.includes("recommended")),
    };
  }
}

export function filterAndSortCatalog(movies, { query, genreName, year, minRating, sortBy }) {
  let list = [...movies];

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    list = list.filter(
      (m) =>
        (m.Title || "").toLowerCase().includes(q) ||
        (m.Director || "").toLowerCase().includes(q) ||
        (m.Actors || "").toLowerCase().includes(q)
    );
  }

  if (genreName && genreName !== "all") {
    list = list.filter((m) =>
      parseGenres(m).some((g) => g.toLowerCase() === genreName.toLowerCase())
    );
  }

  if (year && year !== "all") {
    if (year.endsWith("s")) {
      const decade = parseInt(year, 10);
      list = list.filter((m) => {
        const y = parseInt(String(m.Year).slice(0, 4), 10);
        return y >= decade && y < decade + 10;
      });
    } else {
      list = list.filter((m) => String(m.Year).startsWith(year));
    }
  }

  if (minRating && Number(minRating) > 0) {
    list = list.filter((m) => parseFloat(m.imdbRating) >= Number(minRating));
  }

  const sorters = {
    popularity: (a, b) => (b.popularity || 0) - (a.popularity || 0),
    rating: (a, b) => (parseFloat(b.imdbRating) || 0) - (parseFloat(a.imdbRating) || 0),
    release_date: (a, b) =>
      String(b.releaseDate || b.Year || "").localeCompare(String(a.releaseDate || a.Year || "")),
    title: (a, b) => (a.Title || "").localeCompare(b.Title || ""),
  };

  if (sorters[sortBy]) {
    list.sort(sorters[sortBy]);
  }
  return list;
}

export async function discoverTmdbMovies({
  query = "",
  genreId = "",
  genreName = "all",
  year = "all",
  minRating = 0,
  sortBy = "popularity",
  page = 1,
}) {
  if (!hasTmdbConfig()) {
    const results = filterAndSortCatalog(FALLBACK_CATALOG, {
      query,
      genreName,
      year,
      minRating,
      sortBy,
    });
    return { results, totalPages: 1, usingFallback: true };
  }

  try {
    if (query.trim()) {
      const data = await tmdbFetch("/search/movie", {
        query: query.trim(),
        page,
        include_adult: false,
      });
      const normalized = (data.results || []).map(normalizeTmdbMovie);
      const filtered = filterAndSortCatalog(normalized, {
        genreName,
        year,
        minRating,
        sortBy,
      });
      return {
        results: filtered,
        totalPages: data.total_pages || 1,
        usingFallback: false,
      };
    }

    const tmdbSortMap = {
      popularity: "popularity.desc",
      rating: "vote_average.desc",
      release_date: "primary_release_date.desc",
      title: "original_title.asc",
    };

    const params = {
      page,
      sort_by: tmdbSortMap[sortBy] || "popularity.desc",
      include_adult: false,
      "vote_count.gte": sortBy === "rating" ? 150 : 20,
    };
    if (genreId) params.with_genres = genreId;
    if (minRating > 0) params["vote_average.gte"] = minRating;
    if (year && year !== "all") {
      if (year.endsWith("s")) {
        const start = parseInt(year, 10);
        params["primary_release_date.gte"] = `${start}-01-01`;
        params["primary_release_date.lte"] = `${start + 9}-12-31`;
      } else {
        params.primary_release_year = year;
      }
    }

    const data = await tmdbFetch("/discover/movie", params);
    return {
      results: (data.results || []).map(normalizeTmdbMovie),
      totalPages: Math.min(data.total_pages || 1, 20),
      usingFallback: false,
    };
  } catch {
    const results = filterAndSortCatalog(FALLBACK_CATALOG, {
      query,
      genreName,
      year,
      minRating,
      sortBy,
    });
    return { results, totalPages: 1, usingFallback: true };
  }
}

export async function fetchTmdbTopRated(page = 1) {
  if (!hasTmdbConfig()) {
    return {
      results: [...FALLBACK_CATALOG].sort(
        (a, b) => (parseFloat(b.imdbRating) || 0) - (parseFloat(a.imdbRating) || 0)
      ),
      usingFallback: true,
    };
  }
  try {
    const data = await tmdbFetch("/movie/top_rated", { page });
    return {
      results: (data.results || []).map(normalizeTmdbMovie),
      usingFallback: false,
    };
  } catch {
    return {
      results: [...FALLBACK_CATALOG].sort(
        (a, b) => (parseFloat(b.imdbRating) || 0) - (parseFloat(a.imdbRating) || 0)
      ),
      usingFallback: true,
    };
  }
}

export async function fetchTmdbMovieDetails(idOrImdb) {
  if (!hasTmdbConfig()) return null;
  try {
    let tmdbId = null;
    if (String(idOrImdb).startsWith("tmdb-")) {
      tmdbId = String(idOrImdb).replace("tmdb-", "");
    } else if (String(idOrImdb).startsWith("tt")) {
      const found = await tmdbFetch(`/find/${encodeURIComponent(idOrImdb)}`, {
        external_source: "imdb_id",
      });
      tmdbId = found.movie_results?.[0]?.id;
    } else if (/^\d+$/.test(String(idOrImdb))) {
      tmdbId = String(idOrImdb);
    }

    if (!tmdbId) return null;

    const data = await tmdbFetch(`/movie/${tmdbId}`, {
      append_to_response: "credits,videos,external_ids,recommendations",
    });
    const movie = normalizeTmdbMovie(data);
    const { best, allYouTube } = pickBestTrailer(data.videos?.results || []);
    return {
      ...movie,
      trailer: best,
      videos: allYouTube,
    };
  } catch {
    return null;
  }
}
