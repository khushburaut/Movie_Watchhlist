import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Home,
  Compass,
  LayoutDashboard,
  Clock,
  Award,
  Download,
  ListVideo,
  LogIn,
  UserPlus,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  X,
} from "lucide-react";
import { toggleSidebar } from "../features/ui/uiSlice";
import { logOutUser } from "../features/auth/authSlice";

const MAIN_MENU = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

const LIBRARY_MENU = [
  { to: "/recent", label: "Recent", icon: Clock },
  { to: "/top-rated", label: "Top Rated", icon: Award },
  { to: "/trailers", label: "Download Trailer", icon: Download },
  { to: "/playlists", label: "Playlists", icon: ListVideo },
];

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const collapsed = useSelector((s) => s.ui.sidebarCollapsed);
  const user = useSelector((s) => s.auth.user);
  const watchlistCount = useSelector((s) => Object.keys(s.watchlist.items).length);
  const playlistsCount = useSelector((s) => s.playlists.items.length);

  const handleLogout = () => {
    dispatch(logOutUser());
    onCloseMobile?.();
    navigate("/signin");
  };

  const linkClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? "bg-crimson text-white shadow-[0_6px_20px_rgba(229,9,20,0.35)]"
        : "text-mute hover:bg-elevated hover:text-paper"
    } ${collapsed ? "lg:justify-center lg:px-2" : ""}`;

  const renderSection = (title, items) => (
    <div className="mb-6">
      {(!collapsed || mobileOpen) && (
        <p
          className={`mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-mute/70 ${
            collapsed ? "lg:hidden" : ""
          }`}
        >
          {title}
        </p>
      )}
      <nav aria-label={title} className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          let badge = null;
          if (item.to === "/dashboard" && watchlistCount > 0) badge = watchlistCount;
          if (item.to === "/playlists" && playlistsCount > 0) badge = playlistsCount;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={linkClass}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>{item.label}</span>
              {badge !== null && (
                <span
                  className={`ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold ${
                    collapsed ? "lg:hidden" : ""
                  }`}
                >
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "CV";

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-line bg-sidebar transition-all duration-200 ${
          mobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        <div
          className={`flex h-16 items-center justify-between border-b border-line px-4 ${
            collapsed ? "lg:justify-center lg:px-2" : ""
          }`}
        >
          <NavLink
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-crimson text-white shadow-[0_4px_14px_rgba(229,9,20,0.45)]">
              <Clapperboard className="h-5 w-5" />
            </div>
            <div className={collapsed ? "lg:hidden" : ""}>
              <span className="font-display text-lg font-extrabold tracking-tight text-paper">
                Cine<span className="text-crimson">Vault</span>
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={() => dispatch(toggleSidebar())}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel text-mute transition-colors hover:text-paper lg:flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel text-mute hover:text-paper lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          {renderSection("Main Menu", MAIN_MENU)}
          {renderSection("My Library", LIBRARY_MENU)}

          <div>
            {(!collapsed || mobileOpen) && (
              <p
                className={`mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-mute/70 ${
                  collapsed ? "lg:hidden" : ""
                }`}
              >
                Account
              </p>
            )}

            {user ? (
              <div className="space-y-1.5">
                <NavLink
                  to="/profile"
                  onClick={onCloseMobile}
                  title={collapsed ? `${user.name} (Profile)` : undefined}
                  className={linkClass}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold text-white">
                    {initials}
                  </span>
                  <div className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
                    <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
                    <p className="truncate text-[11px] opacity-75">{user.email}</p>
                  </div>
                </NavLink>

                <button
                  type="button"
                  onClick={handleLogout}
                  title={collapsed ? "Log Out" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-mute transition-colors hover:bg-crimson/15 hover:text-crimson ${
                    collapsed ? "lg:justify-center lg:px-2" : ""
                  }`}
                >
                  <LogOut className="h-[18px] w-[18px] shrink-0" />
                  <span className={collapsed ? "lg:hidden" : ""}>Log Out</span>
                </button>
              </div>
            ) : (
              <nav aria-label="Account" className="space-y-1">
                <NavLink
                  to="/signin"
                  onClick={onCloseMobile}
                  title={collapsed ? "Sign In" : undefined}
                  className={linkClass}
                >
                  <LogIn className="h-[18px] w-[18px] shrink-0" />
                  <span className={collapsed ? "lg:hidden" : ""}>Sign In</span>
                </NavLink>
                <NavLink
                  to="/signup"
                  onClick={onCloseMobile}
                  title={collapsed ? "Sign Up" : undefined}
                  className={linkClass}
                >
                  <UserPlus className="h-[18px] w-[18px] shrink-0" />
                  <span className={collapsed ? "lg:hidden" : ""}>Sign Up</span>
                </NavLink>
              </nav>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
