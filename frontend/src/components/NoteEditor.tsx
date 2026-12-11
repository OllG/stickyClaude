import { useEffect, useRef, useState } from 'react'
import { Clock, PencilLine, Save, Trash2, X } from 'lucide-react'
import { api, errorMessage, type Note } from '../api'
import { useToast } from '../toast'
import { formatDateTime, noteColor } from '../lib/notes'
import { Button } from './ui'

interface Props {
  /** null = creating a new note */
  note: Note | null
  onClose: () => void
  onSaved: (note: Note, created: boolean) => void
  onDeleted: (id: number) => void
}

export function NoteEditor({ note, onClose, onSaved, onDeleted }: Props) {
  const toast = useToast()
  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)
  const color = noteColor(note?.id ?? null)

  const dirty = title !== (note?.title ?? '') || content !== (note?.content ?? '')
  const canSave = title.trim().length > 0 && dirty

  const requestClose = () => {
    if (dirty && !window.confirm('Discard unsaved changes?')) return
    onClose()
  }

  const save = async () => {
    if (!canSave || saving) return
    setSaving(true)
    try {
      const saved = note
        ? await api.updateNote(note.id, title.trim(), content)
        : await api.createNote(title.trim(), content)
      onSaved(saved, !note)
    } catch (e) {
      toast.error(errorMessage(e))
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!note) return
    setDeleting(true)
    try {
      await api.deleteNote(note.id)
      onDeleted(note.id)
    } catch (e) {
      toast.error(errorMessage(e))
      setDeleting(false)
    }
  }

  // keyboard: Esc closes, Ctrl/Cmd+S saves
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose()
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (!note) titleRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [note])

  return (
    <div
      className="animate-fade fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
      role="dialog"
      aria-modal="true"
      aria-label={note ? 'Edit note' : 'New note'}
    >
      <div
        className={`animate-pop note-shadow paper-sheen relative flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-2xl sm:rounded-md ${color.paper} ${color.ink}`}
      >
        <span
          className={`pin absolute -top-2.5 left-1/2 hidden size-6 -translate-x-1/2 sm:block ${color.pin}`}
        />
        <div className="flex items-center justify-between px-6 pt-5 sm:px-8 sm:pt-7">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase opacity-60">
            <PencilLine className="size-3.5" />
            {note ? `Note #${note.id}` : 'New note'}
          </span>
          <button
            onClick={requestClose}
            className="rounded-lg p-1.5 opacity-60 transition hover:bg-black/5 hover:opacity-100"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-6 pb-4 sm:px-8">
          <input
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            maxLength={255}
            className="w-full border-0 bg-transparent p-0 py-2 font-hand text-4xl font-bold placeholder:text-current placeholder:opacity-35 focus:ring-0 focus:outline-none"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write something…"
            maxLength={10000}
            className="lined mt-1 min-h-[16rem] w-full flex-1 resize-none border-0 bg-transparent p-0 text-base leading-8 placeholder:text-current placeholder:opacity-35 focus:ring-0 focus:outline-none sm:min-h-[22rem]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-black/10 px-6 py-4 sm:px-8">
          {note && (
            <div className="mr-auto flex flex-col text-xs opacity-60">
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" /> Created {formatDateTime(note.creationTime)}
              </span>
              {note.lastEditionTime && <span className="pl-4">Edited {formatDateTime(note.lastEditionTime)}</span>}
            </div>
          )}
          {!note && <span className="mr-auto text-xs opacity-50">Ctrl + S to save</span>}

          {note &&
            (confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Delete for good?</span>
                <Button variant="ghost" onClick={() => setConfirmDelete(false)} className="!px-3">
                  Cancel
                </Button>
                <Button variant="danger" loading={deleting} onClick={remove} className="!px-3">
                  Delete
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                onClick={() => setConfirmDelete(true)}
                icon={<Trash2 className="size-4" />}
                className="!px-3 hover:!bg-rose-500/10 hover:!text-rose-700"
              >
                Delete
              </Button>
            ))}
          {!confirmDelete && (
            <Button onClick={save} disabled={!canSave} loading={saving} icon={<Save className="size-4" />}>
              {note ? 'Save' : 'Create note'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
