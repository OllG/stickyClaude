import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, LayoutGrid, LogOut, StickyNote, UserRound } from 'lucide-react'
import { useAuth } from '../auth'
import { Logo } from './Logo'

export function TopBar({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-amber-100/10 bg-stone-950/60 shadow-lg shadow-black/20 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <Link to="/" className="shrink-0">
          <span className="hidden sm:inline">
            <Logo light />
          </span>
          <span className="sm:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-amber-300 text-stone-900 -rotate-6">
              <StickyNote className="size-5" strokeWidth={2.25} />
            </span>
          </span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">{children}</div>
        <UserMenu />
      </div>
    </header>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  if (!user) return null
  const initial = user.login.charAt(0).toUpperCase()

  const item = 'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-stone-700 hover:bg-stone-100'

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-amber-50 transition hover:bg-white/10"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-sm font-bold text-stone-900">
          {initial}
        </span>
        <span className="hidden text-sm font-medium md:inline">{user.login}</span>
        <ChevronDown className="size-4 opacity-70" />
      </button>
      {open && (
        <div
          role="menu"
          className="animate-pop absolute right-0 mt-2 w-48 origin-top-right rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-stone-900/10"
        >
          <Link to="/" className={item} onClick={() => setOpen(false)}>
            <LayoutGrid className="size-4" /> My board
          </Link>
          <Link to="/profile" className={item} onClick={() => setOpen(false)}>
            <UserRound className="size-4" /> Profile
          </Link>
          <div className="my-1 h-px bg-stone-100" />
          <button
            className={`${item} text-rose-600 hover:bg-rose-50`}
            onClick={async () => {
              await logout()
              navigate('/login')
            }}
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}
