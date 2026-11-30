/** The Flight Deck glyph: three orbits (a nod to React) around a small plane. */
export function AtomGlyph({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <ellipse cx="16" cy="16" rx="13" ry="5" />
        <ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)" />
        <ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(120 16 16)" />
      </g>
      <path
        d="M16 12.6l.9 2.4 2.9.5-2.9.6-.9 2.5-.9-2.5-2.9-.6 2.9-.5z"
        fill="currentColor"
      />
    </svg>
  )
}
