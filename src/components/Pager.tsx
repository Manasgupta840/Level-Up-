export function Pager({ page, pages, onGo }: { page: number; pages: number; onGo: (page: number) => void }) {
  const near = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1)
  const btn = 'min-h-11 min-w-11 rounded-md px-3 font-semibold tabular-nums'
  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center justify-center gap-1">
      <button type="button" disabled={page === 1} onClick={() => onGo(page - 1)} className={`${btn} hover:bg-sunken disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent`}>Previous</button>
      {near.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          {i > 0 && p - near[i - 1] > 1 && <span aria-hidden className="px-1 text-muted">…</span>}
          <button type="button" aria-label={`Page ${p}`} aria-current={p === page ? 'page' : undefined} onClick={() => onGo(p)} className={`${btn} ${p === page ? 'bg-brand text-on-brand' : 'hover:bg-sunken'}`}>{p}</button>
        </span>
      ))}
      <button type="button" disabled={page === pages} onClick={() => onGo(page + 1)} className={`${btn} hover:bg-sunken disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent`}>Next</button>
    </nav>
  )
}
