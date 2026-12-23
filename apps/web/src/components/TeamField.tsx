// The markings of a field, attacking up the screen (/best-19).
export function Pitch() {
  return (
    <svg viewBox="0 0 100 124" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {[0, 2, 4, 6].map((i) => (
        <rect key={i} x="0" y={i * 17.7} width="100" height="17.7" fill="#fff" opacity=".045" />
      ))}
      <g stroke="#fff" strokeOpacity=".22" strokeWidth=".45" fill="none">
        <path d="M4 0V124M96 0V124M4 35.4H96M4 70.8H96M4 106.2H96" />
        <path d="M16 0V124M84 0V124" strokeDasharray="1.6 3.2" strokeOpacity=".16" />
      </g>
      <defs>
        <linearGradient id="fs-pitch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1533" stopOpacity="0" />
          <stop offset="1" stopColor="#0B1533" stopOpacity=".5" />
        </linearGradient>
      </defs>
      <rect width="100" height="124" fill="url(#fs-pitch)" />
    </svg>
  );
}
