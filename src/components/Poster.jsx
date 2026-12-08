import { useState } from "react";
import { Film } from "lucide-react";

const GRADIENTS = [
  "from-red-950 via-zinc-900 to-black",
  "from-slate-900 via-indigo-950 to-black",
  "from-amber-950 via-stone-900 to-black",
  "from-emerald-950 via-zinc-900 to-black",
  "from-purple-950 via-neutral-900 to-black",
];

function pickGradient(title = "") {
  let sum = 0;
  for (let i = 0; i < title.length; i += 1) {
    sum += title.charCodeAt(i);
  }
  return GRADIENTS[sum % GRADIENTS.length];
}

export function Poster({ src, title = "Movie", year, className = "" }) {
  const [failed, setFailed] = useState(false);
  const base = `aspect-[2/3] w-full overflow-hidden rounded-xl ${className}`;

  if (!src || src === "N/A" || failed) {
    return (
      <div
        className={`${base} relative flex flex-col justify-between border border-line bg-gradient-to-br ${pickGradient(
          title
        )} p-4 text-left`}
      >
        <div className="flex items-center justify-between text-white/60">
          <Film className="h-5 w-5 text-crimson" />
          {year && year !== "N/A" && (
            <span className="rounded bg-black/40 px-2 py-0.5 text-[11px] font-semibold">
              {year}
            </span>
          )}
        </div>

        <div>
          <div className="mb-2 h-0.5 w-8 rounded-full bg-crimson" />
          <p className="font-display line-clamp-3 text-base font-bold leading-snug text-white">
            {title}
          </p>
          <p className="mt-1 text-[11px] uppercase tracking-wider text-white/50">
            CineVault
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} poster`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${base} bg-panel object-cover`}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-[2/3] rounded-xl bg-elevated" />
      <div className="mt-3 h-4 w-4/5 rounded bg-elevated" />
      <div className="mt-2 h-3 w-1/3 rounded bg-elevated" />
      <div className="mt-3 flex gap-2">
        <div className="h-8 flex-1 rounded-lg bg-elevated" />
        <div className="h-8 w-10 rounded-lg bg-elevated" />
      </div>
    </div>
  );
}
