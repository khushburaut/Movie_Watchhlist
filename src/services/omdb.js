import { normalizeOmdbMovie } from "./movieNormalizer";

const KEY = import.meta.env.VITE_OMDB_KEY || "";
const BASE = KEY ? `https://www.omdbapi.com/?apikey=${KEY}` : "";

export function hasOmdbConfig() {
  return Boolean(KEY);
}

export async function searchOmdbMovies(query) {
  if (!BASE) {
    throw new Error("OMDb API key is not configured (VITE_OMDB_KEY).");
  }
  const res = await fetch(`${BASE}&s=${encodeURIComponent(query)}&type=movie`);
  const data = await res.json();
  if (data.Response === "False") {
    throw new Error(data.Error || "No movies found");
  }
  return (data.Search || []).map(normalizeOmdbMovie);
}

export async function fetchOmdbMovieById(imdbID) {
  if (!BASE) {
    throw new Error("OMDb API key is not configured (VITE_OMDB_KEY).");
  }
  const res = await fetch(`${BASE}&i=${encodeURIComponent(imdbID)}&plot=full`);
  const data = await res.json();
  if (data.Response === "False") {
    throw new Error(data.Error || "Movie details unavailable");
  }
  return normalizeOmdbMovie(data);
}
