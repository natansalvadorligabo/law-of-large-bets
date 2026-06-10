export function FlagUS() {
  return (
    <svg viewBox="0 0 19 13" width="19" height="13" aria-hidden="true">
      <rect width="19" height="13" fill="#b22234" />
      <g fill="#fff">
        {[1, 3, 5, 7, 9, 11].map((y) => (
          <rect key={y} y={y} width="19" height="1" />
        ))}
      </g>
      <rect width="8" height="7" fill="#3c3b6e" />
      <g fill="#fff">
        {[1, 3, 5, 7].map((x) =>
          [1, 3, 5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.45" />),
        )}
      </g>
    </svg>
  );
}

export function FlagBR() {
  return (
    <svg viewBox="0 0 19 13" width="19" height="13" aria-hidden="true">
      <rect width="19" height="13" fill="#009b3a" />
      <polygon points="9.5,1.3 17.7,6.5 9.5,11.7 1.3,6.5" fill="#fedf00" />
      <circle cx="9.5" cy="6.5" r="3.2" fill="#002776" />
      <path d="M6.4 5.9 a3.6 3.6 0 0 1 6.2 1.2" stroke="#fff" strokeWidth="0.7" fill="none" />
    </svg>
  );
}
