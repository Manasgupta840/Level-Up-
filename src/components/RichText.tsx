import { useEffect, useRef, type ReactNode } from 'react'

/* Question text is shown exactly as written, apart from these marks:
   ``` code blocks, `code`, **bold** (which can hold the other marks), _{subscript}, ^{superscript}, \( maths \), and tables whose lines start with |.
   Articles can also use ## and ### headings, and lists whose lines start with "- " or "1. ".
   Dollar signs are left alone because shell and regex questions need them. */

function Maths({ tex }: { tex: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let live = true
    Promise.all([import('katex'), import('katex/dist/katex.min.css')])
      .then(([{ default: katex }]) => {
        if (live && ref.current) katex.render(tex, ref.current, { throwOnError: false })
      })
      .catch(() => {}) // Offline: the raw formula stays readable.
    return () => {
      live = false
    }
  }, [tex])
  return <span ref={ref}>{tex}</span>
}

function inline(text: string): ReactNode[] {
  return text.split(/(`[^`\n]+`|\\\(.+?\\\)|[_^]\{[^{}\n]+\}|\*\*(?=\S)(?:`[^`\n]+`|[^*`])*?(?:`[^`\n]+`|[^*`\s])\*\*)/g).map((part, i) => {
    if (i % 2 === 0) return part
    if (part[0] === '`')
      return (
        <code key={i} className="rounded bg-sunken px-1 py-0.5 font-mono text-[0.94em] [overflow-wrap:anywhere]">
          {part.slice(1, -1)}
        </code>
      )
    if (part[0] === '\\') return <Maths key={i + part} tex={part.slice(2, -2).trim()} />
    if (part[0] === '^') return <sup key={i}>{part.slice(2, -1)}</sup>
    if (part[0] === '_') return <sub key={i}>{part.slice(2, -1)}</sub>
    return <strong key={i}>{inline(part.slice(2, -2))}</strong>
  })
}

const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

function Table({ lines }: { lines: string[] }) {
  const [head, ...rows] = lines.filter((l) => !/^\s*\|[\s|:-]+$/.test(l)).map(cells)
  if (!head) return null
  const cell = 'border border-line px-3 py-1.5 text-left tabular-nums'
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-[0.95em]">
        <thead className="bg-sunken">
          <tr>{head.map((c, i) => <th key={i} scope="col" className={cell}>{inline(c)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className={cell}>{inline(c)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function InlineText({ text }: { text: string }) {
  return <>{inline(text)}</>
}

const LANGUAGE: Record<string, string> = { c: 'C', 'c++': 'C++', java: 'Java', python: 'Python', r: 'R', sql: 'SQL', bash: 'Shell', prolog: 'Prolog', pseudocode: 'Pseudocode', data: 'Data', schedule: 'Schedule', transaction: 'Transaction', tuplecalculus: 'Tuple calculus' }

const BULLET = /^- /
const NUMBER = /^\d+\. /

/** Something to show beside a heading. It gets the heading's line, such as "## Explanation". */
type HeadingAction = (line: string) => ReactNode

/** Headings and lists. Kept to articles, so question text is never changed by accident. */
function articleBlock(lines: string[], key: string, action?: HeadingAction): ReactNode {
  const heading = lines.length === 1 && lines[0].match(/^(##|###) (.+)$/)
  if (heading && action) {
    const big = heading[1] === '##'
    const Tag = big ? 'h2' : 'h3'
    return (
      <div key={key} data-heading={Tag} className={`flex items-baseline justify-between gap-3 first:mt-0 ${big ? 'mt-10 border-b border-line pb-2' : 'mt-7'}`}>
        <Tag className={big ? 'text-2xl font-bold' : 'text-xl font-semibold'}>{inline(heading[2])}</Tag>
        {action(lines[0])}
      </div>
    )
  }
  if (heading)
    return heading[1] === '##' ? (
      <h2 key={key} className="mt-10 border-b border-line pb-2 text-2xl font-bold first:mt-0">{inline(heading[2])}</h2>
    ) : (
      <h3 key={key} className="mt-7 text-xl font-semibold">{inline(heading[2])}</h3>
    )
  if (lines.every((l) => BULLET.test(l))) return <ul key={key} className="list-disc space-y-1.5 pl-6">{lines.map((l, i) => <li key={i}>{inline(l.replace(BULLET, ''))}</li>)}</ul>
  if (lines.every((l) => NUMBER.test(l))) return <ol key={key} start={parseInt(lines[0])} className="list-decimal space-y-1.5 pl-6">{lines.map((l, i) => <li key={i}>{inline(l.replace(NUMBER, ''))}</li>)}</ol>
  return null
}

export function RichText({ text, article = false, headingAction }: { text: string; article?: boolean; headingAction?: HeadingAction }) {
  const blocks: ReactNode[] = []
  // Splits into: text, language, code, text, language, code, ...
  const chunks = text.split(/```([a-z+]*)\n([\s\S]*?)\n?```/g)
  chunks.forEach((chunk, i) => {
    if (i % 3 === 1) return
    if (i % 3 === 2) {
      const language = LANGUAGE[chunks[i - 1]]
      blocks.push(
        <div key={i} className="rounded-md bg-sunken">
          {language && <p className="px-4 pt-2 text-right text-sm leading-none text-muted">{language}</p>}
          <pre tabIndex={0} className={`overflow-x-auto px-4 pb-3 font-mono text-[0.92em] leading-relaxed ${language ? 'pt-0.5' : 'pt-3'}`}>{chunk}</pre>
        </div>,
      )
      return
    }
    chunk.split(/\n{2,}/).forEach((para, j) => {
      if (!para.trim()) return
      const lines = para.replace(/^\n+|\n+$/g, '').split('\n')
      const key = `${i}-${j}`
      const special = article && articleBlock(lines, key, headingAction)
      if (special) blocks.push(special)
      else if (lines.length > 1 && lines.every((l) => l.trim().startsWith('|'))) blocks.push(<Table key={key} lines={lines} />)
      else blocks.push(<p key={key} className="whitespace-pre-line">{inline(lines.join('\n'))}</p>)
    })
  })
  return <div className={article ? 'flow-root [&>*+*]:mt-4 [&>h2+h3]:mt-5 [&>[data-heading=h2]+[data-heading=h3]]:mt-5' : 'space-y-3'}>{blocks}</div>
}
