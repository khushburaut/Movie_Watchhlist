import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Pencil, Trash2, Check, X, Compass, ListVideo } from "lucide-react";
import {
  renamePlaylist,
  deletePlaylist,
  removeMovieFromPlaylist,
} from "../features/playlists/playlistsSlice";
import { getMovieId } from "../services/movieNormalizer";
import MovieCard from "../components/MovieCard";

export default function PlaylistDetailPage() {
  const { playlistId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const playlist = useSelector((s) =>
    s.playlists.items.find((p) => p.id === playlistId)
  );

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(playlist?.name || "");
  const [description, setDescription] = useState(playlist?.description || "");

  if (!playlist) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-panel p-10 text-center">
        <ListVideo className="mx-auto mb-3 h-10 w-10 text-mute" />
        <h1 className="font-display text-2xl font-bold text-paper">Playlist Not Found</h1>
        <p className="mt-2 text-sm text-mute">
          This playlist may have been deleted or doesn't exist.
        </p>
        <Link
          to="/playlists"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-crimson px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Playlists
        </Link>
      </div>
    );
  }

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch(renamePlaylist({ id: playlist.id, name, description }));
    setEditing(false);
  };

  const handleDelete = () => {
    dispatch(deletePlaylist(playlist.id));
    navigate("/playlists");
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/playlists"
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-3.5 py-2 text-xs font-semibold text-mute hover:border-crimson hover:text-paper"
        >
          <ArrowLeft className="h-4 w-4" /> All Playlists
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setName(playlist.name);
              setDescription(playlist.description || "");
              setEditing((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel px-3.5 py-2 text-xs font-semibold text-paper hover:border-crimson"
          >
            <Pencil className="h-3.5 w-3.5" /> Rename
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel px-3.5 py-2 text-xs font-semibold text-mute hover:border-danger hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete Playlist
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-sidebar p-6">
        {editing ? (
          <form onSubmit={handleSave} className="space-y-3 max-w-xl">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-line bg-panel px-4 py-2 text-base font-bold text-paper focus:border-crimson focus:outline-none"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Playlist description..."
              className="w-full rounded-xl border border-line bg-panel px-4 py-2 text-sm text-paper focus:border-crimson focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-crimson px-4 py-2 text-xs font-semibold text-white"
              >
                <Check className="h-4 w-4" /> Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line px-4 py-2 text-xs text-mute"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <span className="rounded-full bg-crimson/15 px-3 py-1 text-xs font-semibold text-crimson">
              {playlist.movies.length} {playlist.movies.length === 1 ? "movie" : "movies"}
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-paper sm:text-4xl">
              {playlist.name}
            </h1>
            {playlist.description && (
              <p className="mt-2 max-w-2xl text-sm text-mute">{playlist.description}</p>
            )}
          </div>
        )}
      </section>

      {playlist.movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line py-16 text-center">
          <p className="font-display text-lg font-bold text-paper">This playlist is empty</p>
          <p className="mt-1 text-sm text-mute">
            Browse movies and use the playlist button on any card to add titles here.
          </p>
          <Link
            to="/discover"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-crimson px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Compass className="h-4 w-4" /> Discover Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {playlist.movies.map((movie) => {
            const movieId = getMovieId(movie);
            return (
              <div key={movieId} className="flex flex-col gap-2">
                <MovieCard movie={movie} />
                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      removeMovieFromPlaylist({
                        playlistId: playlist.id,
                        movieId,
                      })
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-panel py-1.5 text-xs font-semibold text-mute transition hover:border-danger hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove from playlist
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
