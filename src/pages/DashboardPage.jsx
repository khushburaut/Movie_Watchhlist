import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Bookmark,
  CheckCircle2,
  Eye,
  Heart,
  Clock,
  Star,
  BarChart3,
  Compass,
} from "lucide-react";
import {
  selectAll,
  selectWatched,
  selectWatching,
  selectFavorites,
} from "../features/watchlist/watchlistSlice";
import { parseGenres, parseRuntimeMinutes } from "../services/movieNormalizer";
import WatchlistTabs from "../components/WatchlistTabs";

function formatWatchTime(totalMinutes) {
  if (!totalMinutes) return "0m";
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
}

export default function DashboardPage() {
  const all = useSelector(selectAll);
  const watched = useSelector(selectWatched);
  const watching = useSelector(selectWatching);
  const favorites = useSelector(selectFavorites);

  const stats = useMemo(() => {
    const runtimePool = watched.length > 0 ? watched : all;
    let totalMinutes = 0;
    let withRuntimeCount = 0;
    runtimePool.forEach((entry) => {
      const mins = parseRuntimeMinutes(
        entry.movie?.runtimeMinutes ?? entry.movie?.Runtime
      );
      if (mins) {
        totalMinutes += mins;
        withRuntimeCount += 1;
      }
    });

    // Genre breakdown (prefer watched movies, fallback to entire library)
    const genreSource = watched.length > 0 ? watched : all;
    const genreCounts = {};
    genreSource.forEach((entry) => {
      parseGenres(entry.movie).forEach((g) => {
        genreCounts[g] = (genreCounts[g] || 0) + 1;
      });
    });
    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const maxGenreCount = topGenres[0]?.[1] || 1;

    // Personal rating distribution (1..5 stars)
    const ratingBuckets = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: all.filter((e) => e.rating === stars).length,
    }));
    const rated = all.filter((e) => e.rating > 0);
    const avgRating = rated.length
      ? (rated.reduce((sum, e) => sum + e.rating, 0) / rated.length).toFixed(1)
      : "—";
    const maxRatingCount = Math.max(...ratingBuckets.map((b) => b.count), 1);

    // Monthly watching activity over last 6 months
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString(undefined, { month: "short" });
      months.push({ key, label, count: 0 });
    }
    watched.forEach((entry) => {
      const stamp = entry.watchedAt || entry.addedAt;
      if (!stamp) return;
      const monthKey = String(stamp).slice(0, 7);
      const target = months.find((m) => m.key === monthKey);
      if (target) target.count += 1;
    });
    const maxMonthCount = Math.max(...months.map((m) => m.count), 1);

    return {
      totalMinutes,
      withRuntimeCount,
      runtimeMode: watched.length > 0 ? "watched" : "saved",
      topGenres,
      maxGenreCount,
      ratingBuckets,
      ratedCount: rated.length,
      avgRating,
      maxRatingCount,
      months,
      maxMonthCount,
    };
  }, [all, watched]);

  const cards = [
    {
      label: "Total in Watchlist",
      value: all.length,
      sub: `${all.length - watched.length} remaining`,
      icon: Bookmark,
      accent: "text-crimson bg-crimson/15",
    },
    {
      label: "Movies Watched",
      value: watched.length,
      sub: all.length ? `${Math.round((watched.length / all.length) * 100)}% completion` : "Start tracking",
      icon: CheckCircle2,
      accent: "text-emerald-400 bg-emerald-500/15",
    },
    {
      label: "Currently Watching",
      value: watching.length,
      sub: watching.length ? "In progress" : "None active",
      icon: Eye,
      accent: "text-amber-400 bg-amber-500/15",
    },
    {
      label: "Favourite Movies",
      value: favorites.length,
      sub: "Hearted classics",
      icon: Heart,
      accent: "text-rose-400 bg-rose-500/15",
    },
    {
      label: "Total Watch Time",
      value: formatWatchTime(stats.totalMinutes),
      sub: stats.withRuntimeCount
        ? `Across ${stats.withRuntimeCount} ${stats.runtimeMode} film${stats.withRuntimeCount === 1 ? "" : "s"}`
        : "Open details to load runtimes",
      icon: Clock,
      accent: "text-sky-400 bg-sky-500/15",
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-crimson">
            <BarChart3 className="h-4 w-4" /> Personal Analytics
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
            Cinema Dashboard
          </h1>
          <p className="mt-1 text-sm text-mute">
            Your watch habits, favorite genres, personal ratings, and watchlist library in one place.
          </p>
        </div>

        <Link
          to="/discover"
          className="inline-flex items-center gap-2 rounded-xl bg-crimson px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <Compass className="h-4 w-4" /> Add More Movies
        </Link>
      </div>

      {/* Stat Cards */}
      <section aria-label="Library statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-line bg-panel/80 p-5 transition hover:border-crimson/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-mute">
                  {c.label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-paper">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-mute">{c.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Charts */}
      <section aria-label="Viewing analytics" className="grid gap-6 lg:grid-cols-3">
        {/* Most Watched Genres */}
        <div className="rounded-2xl border border-line bg-panel/80 p-6">
          <h2 className="font-display text-lg font-bold text-paper">Most Watched Genres</h2>
          <p className="mt-0.5 text-xs text-mute">
            {watched.length > 0
              ? "Based on movies marked as watched"
              : "Based on movies in your library"}
          </p>

          {stats.topGenres.length === 0 ? (
            <p className="mt-8 text-center text-sm text-mute">
              Add movies with genre metadata to see your genre breakdown.
            </p>
          ) : (
            <div className="mt-5 space-y-3.5">
              {stats.topGenres.map(([genre, count]) => (
                <div key={genre}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-paper">{genre}</span>
                    <span className="text-mute">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-ink">
                    <div
                      className="h-full rounded-full bg-crimson transition-all duration-500"
                      style={{ width: `${(count / stats.maxGenreCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Personal Movie Ratings */}
        <div className="rounded-2xl border border-line bg-panel/80 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-paper">
                Personal Movie Ratings
              </h2>
              <p className="mt-0.5 text-xs text-mute">
                {stats.ratedCount} movie{stats.ratedCount === 1 ? "" : "s"} rated by you
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-amber-400/15 px-3 py-1.5 text-amber-400">
              <Star className="h-4 w-4 fill-amber-400" />
              <span className="font-display text-base font-extrabold">{stats.avgRating}</span>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {stats.ratingBuckets.map(({ stars, count }) => (
              <div key={stars} className="flex items-center gap-3 text-xs">
                <span className="w-10 font-semibold text-amber-400">{stars} ★</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{
                      width: `${stats.ratedCount ? (count / stats.maxRatingCount) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="w-6 text-right text-mute">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Watching Activity */}
        <div className="rounded-2xl border border-line bg-panel/80 p-6">
          <h2 className="font-display text-lg font-bold text-paper">
            Monthly Watching Activity
          </h2>
          <p className="mt-0.5 text-xs text-mute">Films completed over the last 6 months</p>

          <div className="mt-6 flex h-44 items-end justify-between gap-2 pt-4">
            {stats.months.map((m) => {
              const pct = Math.max((m.count / stats.maxMonthCount) * 100, m.count > 0 ? 14 : 6);
              return (
                <div key={m.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-semibold text-paper">{m.count}</span>
                  <div className="flex h-28 w-full items-end justify-center rounded-lg bg-ink/70 p-1">
                    <div
                      className={`w-full rounded-md transition-all duration-500 ${
                        m.count > 0 ? "bg-crimson" : "bg-line/50"
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-mute">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Watchlist Tabs */}
      <WatchlistTabs />
    </div>
  );
}
