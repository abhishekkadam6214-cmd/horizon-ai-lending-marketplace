interface BrandMarkProps {
  inverted?: boolean;
}

export function BrandMark({ inverted = false }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="7"
          fill={inverted ? "#132d52" : "#0b1f3a"}
        />
        <path
          d="M5 17.5H23"
          stroke={inverted ? "#34d399" : "#10b981"}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M8.5 14.5C8.5 11.4624 10.9624 9 14 9C17.0376 9 19.5 11.4624 19.5 14.5"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M10.5 21H17.5"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight whitespace-nowrap ${
          inverted ? "text-white" : "text-navy-900"
        }`}
      >
        Horizon
      </span>
    </div>
  );
}
