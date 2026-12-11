import { StickyNote } from 'lucide-react'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="grid size-9 place-items-center rounded-xl bg-amber-300 text-stone-900 shadow-md shadow-amber-900/20 -rotate-6">
        <StickyNote className="size-5" strokeWidth={2.25} />
      </span>
      <span className={`font-hand text-3xl leading-none font-bold ${light ? 'text-amber-50' : 'text-stone-900'}`}>
        StickyNotes
      </span>
    </span>
  )
}
