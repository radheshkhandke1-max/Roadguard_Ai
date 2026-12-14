
import { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  MapPin,
  AlertTriangle,
  BarChart3,
  ShieldCheck,
  FileText,
  User,
  PlusCircle,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Route,
  Flag,
  Siren,
  Camera,
} from "lucide-react";

import RoadGuardLogo from "./RoadGuardLogo";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "MONITORING",
    items: [
      { name: "Live Location", path: "/location", icon: MapPin },
      { name: "Smart Safe Route", path: "/safe-route", icon: Route },
      { name: "Accident Hotspots", path: "/hotspots", icon: AlertTriangle },
      { name: "Accident Analytics", path: "/analytics", icon: BarChart3 },
      { name: "RoadGuard Sightline", path: "/sightline", icon: Camera },
    ],
  },
  {
    title: "ROAD SAFETY",
    items: [
      { name: "Safety Information", path: "/safety", icon: ShieldCheck },
      { name: "Accident Reports", path: "/reports", icon: FileText },
      { name: "Report Hazard", path: "/report-hazard", icon: Flag },
      { name: "Emergency SOS", path: "/emergency-sos", icon: Siren },
      { name: "Add Accident", path: "/add-accident", icon: PlusCircle },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      { name: "My Profile", path: "/profile", icon: User },
    ],
  },
];

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const displayName =
    user?.full_name ||
    user?.name ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "User";

  const userInitials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobileOpen]);

  const handleLogout = () => {
    if (loggingOut) return;

    setLoggingOut(true);

    logout();
    setMobileOpen(false);

    navigate("/login", { replace: true });
  };

  const currentPage =
    navigation
      .flatMap((group) => group.items)
      .find((item) => item.path === location.pathname)?.name ||
    "Dashboard";

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#172B4D]">

      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#10213D]/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/10 bg-[#10213D] transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand */}
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <RoadGuardLogo light />

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-slate-400">
                {group.title}
              </p>

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-[#2563EB] text-white shadow-lg shadow-blue-950/30"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={19}
                            className={
                              isActive
                                ? "text-white"
                                : "text-slate-400 group-hover:text-[#06B6D4]"
                            }
                          />

                          <span className="flex-1">{item.name}</span>

                          {isActive && (
                            <ChevronRight
                              size={16}
                              className="text-white"
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Safety reminder */}
        <div className="mx-4 mb-5 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
          <div className="mb-2 flex items-center gap-2">
            <ShieldCheck size={17} className="text-[#06B6D4]" />

            <span className="text-xs font-bold text-cyan-200">
              Safety Reminder
            </span>
          </div>

          <p className="text-[11px] leading-5 text-slate-300">
            Stay alert, follow traffic rules and make every journey safer.
          </p>
        </div>

        {/* Logout */}
        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main application */}
      <div className="min-h-screen lg:pl-[270px]">

        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5EAF2] bg-white/95 px-4 shadow-sm backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-xl border border-[#E5EAF2] bg-white p-2.5 text-[#172B4D] transition hover:bg-[#F5F8FC] lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#2563EB]">
                ROADGUARD AI
              </p>

              <h2 className="truncate text-base font-bold text-[#172B4D] sm:text-lg">
                {currentPage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-xs font-semibold text-emerald-700">
                Monitoring Platform
              </span>
            </div>

            {/* Logged-in user profile */}
            <NavLink
              to="/profile"
              title="My Profile"
              className="flex max-w-[220px] items-center gap-2 rounded-xl border border-[#E5EAF2] bg-white p-1.5 pr-3 transition hover:border-[#2563EB]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10213D] text-sm font-bold text-white">
                {userInitials || "U"}
              </span>

              <span className="hidden truncate text-xs font-bold text-[#172B4D] sm:block">
                {displayName}
              </span>
            </NavLink>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-[calc(100vh-76px)]">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
