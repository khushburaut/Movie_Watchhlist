import { createSlice, createSelector } from "@reduxjs/toolkit";
import { getMovieId, isSameMovie, parseGenres, parseRuntimeMinutes } from "../../services/movieNormalizer";

export function findWatchlistKey(items, movieOrId) {
  if (!movieOrId) return null;
  if (typeof movieOrId === "string") {
    if (items[movieOrId]) return movieOrId;
    const found = Object.entries(items).find(
      ([, entry]) =>
        entry.movie?.imdbID === movieOrId ||
        `tmdb-${entry.movie?.tmdbId}` === movieOrId
    );
    return found ? found[0] : null;
  }

  const directId = getMovieId(movieOrId);
  if (directId && items[directId]) return directId;

  const found = Object.entries(items).find(([, entry]) =>
    isSameMovie(entry.movie, movieOrId)
  );
  return found ? found[0] : null;
}

const watchlistSlice = createSlice({
  name: "watchlist",
  initialState: { items: {} },
  reducers: {
    addToWatchlist: (s, a) => {
      const m = a.payload;
      const existingKey = findWatchlistKey(s.items, m);
      if (existingKey) {
        s.items[existingKey].movie = { ...s.items[existingKey].movie, ...m };
        return;
      }
      const id = getMovieId(m);
      if (!id) return;
      s.items[id] = {
        movie: {
          ...m,
          imdbID: id,
          Genres: parseGenres(m),
          runtimeMinutes: parseRuntimeMinutes(m.runtimeMinutes ?? m.Runtime),
        },
        watched: false,
        watching: false,
        favorite: false,
        rating: 0,
        review: "",
        addedAt: new Date().toISOString(),
        watchedAt: null,
      };
    },
    removeFromWatchlist: (s, a) => {
      const key = findWatchlistKey(s.items, a.payload);
      if (key) delete s.items[key];
    },
    toggleWatched: (s, a) => {
      const key = findWatchlistKey(s.items, a.payload);
      if (!key) return;
      const item = s.items[key];
      item.watched = !item.watched;
      if (item.watched) {
        item.watching = false;
        item.watchedAt = item.watchedAt || new Date().toISOString();
      } else {
        item.watchedAt = null;
      }
    },
    toggleWatching: (s, a) => {
      const key = findWatchlistKey(s.items, a.payload);
      if (!key) return;
      const item = s.items[key];
      item.watching = !item.watching;
      if (item.watching) {
        item.watched = false;
        item.watchedAt = null;
      }
    },
    toggleFavorite: (s, a) => {
      const payload = a.payload;
      const key = findWatchlistKey(s.items, payload);
      if (key) {
        s.items[key].favorite = !s.items[key].favorite;
      } else if (typeof payload === "object" && payload) {
        const id = getMovieId(payload);
        if (!id) return;
        s.items[id] = {
          movie: {
            ...payload,
            imdbID: id,
            Genres: parseGenres(payload),
            runtimeMinutes: parseRuntimeMinutes(payload.runtimeMinutes ?? payload.Runtime),
          },
          watched: false,
          watching: false,
          favorite: true,
          rating: 0,
          review: "",
          addedAt: new Date().toISOString(),
          watchedAt: null,
        };
      }
    },
    setRating: (s, a) => {
      const key = findWatchlistKey(s.items, a.payload.id);
      if (key) {
        s.items[key].rating = a.payload.rating;
      } else if (a.payload.movie) {
        const m = a.payload.movie;
        const id = getMovieId(m);
        if (!id) return;
        s.items[id] = {
          movie: { ...m, imdbID: id },
          watched: false,
          watching: false,
          favorite: false,
          rating: a.payload.rating,
          review: "",
          addedAt: new Date().toISOString(),
          watchedAt: null,
        };
      }
    },
    setReview: (s, a) => {
      const key = findWatchlistKey(s.items, a.payload.id);
      if (key) {
        s.items[key].review = a.payload.review;
      }
    },
    enrichMovieMetadata: (s, a) => {
      const m = a.payload;
      const key = findWatchlistKey(s.items, m);
      if (!key) return;
      const prev = s.items[key].movie || {};
      s.items[key].movie = {
        ...prev,
        ...m,
        imdbID: prev.imdbID || getMovieId(m),
        Poster: prev.Poster && prev.Poster !== "N/A" ? prev.Poster : m.Poster,
        Genres: parseGenres(m).length ? parseGenres(m) : parseGenres(prev),
        runtimeMinutes:
          parseRuntimeMinutes(m.runtimeMinutes ?? m.Runtime) ||
          parseRuntimeMinutes(prev.runtimeMinutes ?? prev.Runtime),
      };
    },
  },
});

export const {
  addToWatchlist,
  removeFromWatchlist,
  toggleWatched,
  toggleWatching,
  toggleFavorite,
  setRating,
  setReview,
  enrichMovieMetadata,
} = watchlistSlice.actions;

const selectItems = (s) => s.watchlist.items;
export const selectAll = createSelector([selectItems], (items) => Object.values(items));
export const selectToWatch = createSelector([selectAll], (all) =>
  all.filter((i) => !i.watched)
);
export const selectWatching = createSelector([selectAll], (all) =>
  all.filter((i) => i.watching && !i.watched)
);
export const selectWatched = createSelector([selectAll], (all) =>
  all.filter((i) => i.watched)
);
export const selectFavorites = createSelector([selectAll], (all) =>
  all.filter((i) => i.favorite)
);

export default watchlistSlice.reducer;
