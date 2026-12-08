import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LogOut,
  Mail,
  Calendar,
  Bookmark,
  CheckCircle2,
  Heart,
  ListVideo,
  ShieldCheck,
} from "lucide-react";
import { logOutUser } from "../features/auth/authSlice";
import {
  selectAll,
  selectWatched,
  selectFavorites,
} from "../features/watchlist/watchlistSlice";

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const all = useSelector(selectAll);
  const watched = useSelector(selectWatched);
  const favorites = useSelector(selectFavorites);
  const playlists = useSelector((s) => s.playlists.items);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-line bg-sidebar p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-paper">You are not signed in</h1>
        <p className="mt-2 text-sm text-mute">
          Sign in or create a local demo account to view your profile.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/signin"
            className="rounded-xl bg-crimson px-5 py-2.5 text-sm font-semibold text-white"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className="rounded-xl border border-line bg-panel px-5 py-2.5 text-sm font-semibold text-paper"
          >
            Sign Up
          </Link>
        </div>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    dispatch(logOutUser());
    navigate("/signin");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-3xl border border-line bg-sidebar p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-crimson font-display text-2xl font-extrabold text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)]">
              {initials}
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-paper sm:text-3xl">
                {user.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-mute">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-crimson" /> {user.email}
                </span>
                {user.createdAt && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-crimson" /> Joined{" "}
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-4 py-2.5 text-sm font-semibold text-paper transition hover:border-crimson hover:text-crimson"
          >
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-line bg-panel/70 p-3.5 text-xs text-mute">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
          <span>
            Active session is running in <strong className="text-paper">Local Demo Auth</strong>{" "}
            mode (<code className="font-mono">localStorage</code>). Your library, ratings, and
            playlists are saved locally on this browser.
          </span>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-4">
        <Link
          to="/dashboard"
          className="rounded-2xl border border-line bg-panel p-4 transition hover:border-crimson"
        >
          <Bookmark className="h-5 w-5 text-crimson" />
          <p className="mt-3 font-display text-2xl font-extrabold text-paper">{all.length}</p>
          <p className="text-xs text-mute">Watchlist</p>
        </Link>

        <Link
          to="/dashboard"
          className="rounded-2xl border border-line bg-panel p-4 transition hover:border-crimson"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <p className="mt-3 font-display text-2xl font-extrabold text-paper">{watched.length}</p>
          <p className="text-xs text-mute">Watched</p>
        </Link>

        <Link
          to="/dashboard"
          className="rounded-2xl border border-line bg-panel p-4 transition hover:border-crimson"
        >
          <Heart className="h-5 w-5 text-rose-400" />
          <p className="mt-3 font-display text-2xl font-extrabold text-paper">{favorites.length}</p>
          <p className="text-xs text-mute">Favorites</p>
        </Link>

        <Link
          to="/playlists"
          className="rounded-2xl border border-line bg-panel p-4 transition hover:border-crimson"
        >
          <ListVideo className="h-5 w-5 text-amber-400" />
          <p className="mt-3 font-display text-2xl font-extrabold text-paper">
            {playlists.length}
          </p>
          <p className="text-xs text-mute">Playlists</p>
        </Link>
      </section>
    </div>
  );
}
