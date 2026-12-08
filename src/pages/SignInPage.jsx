import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Clapperboard, Eye, EyeOff, LogIn, ShieldCheck, Sparkles } from "lucide-react";
import { signInUser, signInDemo, clearAuthError } from "../features/auth/authSlice";

export default function SignInPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, error } = useSelector((s) => s.auth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setLocalError("Please enter your password.");
      return;
    }
    dispatch(signInUser({ email, password }));
  };

  const displayError = localError || error;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center justify-center py-8">
      <div className="w-full rounded-3xl border border-line bg-sidebar p-7 shadow-2xl sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson text-white shadow-[0_6px_24px_rgba(229,9,20,0.45)]">
            <Clapperboard className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-paper">
            Welcome back to CineVault
          </h1>
          <p className="mt-1 text-sm text-mute">
            Sign in to access your watchlists, playlists, and ratings.
          </p>
        </div>

        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-line bg-panel/70 p-3 text-xs text-mute">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
          <span>
            <strong className="text-paper">Local Demo Mode:</strong> Authentication runs
            locally via <code className="font-mono">localStorage</code> for demo purposes
            and is structured for future backend API integration.
          </span>
        </div>

        {displayError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs font-medium text-danger"
          >
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-mute">
              Email Address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-mute">
              Password
            </span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-line bg-panel px-4 py-3 pr-11 text-sm text-paper placeholder:text-mute focus:border-crimson focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-mute hover:text-paper"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crimson px-5 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)] transition hover:brightness-110"
          >
            <LogIn className="h-4 w-4" /> Sign In
          </button>
        </form>

        <button
          type="button"
          onClick={() => dispatch(signInDemo())}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-panel px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-crimson"
        >
          <Sparkles className="h-4 w-4 text-crimson" /> Continue with Demo Account
        </button>

        <p className="mt-6 text-center text-sm text-mute">
          New to CineVault?{" "}
          <Link to="/signup" className="font-semibold text-crimson hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
