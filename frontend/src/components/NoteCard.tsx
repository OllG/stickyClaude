import type React from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import type { Note } from '../api'
import { formatDate, lastChange, noteColor, noteTilt } from '../lib/notes'

interface PaperProps {
  note: Note
  index?: number
  /** fill the parent's height (used by the equal-height grid in custom order mode) */
  fill?: boolean
  /** the copy that follows the pointer while dragging */
  lifted?: boolean
}

/** The sticky note itself, without link or drag behaviour. */
export function NotePaper({ note, index = 0, fill = false, lifted = false }: PaperProps) {
  const color = noteColor(note.id)
  const motion = lifted
    ? 'scale-105 [rotate:2.5deg] shadow-2xl cursor-grabbing'
    : 'animate-drop [rotate:var(--tilt)] group-hover:-translate-y-1 group-hover:[rotate:0deg] group-hover:shadow-2xl'
  return (
    <article
      className={`note-shadow paper-sheen relative flex flex-col rounded-[3px] px-5 pt-7 pb-4 transition-all duration-200 group-focus-visible:ring-4 group-focus-visible:ring-amber-300 ${motion} ${fill ? 'h-full' : ''} ${color.paper} ${color.ink}`}
      style={{ '--tilt': `${noteTilt(note.id)}deg`, animationDelay: `${Math.min(index, 12) * 35}ms` } as React.CSSProperties}
    >
      {/* every third note is taped up instead of pinned */}
      {note.id % 3 === 0 ? (
        <span className="tape absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2" />
      ) : (
        <span className={`pin absolute -top-2 left-1/2 size-[1.1rem] -translate-x-1/2 ${color.pin}`} />
      )}
      <h2 className="font-hand text-[1.7rem] leading-tight font-bold break-words">
        {note.title || <span className="opacity-50">Untitled</span>}
      </h2>
      {note.content && (
        <p className="mt-2 line-clamp-[8] text-[0.94rem] leading-relaxed whitespace-pre-line break-words opacity-80">
          {note.content}
        </p>
      )}
      <footer className="mt-auto pt-4 text-xs font-medium opacity-60">
        <div className="flex items-center justify-between border-t border-current/15 pt-2.5">
        <span>{formatDate(lastChange(note))}</span>
        <span>#{note.id}</span>
        </div>
      </footer>
      <span
        className={`absolute right-0 bottom-0 size-6 ${color.edge} [clip-path:polygon(100%_0,0_100%,100%_100%)] opacity-0 transition group-hover:opacity-100`}
      />
    </article>
  )
}

/** A note in the masonry board; clicking opens the editor. */
export function NoteCard({ note, index }: { note: Note; index: number }) {
  return (
    <Link to={`/notes/${note.id}`} className="group mb-6 block break-inside-avoid focus:outline-none">
      <NotePaper note={note} index={index} />
    </Link>
  )
}

/** Dashed slot after the last note. */
export function NewNoteTile() {
  return (
    <Link
      to="/notes/new"
      className="group mb-6 flex min-h-40 break-inside-avoid flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-amber-100/30 bg-stone-950/15 text-amber-100/70 transition hover:border-amber-200/70 hover:bg-amber-100/10 hover:text-amber-50 focus-visible:outline-2 focus-visible:outline-amber-300"
    >
      <Plus className="size-8 transition group-hover:scale-110 group-hover:rotate-90" strokeWidth={1.75} />
      <span className="font-hand text-2xl font-bold">Pin a new note</span>
    </Link>
  )
}

export function NoteCardSkeleton({ i }: { i: number }) {
  return (
    <div className="mb-6 break-inside-avoid">
      <div className="animate-pulse bg-amber-50/15 p-5" style={{ height: 140 + ((i * 53) % 110) }} />
    </div>
  )
}
