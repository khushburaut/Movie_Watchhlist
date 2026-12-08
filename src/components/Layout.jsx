import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Menu, Search, Bookmark } from "lucide-react";
import Sidebar from "./Sidebar";
import ThemePicker from "./ThemePicker";
import MovieModal from "./MovieModal";
import TrailerModal from "./TrailerModal";

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const navigate = useNavigate();

  const collapsed = useSelector((s) => s.ui.sidebarCollapsed);
  const ambient = useSelector((s) => s.ui.ambient);
  const user = useSelector((s) => s.auth.user);
  const watchlistCount = useSelector((s) => Object.keys(s.watchlist.items).length);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickQuery.trim();
    if (!q) {
      navigate("/discover");
      return;
    }
    navigate(`/discover?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="relative min-h-screen bg-ink text-paper">
      {ambient && (
        <div className="ambient" aria-hidden="true">
          <img key={ambient} src={ambient} alt="" />
        </div>
      )}

      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div
        className={`relative z-10 flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line/80 bg-ink/85 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-panel text-paper hover:border-crimson lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <form onSubmit={handleQuickSearch} className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Quick search movies, directors..."
              aria-label="Quick search movies"
              className="h-10 w-full rounded-full border border-line bg-panel/90 pl-10 pr-4 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
            />
          </form>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block">
              <ThemePicker />
            </div>

            <Link
              to="/dashboard"
              className="flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-xs font-semibold text-paper transition-colors hover:border-crimson"
            >
              <Bookmark className="h-3.5 w-3.5 text-crimson" />
              <span className="hidden md:inline">Watchlist</span>
              <span className="rounded-full bg-crimson/20 px-1.5 py-0.5 text-[11px] text-crimson">
                {watchlistCount}
              </span>
            </Link>

            {user ? (
              <Link
                to="/profile"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-crimson text-xs font-bold text-white shadow hover:brightness-110"
                title={user.name}
              >
                {user.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </Link>
            ) : (
              <Link
                to="/signin"
                className="hidden rounded-full bg-crimson px-4 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 sm:inline-flex"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      <MovieModal />
      <TrailerModal />
    </div>
  );
}
