
export default function RoadGuardLogo({ light = true, compact = false }) {
  const textColor = light ? "text-white" : "text-[#202321]";

  return (
    <div className="flex items-center gap-3">
      <svg
        viewBox="0 0 64 64"
        width={compact ? 42 : 50}
        height={compact ? 42 : 50}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="RoadGuard AI logo"
      >
        {/* Location pin */}
        <path
          d="M32 4C19.3 4 9 14.3 9 27c0 15.8 23 33 23 33s23-17.2 23-33C55 14.3 44.7 4 32 4Z"
          fill="#F59E0B"
        />
        <circle cx="32" cy="26" r="11" fill="#202321" />

        {/* Road inside pin */}
        <path
          d="M27 35L31 28L34 28L38 35"
          stroke="#FFF7E6"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M32.5 29L32.5 32"
          stroke="#F59E0B"
          strokeWidth="1.7"
          strokeLinecap="round"
        />

        {/* Road extending below pin */}
        <path
          d="M17 57C23 50 27 45 29 40"
          stroke="#F59E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M47 57C41 50 37 45 35 40"
          stroke="#F59E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <div className="leading-tight">
          <div className={`text-[19px] font-extrabold tracking-tight ${textColor}`}>
            RoadGuard <span className="text-amber-500">AI</span>
          </div>
          <div className={`mt-1 text-[9px] font-semibold uppercase tracking-[1.2px] ${light ? "text-slate-400" : "text-slate-500"}`}>
            Smarter Roads. Safer Journeys.
          </div>
        </div>
      )}
    </div>
  );
}
