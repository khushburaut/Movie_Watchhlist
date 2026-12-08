import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { FALLBACK_CATALOG } from "../../data/fallbackCatalog";
import { hasOmdbConfig, searchOmdbMovies, fetchOmdbMovieById } from "../../services/omdb";
import {
  fetchHomeFeeds,
  fetchMovieTrailer,
  fetchTmdbMovieDetails,
  fetchTmdbTopRated,
  discoverTmdbMovies,
  hasTmdbConfig,
} from "../../services/tmdb";

export const searchMovies = createAsyncThunk(
  "movies/search",
  async (query, { rejectWithValue }) => {
    try {
      if (hasOmdbConfig()) {
        return await searchOmdbMovies(query);
      }
      if (hasTmdbConfig()) {
        const res = await discoverTmdbMovies({ query });
        if (!res.results.length) return rejectWithValue("Movie not found!");
        return res.results;
      }
      const q = query.trim().toLowerCase();
      const matches = FALLBACK_CATALOG.filter(
        (m) =>
          m.Title.toLowerCase().includes(q) ||
          m.Genre.toLowerCase().includes(q) ||
          m.Director.toLowerCase().includes(q)
      );
      if (!matches.length) return rejectWithValue("Movie not found!");
      return matches;
    } catch (err) {
      return rejectWithValue(err.message || "Network error");
    }
  }
);

export const fetchMovieDetails = createAsyncThunk(
  "movies/details",
  async (idOrMovie, { rejectWithValue }) => {
    const id = typeof idOrMovie === "string" ? idOrMovie : idOrMovie?.imdbID;
    const movieObj = typeof idOrMovie === "object" ? idOrMovie : null;

    try {
      let omdbData = null;
      let tmdbData = null;

      if (id && String(id).startsWith("tt") && hasOmdbConfig()) {
        try {
          omdbData = await fetchOmdbMovieById(id);
        } catch {
          // Continue to TMDB or catalog fallback
        }
      }

      if (hasTmdbConfig()) {
        tmdbData = await fetchTmdbMovieDetails(movieObj?.tmdbId ? `tmdb-${movieObj.tmdbId}` : id);
      }

      if (omdbData && tmdbData) {
        return {
          ...omdbData,
          tmdbId: tmdbData.tmdbId,
          Backdrop: tmdbData.Backdrop || omdbData.Backdrop,
          Cast: tmdbData.Cast?.length ? tmdbData.Cast : omdbData.Cast,
          trailer: tmdbData.trailer,
          videos: tmdbData.videos,
          recommendations: tmdbData.recommendations,
          Poster: omdbData.Poster !== "N/A" ? omdbData.Poster : tmdbData.Poster,
          Plot: omdbData.Plot || tmdbData.Plot,
        };
      }

      if (tmdbData) return tmdbData;
      if (omdbData) return omdbData;

      const fallback = FALLBACK_CATALOG.find(
        (m) => m.imdbID === id || `tmdb-${m.tmdbId}` === id
      );
      if (fallback) return fallback;
      if (movieObj) return movieObj;

      return rejectWithValue("Movie details unavailable");
    } catch (err) {
      return rejectWithValue(err.message || "Network error");
    }
  }
);

export const loadHomeFeeds = createAsyncThunk("movies/homeFeeds", async () => {
  return fetchHomeFeeds();
});

export const loadTopRated = createAsyncThunk("movies/topRated", async (page = 1) => {
  return fetchTmdbTopRated(page);
});

export const openTrailerModal = createAsyncThunk(
  "movies/openTrailer",
  async (movie) => {
    const res = await fetchMovieTrailer(movie);
    return { movie, ...res };
  }
);

const moviesSlice = createSlice({
  name: "movies",
  initialState: {
    results: [],
    status: "idle",
    error: null,
    selected: null,
    detailsStatus: "idle",
    detailsError: null,
    homeFeeds: {
      trending: [],
      popular: [],
      recent: [],
      topRated: [],
      recommended: [],
      usingFallback: false,
      error: null,
      status: "idle",
    },
    topRated: {
      items: [],
      status: "idle",
      usingFallback: false,
    },
    trailerModal: {
      open: false,
      movie: null,
      status: "idle",
      best: null,
      videos: [],
      unavailableReason: null,
    },
  },
  reducers: {
    clearSelected: (s) => {
      s.selected = null;
      s.detailsStatus = "idle";
      s.detailsError = null;
    },
    clearSearchResults: (s) => {
      s.results = [];
      s.status = "idle";
      s.error = null;
    },
    closeTrailerModal: (s) => {
      s.trailerModal = {
        open: false,
        movie: null,
        status: "idle",
        best: null,
        videos: [],
        unavailableReason: null,
      };
    },
    selectTrailerVideo: (s, a) => {
      s.trailerModal.best = a.payload;
    },
  },
  extraReducers: (b) => {
    b.addCase(searchMovies.pending, (s) => {
      s.status = "loading";
      s.error = null;
    })
      .addCase(searchMovies.fulfilled, (s, a) => {
        s.status = "succeeded";
        s.results = a.payload;
      })
      .addCase(searchMovies.rejected, (s, a) => {
        s.status = "failed";
        s.results = [];
        s.error = a.payload;
      })
      .addCase(fetchMovieDetails.pending, (s) => {
        s.detailsStatus = "loading";
        s.detailsError = null;
      })
      .addCase(fetchMovieDetails.fulfilled, (s, a) => {
        s.detailsStatus = "succeeded";
        s.selected = a.payload;
      })
      .addCase(fetchMovieDetails.rejected, (s, a) => {
        s.detailsStatus = "failed";
        s.detailsError = a.payload;
      })
      .addCase(loadHomeFeeds.pending, (s) => {
        s.homeFeeds.status = "loading";
      })
      .addCase(loadHomeFeeds.fulfilled, (s, a) => {
        s.homeFeeds = {
          ...a.payload,
          status: "succeeded",
        };
      })
      .addCase(loadHomeFeeds.rejected, (s, a) => {
        s.homeFeeds.status = "failed";
        s.homeFeeds.error = a.error?.message || "Failed to load feeds";
      })
      .addCase(loadTopRated.pending, (s) => {
        s.topRated.status = "loading";
      })
      .addCase(loadTopRated.fulfilled, (s, a) => {
        s.topRated = {
          items: a.payload.results,
          usingFallback: a.payload.usingFallback,
          status: "succeeded",
        };
      })
      .addCase(loadTopRated.rejected, (s) => {
        s.topRated.status = "failed";
      })
      .addCase(openTrailerModal.pending, (s, a) => {
        s.trailerModal = {
          open: true,
          movie: a.meta.arg,
          status: "loading",
          best: null,
          videos: [],
          unavailableReason: null,
        };
      })
      .addCase(openTrailerModal.fulfilled, (s, a) => {
        s.trailerModal = {
          open: true,
          movie: a.payload.movie,
          status: "succeeded",
          best: a.payload.best,
          videos: a.payload.videos || [],
          unavailableReason: a.payload.unavailableReason,
        };
      })
      .addCase(openTrailerModal.rejected, (s, a) => {
        s.trailerModal.status = "failed";
        s.trailerModal.unavailableReason =
          a.error?.message || "Could not load trailer right now.";
      });
  },
});

export const {
  clearSelected,
  clearSearchResults,
  closeTrailerModal,
  selectTrailerVideo,
} = moviesSlice.actions;
export default moviesSlice.reducer;
