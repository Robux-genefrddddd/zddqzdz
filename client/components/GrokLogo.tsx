export function GrokLogo({ size = "large" }: { size?: "small" | "large" }) {
  const iconSize = size === "large" ? 56 : 28;
  const textSize = size === "large" ? "text-6xl" : "text-2xl";

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width={iconSize} height={iconSize} viewBox="0 0 56 56" fill="none">
        {/* Top arc with dot */}
        <path
          d="M 14 28 Q 28 14 42 28"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="14" cy="28" r="1.5" fill="white" />

        {/* Bottom arc with dot */}
        <path
          d="M 14 28 Q 28 42 42 28"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="42" cy="28" r="1.5" fill="white" />
      </svg>

      <h1 className={`${textSize} font-bold text-white tracking-tight`}>
        Grok
      </h1>
    </div>
  );
}

export function GrokIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 56 56" fill="none" className={className}>
      {/* Top arc with dot */}
      <path
        d="M 14 28 Q 28 14 42 28"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="14" cy="28" r="1.5" fill="currentColor" />

      {/* Bottom arc with dot */}
      <path
        d="M 14 28 Q 28 42 42 28"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="42" cy="28" r="1.5" fill="currentColor" />
    </svg>
  );
}
