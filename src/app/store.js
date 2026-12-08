import { configureStore } from "@reduxjs/toolkit";
import moviesReducer from "../features/movies/moviesSlice";
import watchlistReducer from "../features/watchlist/watchlistSlice";
import playlistsReducer from "../features/playlists/playlistsSlice";
import recentReducer from "../features/recent/recentSlice";
import authReducer from "../features/auth/authSlice";
import uiReducer, { THEMES } from "../features/ui/uiSlice";

const LIST_KEY = "movie-watchlist-v1";
const PLAYLISTS_KEY = "cinevault-playlists-v1";
const RECENT_KEY = "cinevault-recent-v1";
const THEME_KEY = "movie-watchlist-theme";
const SIDEBAR_KEY = "cinevault-sidebar-collapsed";

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: ignore */
  }
}

function loadJson(key, fallback) {
  try {
    const raw = read(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadTheme() {
  const t = read(THEME_KEY);
  return THEMES.some((x) => x.id === t) ? t : "cinevault";
}

function loadSidebarCollapsed() {
  return read(SIDEBAR_KEY) === "true";
}

const theme = loadTheme();
const sidebarCollapsed = loadSidebarCollapsed();
document.documentElement.dataset.theme = theme;

export const store = configureStore({
  reducer: {
    movies: moviesReducer,
    watchlist: watchlistReducer,
    playlists: playlistsReducer,
    recent: recentReducer,
    auth: authReducer,
    ui: uiReducer,
  },
  preloadedState: {
    watchlist: loadJson(LIST_KEY, { items: {} }),
    playlists: loadJson(PLAYLISTS_KEY, { items: [] }),
    recent: loadJson(RECENT_KEY, { items: [] }),
    ui: { theme, ambient: null, sidebarCollapsed },
  },
});

let prevList = store.getState().watchlist;
let prevPlaylists = store.getState().playlists;
let prevRecent = store.getState().recent;
let prevTheme = theme;
let prevSidebar = sidebarCollapsed;

store.subscribe(() => {
  const { watchlist, playlists, recent, ui } = store.getState();

  if (watchlist !== prevList) {
    prevList = watchlist;
    write(LIST_KEY, JSON.stringify(watchlist));
  }
  if (playlists !== prevPlaylists) {
    prevPlaylists = playlists;
    write(PLAYLISTS_KEY, JSON.stringify(playlists));
  }
  if (recent !== prevRecent) {
    prevRecent = recent;
    write(RECENT_KEY, JSON.stringify(recent));
  }
  if (ui.theme !== prevTheme) {
    prevTheme = ui.theme;
    write(THEME_KEY, ui.theme);
    document.documentElement.dataset.theme = ui.theme;
  }
  if (ui.sidebarCollapsed !== prevSidebar) {
    prevSidebar = ui.sidebarCollapsed;
    write(SIDEBAR_KEY, String(ui.sidebarCollapsed));
  }
});
