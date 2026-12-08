export default function Stars({ value = 0, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex items-center">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n === value ? 0 : n)}
          aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
          aria-pressed={n <= value}
          className={`px-0.5 text-lg leading-none transition-transform hover:scale-125 ${
            n <= value ? "text-amber-400" : "text-line hover:text-amber-400/60"
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
