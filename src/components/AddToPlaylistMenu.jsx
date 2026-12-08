import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Plus, Check, ListVideo } from "lucide-react";
import {
  createPlaylist,
  addMovieToPlaylist,
  removeMovieFromPlaylist,
} from "../features/playlists/playlistsSlice";
import { getMovieId, isSameMovie } from "../services/movieNormalizer";

export default function AddToPlaylistMenu({ movie, open, onClose }) {
  const dispatch = useDispatch();
  const playlists = useSelector((s) => s.playlists.items);
  const [newName, setNewName] = useState("");

  if (!open || !movie) return null;

  const movieId = getMovieId(movie);

  const handleCreate = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    dispatch(createPlaylist({ name: trimmed }));
    setNewName("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Add ${movie.Title} to playlist`}
        onClick={(e) => e.stopPropagation()}
        className="pop w-full max-w-md rounded-2xl border border-line bg-sidebar p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <ListVideo className="h-5 w-5 shrink-0 text-crimson" />
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-paper">
                Save to Playlist
              </h3>
              <p className="truncate text-xs text-mute">{movie.Title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close playlist dialog"
            className="rounded-lg p-1.5 text-mute hover:bg-panel hover:text-paper"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="mb-4 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Create new playlist..."
            className="flex-1 rounded-xl border border-line bg-panel px-3 py-2 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="inline-flex items-center gap-1 rounded-xl bg-crimson px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" /> Create
          </button>
        </form>

        {playlists.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-mute">
            No playlists yet. Create your first playlist above.
          </p>
        ) : (
          <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {playlists.map((pl) => {
              const contains = pl.movies.some((m) => isSameMovie(m, movie));
              return (
                <li key={pl.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (contains) {
                        dispatch(
                          removeMovieFromPlaylist({ playlistId: pl.id, movieId })
                        );
                      } else {
                        dispatch(addMovieToPlaylist({ playlistId: pl.id, movie }));
                      }
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                      contains
                        ? "border-crimson bg-crimson/10 text-paper"
                        : "border-line bg-panel text-paper hover:border-crimson/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{pl.name}</p>
                      <p className="text-xs text-mute">
                        {pl.movies.length} {pl.movies.length === 1 ? "movie" : "movies"}
                      </p>
                    </div>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        contains ? "bg-crimson text-white" : "border border-line text-mute"
                      }`}
                    >
                      {contains ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
