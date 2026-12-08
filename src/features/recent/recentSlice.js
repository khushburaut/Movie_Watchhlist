import { createSlice } from "@reduxjs/toolkit";
import { getMovieId, isSameMovie } from "../../services/movieNormalizer";

const MAX_RECENT = 30;

const recentSlice = createSlice({
  name: "recent",
  initialState: {
    items: [],
  },
  reducers: {
    recordRecentView: (s, a) => {
      const movie = a.payload;
      if (!movie || !movie.Title) return;
      const filtered = s.items.filter((entry) => !isSameMovie(entry.movie, movie));
      s.items = [
        {
          movie: { ...movie, imdbID: getMovieId(movie) },
          viewedAt: new Date().toISOString(),
        },
        ...filtered,
      ].slice(0, MAX_RECENT);
    },
    removeRecentView: (s, a) => {
      const id = a.payload;
      s.items = s.items.filter((entry) => getMovieId(entry.movie) !== id);
    },
    clearRecentViews: (s) => {
      s.items = [];
    },
  },
});

export const { recordRecentView, removeRecentView, clearRecentViews } =
  recentSlice.actions;

export default recentSlice.reducer;
