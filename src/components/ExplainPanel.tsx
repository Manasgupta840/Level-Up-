import { useEffect, useRef } from 'react'
import type { Passage } from '../lib/aiContext'
import { AiChat } from './AiChat'

/** The AI beside an article, so the student keeps their place. Closing it gives the focus back to where it was. */
export function ExplainPanel({ passage, onClose }: { passage: Passage; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current
    d?.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-labelledby="explain-title"
      // The event comes late. While developing, React has opened the panel again by then.
      onClose={(e) => !e.currentTarget.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="mr-0 ml-auto h-dvh max-h-none w-full max-w-xl border-l border-line bg-page text-ink backdrop:bg-black/50"
    >
      <div className="min-h-full px-4 sm:px-6">
        <div className="flex items-start justify-between gap-3 pt-4 pb-4">
          <h2 id="explain-title" className="min-w-0 pt-2 text-xl font-bold [overflow-wrap:anywhere]">Explain: {passage.title}</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 shrink-0 rounded-md border border-control bg-surface px-4 font-semibold hover:bg-sunken">Close</button>
        </div>
        <AiChat passage={passage} />
      </div>
    </dialog>
  )
}
