import { useId, type SVGProps } from "react";

/**
 * The Mala višnja mascot from the kindergarten's logo: a waving cherry with a leaf,
 * redrawn as a vector so it stays crisp at every size. Drawn in a 120 × 110 box.
 */
function MascotArt({ id }: { id: string }) {
  const body = `${id}-body`;
  const leaf = `${id}-leaf`;
  const glove = `${id}-glove`;
  return (
    <g>
      <defs>
        <radialGradient id={body} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#ff6b6b" />
          <stop offset="0.45" stopColor="#e3192a" />
          <stop offset="1" stopColor="#9c0a17" />
        </radialGradient>
        <linearGradient id={leaf} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c6ea6a" />
          <stop offset="1" stopColor="#4f9e23" />
        </linearGradient>
        <linearGradient id={glove} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe3ea" />
        </linearGradient>
      </defs>

      {/* stem: a thin loop rising from the top of the cherry */}
      <path
        d="M60 44C57 30 50 16 44 5c-1.5-2.6 1.6-4.2 3.2-1.8C55 15 62 29 65 42"
        fill="#9bd146"
        stroke="#5d9a24"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* left arm, waving */}
      <path d="M36 62c-6-2-10-4-14-8" fill="none" stroke="#c9ced8" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M36 62c-6-2-10-4-14-8" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
      <path
        d="M23 57c-4 1-9 0-12-3-3-2-2-5 1-4l4 2-7-5c-3-2-1-5 2-4l7 4-5-6c-2-3 1-5 3-3l6 6-2-5c-1-3 2-4 4-2l4 8c2 4 0 9-5 12Z"
        fill={`url(#${glove})`}
        stroke="#9aa1ae"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* cherry body */}
      <path
        d="M61 45c-6-6-27-5-29 17-2 19 13 33 28 33 6 0 10-2 13-2 6 0 19-8 19-27 0-20-17-28-31-21Z"
        fill={`url(#${body})`}
        stroke="#7d0811"
        strokeWidth="1.4"
      />
      <ellipse cx="45" cy="56" rx="8" ry="4.5" fill="#fff" opacity="0.45" transform="rotate(-38 45 56)" />

      {/* eyes, looking up and to the right */}
      <ellipse cx="51" cy="63" rx="7" ry="8.6" fill="#fff" stroke="#3a0b0f" strokeWidth="1.3" transform="rotate(-12 51 63)" />
      <ellipse cx="67" cy="61" rx="6.2" ry="8" fill="#fff" stroke="#3a0b0f" strokeWidth="1.3" transform="rotate(-8 67 61)" />
      <circle cx="54.5" cy="62.5" r="3.6" fill="#1b0a0c" />
      <circle cx="69.8" cy="60.8" r="3.3" fill="#1b0a0c" />
      <circle cx="55.6" cy="61.2" r="1.1" fill="#fff" />
      <circle cx="70.8" cy="59.6" r="1" fill="#fff" />
      <path d="M44.5 54c3-3 8-3.6 11-2M62 51.5c2.6-1.6 6-1.6 8.4 0" fill="none" stroke="#7d0811" strokeWidth="1.5" strokeLinecap="round" />

      {/* nose */}
      <ellipse cx="60" cy="72" rx="3.6" ry="2.6" fill="#b10f1f" />
      <ellipse cx="59" cy="71.2" rx="1.2" ry="0.7" fill="#ff8a8a" />

      {/* big open smile with teeth */}
      <path d="M45 76c6 10 21 12 30 0-9 4-21 4-30 0Z" fill="#3a0b0f" stroke="#3a0b0f" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M47 77c8 3.4 18 3.4 26 0-1 3-2 4.5-3.6 5.6-6 1.4-13 1.2-19-.4-1.6-1.4-2.8-3-3.4-5.2Z" fill="#fff" />

      {/* leaf resting over the right side */}
      <path
        d="M63 30c11-7 26-1 26 13 0 9-6 15-13 19-4-4-9-11-11-17-1.4-5-2.6-10-2-15Z"
        fill={`url(#${leaf})`}
        stroke="#3f7f1b"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M65 33c6 6 10 15 11 27M70 40l7-3M73 47l8-2" fill="none" stroke="#3f7f1b" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />

      {/* right arm, open palm */}
      <path d="M83 82c5 3 9 6 13 7" fill="none" stroke="#c9ced8" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M83 82c5 3 9 6 13 7" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
      <path
        d="M94 86c4-3 10-4 15-2 3 1 2 4-1 4l-5 0 8 2c3 1 2 4-1 4l-8-1 7 3c3 1 1 4-2 3l-7-2 4 3c2 2 0 4-2 3l-7-4c-4-2-5-8-1-13Z"
        fill={`url(#${glove})`}
        stroke="#9aa1ae"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** The mascot alone (hero badge, 404 page). */
export function CherryMascot({ className, ...props }: SVGProps<SVGSVGElement>) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "");
  return (
    <svg viewBox="2 0 116 106" aria-hidden="true" className={className} {...props}>
      <MascotArt id={`m${id}`} />
    </svg>
  );
}

/** Full logo: mascot with "Mala Višnja" in green and red, white outline, as in the original. */
export function Logo({ className = "h-16 w-auto" }: { className?: string }) {
  const id = `l${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg viewBox="0 0 252 108" role="img" aria-label="Mala višnja" className={className}>
      <defs>
        <linearGradient id={`${id}-green`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#58d065" />
          <stop offset="1" stopColor="#17913a" />
        </linearGradient>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4b55" />
          <stop offset="1" stopColor="#c8101f" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="1.6" stdDeviation="1.4" floodColor="#3a0b0f" floodOpacity="0.28" />
        </filter>
      </defs>
      <MascotArt id={`${id}-m`} />
      <g
        filter={`url(#${id}-shadow)`}
        style={{ fontFamily: "var(--font-logo), var(--font-display)", fontWeight: 800 }}
        stroke="#fff"
        strokeWidth="6"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        <text x="122" y="50" fontSize="38" fill={`url(#${id}-green)`}>
          Mala
        </text>
        <text x="112" y="96" fontSize="46" fill={`url(#${id}-red)`}>
          Višnja
        </text>
      </g>
    </svg>
  );
}
