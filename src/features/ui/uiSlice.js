import { createSlice } from "@reduxjs/toolkit";

export const THEMES = [
  { id: "cinevault", label: "CineVault Red" },
  { id: "midnight", label: "Midnight" },
  { id: "velvet", label: "Velvet" },
  { id: "neon", label: "Neon" },
  { id: "paper", label: "Paper" },
];

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    theme: "cinevault",
    ambient: null,
    sidebarCollapsed: false,
  },
  reducers: {
    setTheme: (s, a) => {
      s.theme = a.payload;
    },
    setAmbient: (s, a) => {
      if (a.payload && a.payload !== "N/A") s.ambient = a.payload;
    },
    toggleSidebar: (s) => {
      s.sidebarCollapsed = !s.sidebarCollapsed;
    },
    setSidebarCollapsed: (s, a) => {
      s.sidebarCollapsed = Boolean(a.payload);
    },
  },
});

export const { setTheme, setAmbient, toggleSidebar, setSidebarCollapsed } =
  uiSlice.actions;
export default uiSlice.reducer;
