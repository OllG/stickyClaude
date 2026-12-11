import type { Note } from '../api'

// Each note gets a stable paper colour and tilt derived from its id.
const PALETTE = [
  { paper: 'bg-amber-100', edge: 'bg-amber-200', ink: 'text-amber-950', pin: 'bg-rose-500' },
  { paper: 'bg-rose-100', edge: 'bg-rose-200', ink: 'text-rose-950', pin: 'bg-sky-500' },
  { paper: 'bg-emerald-100', edge: 'bg-emerald-200', ink: 'text-emerald-950', pin: 'bg-amber-500' },
  { paper: 'bg-sky-100', edge: 'bg-sky-200', ink: 'text-sky-950', pin: 'bg-rose-500' },
  { paper: 'bg-violet-100', edge: 'bg-violet-200', ink: 'text-violet-950', pin: 'bg-emerald-500' },
  { paper: 'bg-orange-100', edge: 'bg-orange-200', ink: 'text-orange-950', pin: 'bg-violet-500' },
] as const

export type NoteColor = (typeof PALETTE)[number]

export function noteColor(id: number | null): NoteColor {
  if (id == null) return PALETTE[0]
  return PALETTE[id % PALETTE.length]
}

export function noteTilt(id: number): number {
  return (((id * 37) % 7) - 3) * 0.55
}

const dateFmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFmt = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export const formatDate = (iso: string) => dateFmt.format(new Date(iso))
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso))

export const lastChange = (n: Note) => n.lastEditionTime ?? n.creationTime

export type SortMode = 'custom' | 'edited' | 'created' | 'title'

export function sortNotes(notes: Note[], mode: SortMode): Note[] {
  const copy = [...notes]
  switch (mode) {
    case 'custom':
      // never-arranged notes (e.g. just created) first, then the saved order
      return copy.sort((a, b) => {
        if (a.position == null || b.position == null) {
          if (a.position == null && b.position == null) return lastChange(b).localeCompare(lastChange(a))
          return a.position == null ? -1 : 1
        }
        return a.position - b.position
      })
    case 'edited':
      return copy.sort((a, b) => lastChange(b).localeCompare(lastChange(a)))
    case 'created':
      return copy.sort((a, b) => b.creationTime.localeCompare(a.creationTime))
    case 'title':
      return copy.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? ''))
  }
}
