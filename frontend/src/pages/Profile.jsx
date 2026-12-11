
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserCircle,
  Mail,
  Phone,
  ShieldCheck,
  MapPin,
  Bell,
  LockKeyhole,
  LogOut,
  Settings,
  Save,
  Info,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Activity,
} from "lucide-react";

import {
  getCurrentUser,
  logoutUser,
  changePassword,
} from "../services/api";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

function SectionHeading({ icon: Icon, title, description, color = "cyan" }) {
  const colors = {
    cyan: "bg-cyan-50 text-cyan-700",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    navy: "bg-slate-100 text-[#102b50]",
  };

  return (
    <div className="mb-6 flex items-center gap-3">
      <div className={`rounded-xl p-3 ${colors[color]}`}>
        <Icon size={21} />
      </div>
      <div>
        <h2 className="font-bold text-[#102b50]">{title}</h2>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
    </div>
  );
}

function DetailCard({ icon: Icon, label, value, status = false }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <div className="flex items-center gap-3">
        <Icon size={18} className={status ? "text-emerald-600" : "text-cyan-700"} />
        <span className="break-all text-sm font-semibold text-[#102b50]">
          {value}
        </span>
      </div>
    </div>
  );
}

function PreferenceRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-cyan-50 p-2 text-cyan-700">
          <Icon size={18} />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#102b50]">{title}</p>
          <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-cyan-600" : "bg-slate-300"
        }`}
        aria-label={title}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [locationEnabled, setLocationEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  async function loadProfile() {
    setLoading(true);
    setError("");

    try {
      const data = await getCurrentUser();
      setUser(data);
    } catch (err) {
      setError(err.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  function handleLogout() {
    logoutUser();
    navigate("/login", { replace: true });
  }

  function handleSavePreferences(event) {
    event.preventDefault();
    setError("");
    setMessage(
      "Preferences updated for this session. Permanent preference storage is not yet connected."
    );
  }

  async function handlePasswordChange(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setPasswordLoading(true);

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      setMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102b50] text-white">
              <ShieldCheck size={23} />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-[#102b50]">
                RoadGuard <span className="text-cyan-600">AI</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
                Intelligent Road Safety
              </p>
            </div>
          </Link>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#102b50] transition hover:border-cyan-300 hover:bg-cyan-50"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 md:px-8 md:py-10">
        {/* Page heading */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1.5 text-xs font-bold text-cyan-800">
              <Settings size={13} />
              ACCOUNT MANAGEMENT
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#102b50] md:text-4xl">
              Profile & Settings
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your personal information, application preferences and
              account security in one place.
            </p>
          </div>

          <button
            onClick={loadProfile}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#102b50] shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Profile
          </button>
        </section>

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{message}</p>
          </div>
        )}

        {/* Profile overview */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-2 bg-gradient-to-r from-[#102b50] via-cyan-700 to-cyan-400" />
          <div className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center md:p-8">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 ring-4 ring-cyan-50/70">
                <UserCircle size={47} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Account Overview
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#102b50]">
                  {loading ? "Loading profile..." : user?.full_name || "User"}
                </h2>
                <p className="mt-1 break-all text-sm text-slate-500">
                  {user?.email || "Account information"}
                </p>
                <span
                  className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    user?.is_active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {loading
                    ? "Loading account"
                    : user?.is_active
                      ? "Active Account"
                      : "Inactive Account"}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 px-5 py-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Activity size={15} className="text-cyan-700" />
                Account status
              </div>
              <p className="mt-1 text-sm font-bold text-[#102b50]">
                {loading ? "Checking..." : user ? "Connected" : "Unavailable"}
              </p>
            </div>
          </div>
        </section>

        {/* Personal information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
          <SectionHeading
            icon={UserCircle}
            title="Personal Information"
            description="Your registered account details"
            color="blue"
          />

          {loading ? (
            <div className="flex items-center gap-3 py-5 text-sm text-slate-500">
              <RefreshCw size={17} className="animate-spin text-cyan-600" />
              Retrieving your account information...
            </div>
          ) : user ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <DetailCard
                icon={UserCircle}
                label="Full Name"
                value={user.full_name || "Not provided"}
              />
              <DetailCard
                icon={Mail}
                label="Email Address"
                value={user.email || "Not provided"}
              />
              <DetailCard
                icon={Phone}
                label="Mobile Number"
                value={user.mobile_number || "Not provided"}
              />
              <DetailCard
                icon={ShieldCheck}
                label="Account Status"
                value={user.is_active ? "Active" : "Inactive"}
                status={Boolean(user.is_active)}
              />
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              Profile information is unavailable. Please try refreshing.
            </div>
          )}
        </section>

        {/* Preferences */}
        <form
          onSubmit={handleSavePreferences}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7"
        >
          <SectionHeading
            icon={Settings}
            title="Preferences & Privacy"
            description="Manage your application preferences"
          />

          <div className="divide-y divide-slate-100">
            <PreferenceRow
              icon={MapPin}
              title="Location Access Preference"
              description="Control whether RoadGuard AI should request browser location access. Your browser controls the actual permission."
              checked={locationEnabled}
              onChange={setLocationEnabled}
            />
            <PreferenceRow
              icon={Bell}
              title="Notifications"
              description="Manage your application notification preference."
              checked={notificationsEnabled}
              onChange={setNotificationsEnabled}
            />
          </div>

          <button
            type="submit"
            className="mt-5 flex items-center gap-2 rounded-xl bg-[#102b50] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#183e6b]"
          >
            <Save size={17} />
            Save Preferences
          </button>
        </form>

        {/* Password security */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
          <SectionHeading
            icon={LockKeyhole}
            title="Account Security"
            description="Keep your RoadGuard AI account secure"
            color="green"
          />

          <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-blue-700" />
            <p className="text-xs leading-5 text-blue-800">
              Use a strong password with at least 8 characters. Your current
              password is required to authorize a password change.
            </p>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  maxLength={72}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className={inputClass}
                  placeholder="Enter your current password"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className={inputClass}
                  placeholder="Enter a new password"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={inputClass}
                  placeholder="Re-enter your new password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={passwordLoading || !user}
              className="flex items-center gap-2 rounded-xl bg-[#102b50] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#183e6b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LockKeyhole size={17} />
              {passwordLoading ? "Updating Password..." : "Change Password"}
            </button>
          </form>
        </section>

        {/* Logout */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-red-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center md:p-7">
          <div>
            <div className="flex items-center gap-2">
              <LogOut size={19} className="text-red-600" />
              <h2 className="font-bold text-[#102b50]">
                Sign out of RoadGuard AI
              </h2>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              End your current account session on this device.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </section>

        {/* Privacy information */}
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-800">
          <Info size={19} className="mt-0.5 shrink-0" />
          <p className="leading-6">
            Profile information is retrieved from your authenticated account.
            Preference changes currently apply only to this session and are
            not permanently stored. Location permission is controlled by your
            browser and device.
          </p>
        </div>

        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          © 2026 RoadGuard AI · Intelligent Road Safety Platform
        </footer>
      </main>
    </div>
  );
}
