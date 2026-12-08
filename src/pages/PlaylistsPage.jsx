import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ListVideo,
  Plus,
  Pencil,
  Trash2,
  FolderOpen,
  Check,
  X,
  Film,
} from "lucide-react";
import {
  createPlaylist,
  renamePlaylist,
  deletePlaylist,
} from "../features/playlists/playlistsSlice";
import { Poster } from "../components/Poster";
import { getMovieId } from "../services/movieNormalizer";

export default function PlaylistsPage() {
  const dispatch = useDispatch();
  const playlists = useSelector((s) => s.playlists.items);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch(createPlaylist({ name, description }));
    setName("");
    setDescription("");
  };

  const startEdit = (pl) => {
    setEditingId(pl.id);
    setEditName(pl.name);
    setEditDesc(pl.description || "");
  };

  const saveEdit = (id) => {
    if (!editName.trim()) return;
    dispatch(renamePlaylist({ id, name: editName, description: editDesc }));
    setEditingId(null);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8">
      <div>
        <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-crimson">
          <ListVideo className="h-4 w-4" /> Custom Collections
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
          Your Playlists
        </h1>
        <p className="mt-1 text-sm text-mute">
          Curate themed movie marathons, weekend picks, or director retrospectives.
        </p>
      </div>

      {/* Create Playlist Form */}
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-line bg-sidebar p-5 sm:grid-cols-[1fr_1.4fr_auto]"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Playlist name (e.g. Sci-Fi Mindbenders)"
          aria-label="New playlist name"
          className="rounded-xl border border-line bg-panel px-4 py-2.5 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description..."
          aria-label="New playlist description"
          className="rounded-xl border border-line bg-panel px-4 py-2.5 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-crimson px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-40"
        >
          <Plus className="h-4 w-4" /> Create Playlist
        </button>
      </form>

      {playlists.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line py-16 text-center">
          <ListVideo className="mb-3 h-10 w-10 text-mute" />
          <h2 className="font-display text-lg font-bold text-paper">No playlists yet</h2>
          <p className="mt-1 max-w-md text-sm text-mute">
            Create a playlist above, then add movies from any movie card or details page.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {playlists.map((pl) => {
            const isEditing = editingId === pl.id;
            const previewMovies = pl.movies.slice(0, 4);

            return (
              <article
                key={pl.id}
                className="flex flex-col rounded-2xl border border-line bg-panel/80 p-4 transition hover:border-crimson/50"
              >
                <Link
                  to={`/playlists/${pl.id}`}
                  className="mb-4 grid aspect-[16/9] grid-cols-4 gap-1.5 overflow-hidden rounded-xl border border-line bg-ink p-1.5"
                >
                  {previewMovies.length === 0 ? (
                    <div className="col-span-4 flex flex-col items-center justify-center text-mute">
                      <Film className="mb-1 h-7 w-7 opacity-50" />
                      <span className="text-xs">Empty playlist</span>
                    </div>
                  ) : (
                    Array.from({ length: 4 }, (_, idx) => {
                      const m = previewMovies[idx];
                      return m ? (
                        <div key={getMovieId(m)} className="overflow-hidden rounded-lg">
                          <Poster
                            src={m.Poster}
                            title={m.Title}
                            year={m.Year}
                            className="h-full w-full"
                          />
                        </div>
                      ) : (
                        <div
                          key={idx}
                          className="rounded-lg bg-elevated/60"
                          aria-hidden="true"
                        />
                      );
                    })
                  )}
                </Link>

                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-lg border border-line bg-sidebar px-3 py-1.5 text-sm text-paper focus:border-crimson focus:outline-none"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="Description..."
                      className="w-full rounded-lg border border-line bg-sidebar px-3 py-1.5 text-xs text-paper focus:border-crimson focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(pl.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-crimson px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check className="h-3.5 w-3.5" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs text-mute"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/playlists/${pl.id}`} className="min-w-0">
                        <h2 className="truncate font-display text-lg font-bold text-paper hover:text-crimson">
                          {pl.name}
                        </h2>
                      </Link>
                      <span className="shrink-0 rounded-full bg-crimson/15 px-2.5 py-0.5 text-xs font-semibold text-crimson">
                        {pl.movies.length} {pl.movies.length === 1 ? "movie" : "movies"}
                      </span>
                    </div>

                    {pl.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-mute">
                        {pl.description}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      <Link
                        to={`/playlists/${pl.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-crimson px-3 py-2 text-xs font-semibold text-white hover:brightness-110"
                      >
                        <FolderOpen className="h-3.5 w-3.5" /> Open Playlist
                      </Link>

                      <button
                        type="button"
                        onClick={() => startEdit(pl)}
                        aria-label={`Rename ${pl.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-elevated text-mute hover:border-crimson hover:text-paper"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      {confirmDeleteId === pl.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            dispatch(deletePlaylist(pl.id));
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-xl bg-danger px-2.5 py-1.5 text-xs font-bold text-black"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(pl.id)}
                          aria-label={`Delete ${pl.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-elevated text-mute hover:border-danger hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
