interface MandalaCoverProps {
  variant: number;
  spinning: boolean;
}

// Six palette combinations pulled from the site's design tokens, so every
// generated cover still feels like it belongs to the same family.
const PALETTES: [string, string, string][] = [
  ["#e8a33d", "#c6185b", "#f3e4c5"],
  ["#c6185b", "#e8a33d", "#f3e4c5"],
  ["#3a8a7a", "#e8a33d", "#f3e4c5"],
  ["#e8a33d", "#3a1830", "#f3e4c5"],
  ["#c6185b", "#3a8a7a", "#f3e4c5"],
  ["#e8a33d", "#7a2c3f", "#f3e4c5"],
];

export default function MandalaCover({ variant, spinning }: MandalaCoverProps) {
  const [outer, inner, dot] = PALETTES[(variant - 1) % PALETTES.length];
  const dots = Array.from({ length: 16 });

  return (
    <div className={`mandala ${spinning ? "mandala--spin" : ""}`}>
      <svg viewBox="0 0 200 200" role="img" aria-hidden="true">
        <circle cx="100" cy="100" r="98" fill="#180b28" />
        <circle cx="100" cy="100" r="92" fill="none" stroke={outer} strokeWidth="2" opacity="0.6" />
        <circle cx="100" cy="100" r="74" fill="none" stroke={inner} strokeWidth="10" opacity="0.85" />
        <circle cx="100" cy="100" r="52" fill="none" stroke={outer} strokeWidth="3" strokeDasharray="4 6" opacity="0.8" />
        {dots.map((_, i) => {
          const angle = (i / dots.length) * Math.PI * 2;
          const r = 62;
          const cx = 100 + r * Math.cos(angle);
          const cy = 100 + r * Math.sin(angle);
          return <circle key={i} cx={cx} cy={cy} r="4" fill={dot} />;
        })}
        <circle cx="100" cy="100" r="34" fill={outer} opacity="0.18" />
        <circle cx="100" cy="100" r="22" fill="none" stroke={dot} strokeWidth="2" />
        <circle cx="100" cy="100" r="9" fill={inner} />
      </svg>
      <style>{`
        .mandala {
          width: 100%;
          height: 100%;
          border-radius: 50%;
        }
        .mandala svg {
          width: 100%;
          height: 100%;
          display: block;
        }
        .mandala--spin svg {
          animation: spin 16s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .mandala--spin svg { animation: none; }
        }
      `}</style>
    </div>
  );
}
