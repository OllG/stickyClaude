import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Note } from '../api'
import { NewNoteTile, NotePaper } from './NoteCard'

interface Props {
  notes: Note[]
  onReorder: (ordered: Note[]) => void
}

/**
 * Board for the "custom order" mode: notes sit in an equal-height grid (reading order
 * left-to-right) and can be dragged with the mouse, by long-press on touch screens,
 * or with the keyboard (focus a note, Space to pick up, arrows to move, Space to drop).
 * A plain click (or Enter) still opens the note.
 */
export function SortableBoard({ notes, onReorder }: Props) {
  const [activeId, setActiveId] = useState<number | null>(null)
  const justDragged = useRef(false)

  const sensors = useSensors(
    // a few pixels of movement before a drag starts, so clicks still open notes
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // long-press on touch so the page can still scroll
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Enter must keep opening the note, so only Space picks up / drops
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  )

  const onDragStart = (e: DragStartEvent) => {
    setActiveId(Number(e.active.id))
    justDragged.current = true
  }

  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null)
    // swallow the click that some browsers fire right after the drop
    setTimeout(() => (justDragged.current = false), 0)
    const { active, over } = e
    if (!over || active.id === over.id) return
    const from = notes.findIndex((n) => n.id === active.id)
    const to = notes.findIndex((n) => n.id === over.id)
    onReorder(arrayMove(notes, from, to))
  }

  const active = activeId != null ? notes.find((n) => n.id === activeId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActiveId(null)
        justDragged.current = false
      }}
      accessibility={{
        screenReaderInstructions: {
          draggable: 'Press Space to pick up the note, use the arrow keys to move it, Space again to drop, Escape to cancel. Press Enter to open it.',
        },
      }}
    >
      <SortableContext items={notes.map((n) => n.id)} strategy={rectSortingStrategy}>
        <div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          onClickCapture={(e) => {
            if (justDragged.current) {
              e.preventDefault()
              e.stopPropagation()
            }
          }}
        >
          {notes.map((n, i) => (
            <SortableNote key={n.id} note={n} index={i} />
          ))}
          <NewNoteTile />
        </div>
      </SortableContext>
      <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.1)' }}>
        {active && <NotePaper note={active} fill lifted />}
      </DragOverlay>
    </DndContext>
  )
}

function SortableNote({ note, index }: { note: Note; index: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: note.id })

  return (
    <Link
      ref={setNodeRef}
      to={`/notes/${note.id}`}
      {...attributes}
      {...listeners}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group block touch-manipulation focus:outline-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {isDragging ? (
        // empty slot showing where the note will land
        <div className="h-full min-h-40 rounded-sm border-2 border-dashed border-amber-200/50 bg-amber-50/5" />
      ) : (
        <NotePaper note={note} index={index} fill />
      )}
    </Link>
  )
}
