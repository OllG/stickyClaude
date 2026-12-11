import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowDownUp, ChevronDown, Hand, Plus, RotateCw, Search, StickyNote, X } from 'lucide-react'
import { api, errorMessage, type Note } from '../api'
import { useAuth } from '../auth'
import { useToast } from '../toast'
import { TopBar } from '../components/TopBar'
import { NewNoteTile, NoteCard, NoteCardSkeleton } from '../components/NoteCard'
import { NoteEditor } from '../components/NoteEditor'
import { SortableBoard } from '../components/SortableBoard'
import { sortNotes, type SortMode } from '../lib/notes'

const SORT_LABELS: Record<SortMode, string> = {
  custom: 'Custom order',
  edited: 'Recently edited',
  created: 'Newest first',
  title: 'Title A–Z',
}

function greeting() {
  const h = new Date().getHours()
  return h < 5 || h >= 18 ? 'Good evening' : h < 12 ? 'Good morning' : 'Good afternoon'
}

export default function Board() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { noteId } = useParams()

  const [notes, setNotes] = useState<Note[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortMode>(() => (localStorage.getItem('sort') as SortMode) || 'edited')

  const load = useCallback(() => {
    setLoadError(null)
    api
      .notes()
      .then(setNotes)
      .catch((e) => setLoadError(errorMessage(e)))
  }, [])

  useEffect(load, [load])
  useEffect(() => localStorage.setItem('sort', sort), [sort])

  // The editor is driven by the URL: /notes/new or /notes/:id
  const creating = noteId === 'new'
  const editingId = noteId && !creating ? Number(noteId) : null
  const editingNote = editingId != null ? notes?.find((n) => n.id === editingId) : undefined

  useEffect(() => {
    if (notes && editingId != null && !editingNote) {
      toast.error("That note doesn't exist")
      navigate('/', { replace: true })
    }
  }, [notes, editingId, editingNote])

  const visible = useMemo(() => {
    if (!notes) return []
    const q = query.trim().toLowerCase()
    const filtered = q
      ? notes.filter((n) => n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q))
      : notes
    return sortNotes(filtered, sort)
  }, [notes, query, sort])

  const closeEditor = () => navigate('/')

  // custom order: apply locally right away, save in the background, roll back on failure
  const reorder = (ordered: Note[]) => {
    const previous = notes
    setNotes(ordered.map((n, i) => ({ ...n, position: i })))
    api.reorderNotes(ordered.map((n) => n.id)).catch((e) => {
      setNotes(previous)
      toast.error(`Couldn't save the new order: ${errorMessage(e)}`)
    })
  }
  const arranging = sort === 'custom' && !query.trim()

  return (
    <div className="min-h-dvh bg-board">
      <TopBar>
        <label className="relative flex min-w-0 flex-1 items-center sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 size-4 text-amber-100/60" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes…"
            className="w-full rounded-full border-0 bg-white/10 py-2 pr-8 pl-9 text-sm text-amber-50 ring-1 ring-white/10 placeholder:text-amber-100/50 focus:bg-white/15 focus:ring-2 focus:ring-amber-300/70 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2 rounded p-0.5 text-amber-100/60 hover:text-amber-50"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        <button
          onClick={() => navigate('/notes/new')}
          className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-full bg-amber-300 px-3 py-2 sm:inline-flex text-sm font-semibold text-stone-900 shadow-md shadow-black/20 transition hover:-translate-y-px hover:bg-amber-200 sm:px-4"
        >
          <Plus className="size-4" strokeWidth={2.5} />
          New note
        </button>
      </TopBar>

      <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-hand text-5xl font-bold text-amber-50 drop-shadow-md sm:text-6xl">
              {greeting()}, {user?.login}!
            </h1>
            <p className="mt-1 text-sm text-amber-100/80">
              {notes == null
                ? 'Loading your board…'
                : query
                  ? `${visible.length} of ${notes.length} notes match “${query}”`
                  : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} on your board`}
            </p>
          </div>
          <label className="relative inline-flex items-center">
            <ArrowDownUp className="pointer-events-none absolute left-3 size-4 text-amber-100/70" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="appearance-none rounded-full border-0 bg-stone-950/35 py-2 pr-9 pl-9 text-sm font-medium text-amber-50 ring-1 ring-white/10 focus:ring-2 focus:ring-amber-300/70 focus:outline-none"
            >
              {Object.entries(SORT_LABELS).map(([value, label]) => (
                <option key={value} value={value} className="text-stone-900">
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 size-4 text-amber-100/70" />
          </label>
        </div>

        {sort === 'custom' && notes != null && notes.length > 1 && (
          <p className="animate-fade -mt-4 mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-amber-100/80 ring-1 ring-white/10">
            <Hand className="size-3.5" />
            {arranging
              ? 'Drag notes to arrange your board. The order is saved automatically.'
              : 'Clear the search to rearrange your notes.'}
          </p>
        )}

        {loadError ? (
          <div className="mx-auto mt-16 max-w-sm rounded-2xl bg-white/10 p-8 text-center text-amber-50 ring-1 ring-white/10">
            <p className="font-semibold">Couldn't load your notes</p>
            <p className="mt-1 text-sm text-amber-100/70">{loadError}</p>
            <button
              onClick={load}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-900"
            >
              <RotateCw className="size-4" /> Try again
            </button>
          </div>
        ) : notes == null ? (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4">
            {Array.from({ length: 8 }, (_, i) => (
              <NoteCardSkeleton key={i} i={i} />
            ))}
          </div>
        ) : notes.length === 0 ? (
          <EmptyBoard onCreate={() => navigate('/notes/new')} />
        ) : visible.length === 0 ? (
          <p className="mt-20 text-center font-hand text-3xl text-amber-100/80">Nothing matches your search.</p>
        ) : arranging ? (
          <SortableBoard notes={visible} onReorder={reorder} />
        ) : (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4">
            {visible.map((n, i) => (
              <NoteCard key={n.id} note={n} index={i} />
            ))}
            {!query.trim() && <NewNoteTile />}
          </div>
        )}
      </main>

      {/* floating action button on mobile */}
      <button
        onClick={() => navigate('/notes/new')}
        className="fixed right-5 bottom-5 grid size-14 place-items-center rounded-full bg-amber-300 text-stone-900 shadow-xl shadow-black/30 transition hover:scale-105 sm:hidden"
        aria-label="New note"
      >
        <Plus className="size-6" strokeWidth={2.5} />
      </button>

      {(creating || editingNote) && (
        <NoteEditor
          key={editingNote?.id ?? 'new'}
          note={editingNote ?? null}
          onClose={closeEditor}
          onSaved={(saved, created) => {
            setNotes((prev) =>
              created ? [saved, ...(prev ?? [])] : (prev ?? []).map((n) => (n.id === saved.id ? saved : n)),
            )
            toast.success(created ? 'Note pinned to your board' : 'Changes saved')
            closeEditor()
          }}
          onDeleted={(id) => {
            setNotes((prev) => (prev ?? []).filter((n) => n.id !== id))
            toast.success('Note deleted')
            closeEditor()
          }}
        />
      )}
    </div>
  )
}

function EmptyBoard({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="mx-auto mt-12 flex max-w-md flex-col items-center text-center">
      <div className="note-shadow grid size-40 rotate-3 place-items-center bg-amber-200 text-amber-900">
        <StickyNote className="size-14" strokeWidth={1.5} />
      </div>
      <h2 className="mt-10 font-hand text-4xl font-bold text-amber-50">Your board is empty</h2>
      <p className="mt-2 text-amber-100/70">Pin your first note: a reminder, an idea, a to-do list.</p>
      <button
        onClick={onCreate}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-300 px-5 py-2.5 font-semibold text-stone-900 shadow-lg shadow-black/20 transition hover:bg-amber-200"
      >
        <Plus className="size-4" strokeWidth={2.5} /> Create a note
      </button>
    </div>
  )
}
