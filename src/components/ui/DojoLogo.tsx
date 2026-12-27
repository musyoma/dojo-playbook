interface DojoLogoProps {
  className?: string;
}

/**
 * Minimalist Premium Emblem — Dojo Playbook v3.0.0
 * Perisai heksagonal gelap (#090D16) + siluet Torii/simpul sabuk perak metalik + aksen Crimson (#EF4444).
 */
export function DojoLogo({ className = 'h-7 w-7' }: DojoLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dp-metal" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="dp-edge" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#EF4444" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#334155" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* Perisai Heksagonal Tajam */}
      <path
        d="M32 3L57 17.5V46.5L32 61L7 46.5V17.5L32 3Z"
        fill="#090D16"
        stroke="url(#dp-edge)"
        strokeWidth="2.4"
      />
      {/* Garis Atas Torii (Crimson) */}
      <path
        d="M15 20.5H49"
        stroke="#EF4444"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* Garis Tengah Torii & Tiang Geometris (Metalik Perak) */}
      <path
        d="M21 28H43M23.5 21V44.5M40.5 21V44.5"
        stroke="url(#dp-metal)"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Simpul Sabuk / Chevron Dinamis (BJJ & Kudo) */}
      <path
        d="M19 42L32 31.5L45 42"
        stroke="url(#dp-metal)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inti Crimson */}
      <path
        d="M32 39L36.5 43.5L32 48L27.5 43.5L32 39Z"
        fill="#EF4444"
      />
    </svg>
  );
}
