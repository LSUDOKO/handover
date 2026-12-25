/** The O is the bow of a key; its shaft runs under the letters that follow. */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 236 46" role="img" aria-label="Handover">
      <g className="logo-letters">
        <text x="0" y="31" textLength="108" lengthAdjust="spacingAndGlyphs">
          HAND
        </text>
        <text x="153" y="31" textLength="80" lengthAdjust="spacingAndGlyphs">
          VER
        </text>
      </g>
      <path
        d="M130 3.5a16.5 16.5 0 1 0 9.6 30h1.9v3.8h65v6.2h8.6v-6.2h5.8v4.4h8.6v-10H148a16.5 16.5 0 0 0-18-28.200Z"
        fill="var(--key)"
        stroke="#000"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="131" cy="19.500" r="6.200" fill="#fff" stroke="#000" strokeWidth="2.6" />
    </svg>
  );
}
