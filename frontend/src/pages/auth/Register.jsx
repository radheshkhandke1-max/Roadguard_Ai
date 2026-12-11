
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  LockKeyhole,
  ArrowRight,
  MapPin,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { registerUser } from "../../services/api";

export default function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.mobile.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.name.trim().length < 3) {
      setError("Full name must contain at least 3 characters.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password.length > 72) {
      setError("Password cannot exceed 72 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    if (!terms) {
      setError("Please accept the terms and conditions.");
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        full_name: form.name.trim(),
        email: form.email.trim(),
        mobile_number: form.mobile.trim(),
        password: form.password,
      });

      setMessage(
        "Your account has been created successfully! Redirecting to login..."
      );

      setForm({
        name: "",
        email: "",
        mobile: "",
        password: "",
        confirmPassword: "",
      });

      setTerms(false);

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:opacity-60";

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">

      {/* LEFT IMAGE PANEL */}
      <section className="relative hidden min-h-screen overflow-hidden lg:flex lg:flex-col lg:justify-between">

        <img
          src="/images/roadguard-login-highway.jpg"
          alt="Open highway representing safer journeys"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-slate-950/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-slate-950/40" />

        {/* BRAND */}
        <Link
          to="/"
          className="relative z-10 flex items-center gap-3 px-12 pt-10 xl:px-16"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-lg">
            <ShieldCheck size={28} className="text-blue-900" />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              RoadGuard <span className="text-cyan-300">AI</span>
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[3px] text-white/80">
              Intelligent Road Safety
            </p>
          </div>
        </Link>

        {/* IMAGE CONTENT */}
        <div className="relative z-10 max-w-xl px-12 pb-12 xl:px-16 xl:pb-16">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
            <Activity size={15} />
            JOIN THE ROAD SAFETY NETWORK
          </div>

          <h2 className="text-4xl font-extrabold leading-tight text-white xl:text-5xl">
            Be Part of a
            <br />
            <span className="text-cyan-300">
              Safer Road Future.
            </span>
          </h2>

          <p className="mt-5 max-w-lg text-base leading-8 text-white/90">
            Create your RoadGuard AI account and explore intelligent
            location monitoring, accident information and road safety
            analytics.
          </p>

          <div className="mt-9 space-y-5">

            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-white/20 bg-white/15 p-3 text-cyan-300 backdrop-blur-sm">
                <MapPin size={21} />
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Location Intelligence
                </h3>
                <p className="mt-1 text-sm text-white/75">
                  Monitor your actual device location.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-white/20 bg-white/15 p-3 text-cyan-300 backdrop-blur-sm">
                <ShieldCheck size={21} />
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Road Safety Insights
                </h3>
                <p className="mt-1 text-sm text-white/75">
                  Explore accident information and safety patterns.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-white/20 bg-white/15 p-3 text-cyan-300 backdrop-blur-sm">
                <Activity size={21} />
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Intelligent Analytics
                </h3>
                <p className="mt-1 text-sm text-white/75">
                  Understand road safety through data.
                </p>
              </div>
            </div>

          </div>
        </div>

        <div className="relative z-10 border-t border-white/20 px-12 py-5 text-xs text-white/75 xl:px-16">
          © 2026 RoadGuard AI. All rights reserved.
        </div>
      </section>

      {/* RIGHT REGISTRATION PANEL */}
      <section className="flex min-h-screen items-center justify-center bg-white px-6 py-10 sm:px-12 lg:px-14 xl:px-20">

        <div className="w-full max-w-md">

          {/* MOBILE BRAND */}
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-blue-900 p-3 text-white">
              <ShieldCheck size={25} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                RoadGuard <span className="text-blue-700">AI</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Intelligent Road Safety
              </p>
            </div>
          </Link>

          {/* HEADING */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-blue-700">
              Create Your Account
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Get started today.
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              Join RoadGuard AI and access intelligent road safety features.
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">

            {/* FULL NAME */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength={100}
                  disabled={loading}
                  className={inputClass}
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  maxLength={254}
                  disabled={loading}
                  className={inputClass}
                />
              </div>
            </div>

            {/* MOBILE */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Mobile Number
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="tel"
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="Enter 10-digit mobile number"
                  autoComplete="tel"
                  maxLength={10}
                  inputMode="numeric"
                  disabled={loading}
                  className={inputClass}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  maxLength={72}
                  disabled={loading}
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <p className="mt-1.5 text-xs text-slate-400">
                Use at least 8 characters.
              </p>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Confirm Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  maxLength={72}
                  disabled={loading}
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-700"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* TERMS */}
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-600">
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                disabled={loading}
                className="mt-1 h-4 w-4 shrink-0 accent-blue-900"
              />

              <span>
                I agree to the{" "}
                <Link
                  to="/terms"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Privacy Policy
                </Link>.
              </span>
            </label>

            {/* ERROR */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* SUCCESS */}
            {message && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-cyan-200 bg-cyan-50 p-3 text-sm leading-6 text-cyan-800"
              >
                <CheckCircle2 size={18} className="mt-1 shrink-0" />
                {message}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-900 py-4 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          {/* LOGIN LINK */}
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-blue-700 transition hover:text-blue-900"
              >
                Sign In
              </Link>
            </p>
          </div>

          {/* FOOTER */}
          <div className="mt-7 border-t border-slate-200 pt-5 text-center">
            <Link
              to="/"
              className="text-sm font-semibold text-slate-500 transition hover:text-blue-700"
            >
              ← Back to Home
            </Link>
          </div>

        </div>
      </section>
    </main>
  );
}
