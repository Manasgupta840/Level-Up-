/** The Level Up icon, with its bars rising one after another while the AI works. Same shape as public/favicon.svg. */
export function Thinking() {
  return (
    <p>
      <span className="sr-only">Thinking…</span>
      <svg aria-hidden viewBox="0 0 32 32" className="size-9">
        <rect width="32" height="32" rx="7" fill="#2743c4" />
        {[18, 13, 7].map((y, i) => (
          <rect key={y} x={7 + i * 6.75} y={y} width="4.5" height={25 - y} rx="1" fill="#fff" className="thinking-bar" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </svg>
    </p>
  )
}
