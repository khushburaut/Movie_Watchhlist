import { useDispatch, useSelector } from "react-redux";
import { THEMES, setTheme } from "../features/ui/uiSlice";

const SWATCH = {
  cinevault: ["#0b0b0b", "#e50914"],
  midnight: ["#121521", "#f2b84b"],
  velvet: ["#160b0f", "#ff6f59"],
  neon: ["#071218", "#34f5c5"],
  paper: ["#f4eee2", "#c2410c"],
};

export default function ThemePicker() {
  const dispatch = useDispatch();
  const theme = useSelector((s) => s.ui.theme);

  return (
    <div role="group" aria-label="Theme" className="flex items-center gap-2">
      {THEMES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => dispatch(setTheme(id))}
          aria-pressed={theme === id}
          aria-label={`${label} theme`}
          title={label}
          className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${
            theme === id ? "scale-110 border-crimson" : "border-line"
          }`}
          style={{
            background: `linear-gradient(135deg, ${SWATCH[id][0]} 50%, ${SWATCH[id][1]} 50%)`,
          }}
        />
      ))}
    </div>
  );
}
