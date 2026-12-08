import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Search, X } from "lucide-react";
import { searchMovies, clearSearchResults } from "../features/movies/moviesSlice";

export default function SearchBar({ value, onChange }) {
  const dispatch = useDispatch();
  const [internal, setInternal] = useState("");
  const query = value !== undefined ? value : internal;
  const setQuery = onChange || setInternal;

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      if (q.length === 0) dispatch(clearSearchResults());
      return;
    }
    const timer = setTimeout(() => dispatch(searchMovies(q)), 450);
    return () => clearTimeout(timer);
  }, [query, dispatch]);

  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-mute" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search movies by title (e.g. Inception, Dune, Interstellar)..."
        aria-label="Search movies by title"
        className="w-full rounded-xl border border-line bg-panel py-3 pl-12 pr-10 text-base text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-mute hover:text-paper"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
