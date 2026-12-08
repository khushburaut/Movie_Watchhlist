import { createSlice } from "@reduxjs/toolkit";
import { getMovieId, isSameMovie } from "../../services/movieNormalizer";

const playlistsSlice = createSlice({
  name: "playlists",
  initialState: {
    items: [],
  },
  reducers: {
    createPlaylist: (s, a) => {
      const name = String(a.payload?.name || "").trim();
      if (!name) return;
      const now = new Date().toISOString();
      s.items.unshift({
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        description: String(a.payload?.description || "").trim(),
        movies: [],
        createdAt: now,
        updatedAt: now,
      });
    },
    renamePlaylist: (s, a) => {
      const { id, name, description } = a.payload || {};
      const pl = s.items.find((p) => p.id === id);
      if (!pl) return;
      if (name && String(name).trim()) {
        pl.name = String(name).trim();
      }
      if (description !== undefined) {
        pl.description = String(description).trim();
      }
      pl.updatedAt = new Date().toISOString();
    },
    deletePlaylist: (s, a) => {
      s.items = s.items.filter((p) => p.id !== a.payload);
    },
    addMovieToPlaylist: (s, a) => {
      const { playlistId, movie } = a.payload || {};
      const pl = s.items.find((p) => p.id === playlistId);
      if (!pl || !movie) return;
      if (pl.movies.some((m) => isSameMovie(m, movie))) return;
      pl.movies.unshift({ ...movie, imdbID: getMovieId(movie) });
      pl.updatedAt = new Date().toISOString();
    },
    removeMovieFromPlaylist: (s, a) => {
      const { playlistId, movieId } = a.payload || {};
      const pl = s.items.find((p) => p.id === playlistId);
      if (!pl) return;
      pl.movies = pl.movies.filter((m) => getMovieId(m) !== movieId && m.imdbID !== movieId);
      pl.updatedAt = new Date().toISOString();
    },
  },
});

export const {
  createPlaylist,
  renamePlaylist,
  deletePlaylist,
  addMovieToPlaylist,
  removeMovieFromPlaylist,
} = playlistsSlice.actions;

export default playlistsSlice.reducer;
