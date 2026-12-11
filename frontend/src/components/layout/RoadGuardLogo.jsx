
export default function RoadGuardLogo({ light = true, compact = false }) {
  const textColor = light ? "text-[#F7F5EF]" : "text-[#202321]";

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
          d="M32 4C19.3 4 9 14.3 9 27C9 42 32 60 32 60S55 42 55 27C55 14.3 44.7 4 32 4Z"
          fill="#F5A623"
        />

        {/* Inner circle */}
        <circle cx="32" cy="26" r="16" fill="#202321" />

        {/* Road */}
        <path
          d="M24 37L29 23H35L40 37"
          stroke="#F7F5EF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Road marking */}
        <path
          d="M32 26V29"
          stroke="#F5A623"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <div className="leading-tight">
          <div className={`text-[19px] font-extrabold tracking-tight ${textColor}`}>
            RoadGuard <span className="text-[#F5A623]">AI</span>
          </div>

          <div
            className={`mt-1 text-[9px] font-semibold uppercase tracking-[1.2px] ${
              light ? "text-[#B7B9AE]" : "text-[#777B70]"
            }`}
          >
            Smarter Roads. Safer Journeys.
          </div>
        </div>
      )}
    </div>
  );
}
