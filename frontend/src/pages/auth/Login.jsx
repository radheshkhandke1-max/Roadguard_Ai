
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  MapPin,
  Activity,
  CheckCircle2,
} from "lucide-react";

import { loginUser, getCurrentUser } from "../../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    try {
      setLoading(true);

      await loginUser(
        { email: email.trim(), password },
        remember
      );

      await getCurrentUser();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Login failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">

      {/* LEFT PANEL - REAL HIGHWAY IMAGE */}
      <section className="relative hidden min-h-screen overflow-hidden lg:flex lg:flex-col lg:justify-between">

        {/* Real local photograph */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/roadguard-login-highway.jpg')",
          }}
        />

        {/* Natural dark fade near the text area only */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent via-40% to-black/75" />

        {/* Subtle side fade for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-transparent" />

        {/* BRAND */}
        <div className="relative z-10 px-12 pt-12 xl:px-16 xl:pt-14">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/50 bg-white/95 shadow-lg">
              <ShieldCheck className="h-7 w-7 text-slate-900" />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-lg">
                RoadGuard <span className="text-cyan-300">AI</span>
              </h1>
              <p className="mt-0.5 text-[10px] font-bold tracking-[0.24em] text-white drop-shadow-md">
                INTELLIGENT ROAD SAFETY
              </p>
            </div>
          </Link>
        </div>

        {/* HERO TEXT DIRECTLY OVER THE IMAGE */}
        <div className="relative z-10 mx-12 mb-12 max-w-2xl xl:mx-16 xl:mb-16">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/35 px-4 py-2.5 shadow-lg backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.9)]" />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Smarter Roads. Safer Journeys.
            </span>
          </div>

          <h2 className="max-w-2xl text-4xl font-extrabold leading-[1.16] tracking-tight text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] xl:text-[48px]">
            Making Every Journey Safer with{" "}
            <span className="text-cyan-300 drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
              Intelligent Road Monitoring.
            </span>
          </h2>

          <div className="mt-6 h-1 w-20 rounded-full bg-cyan-300 shadow-[0_2px_10px_rgba(0,0,0,0.6)]" />

          <p className="mt-5 max-w-xl text-base font-medium leading-8 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,1)] xl:text-lg">
            Monitor road safety conditions, explore accident-prone
            locations, and make informed decisions with intelligent
            accident data and location tracking.
          </p>

          {/* FEATURE HIGHLIGHTS */}
          <div className="mt-8 flex flex-wrap gap-4">

            <div className="flex items-center gap-3 rounded-xl border border-white/35 bg-black/35 px-4 py-3 shadow-lg backdrop-blur-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300 text-slate-950 shadow-md">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white drop-shadow-md">
                  Live Location
                </p>
                <p className="text-xs font-medium text-white/80">
                  GPS monitoring
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/35 bg-black/35 px-4 py-3 shadow-lg backdrop-blur-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300 text-slate-950 shadow-md">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white drop-shadow-md">
                  Safety Analytics
                </p>
                <p className="text-xs font-medium text-white/80">
                  Accident insights
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* FOOTER */}
        <div className="relative z-10 px-12 pb-6 xl:px-16">
          <p className="text-xs font-semibold tracking-wide text-white/90 drop-shadow-md">
            © {new Date().getFullYear()} RoadGuard AI. Building safer roads.
          </p>
        </div>
      </section>

      {/* RIGHT PANEL - LOGIN FORM */}
      <section className="flex min-h-screen items-center justify-center bg-white px-6 py-12 sm:px-12 lg:px-14 xl:px-20">

        <div className="w-full max-w-md">

          {/* MOBILE BRANDING */}
          <Link to="/" className="mb-10 inline-flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
              <ShieldCheck className="h-6 w-6 text-blue-800" />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                RoadGuard <span className="text-blue-700">AI</span>
              </h1>
              <p className="text-xs tracking-wider text-slate-500">
                INTELLIGENT ROAD SAFETY
              </p>
            </div>
          </Link>

          <div className="mb-8">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
              <ShieldCheck className="h-6 w-6 text-blue-700" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sign in to access your RoadGuard AI dashboard and road safety information.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700"
                />
                Remember me
              </label>

              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-blue-700 transition hover:text-blue-900"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-900/10 transition hover:bg-blue-900 focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-blue-700 transition hover:text-blue-900"
            >
              Create an account
            </Link>
          </p>

          <div className="mt-8 flex items-center justify-center gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Secure access to your RoadGuard AI account
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-slate-500 transition hover:text-blue-700"
            >
              ← Back to Home
            </Link>
          </div>

        </div>
      </section>
    </main>
  );
}
