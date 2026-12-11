import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from './Logo'

const DECOR = [
  { text: 'Buy milk 🥛', cls: 'bg-amber-200 left-[12%] top-[16%] -rotate-6' },
  { text: 'Call mom ☎️', cls: 'bg-rose-200 right-[14%] top-[26%] rotate-3' },
  { text: 'Ship the\nnew feature 🚀', cls: 'bg-emerald-200 left-[20%] top-[52%] rotate-2' },
  { text: 'Read 20 pages 📚', cls: 'bg-sky-200 right-[18%] bottom-[14%] -rotate-3' },
]

interface Props {
  title: string
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/** Split layout: a decorative cork board on the left, the form card on the right. */
export function AuthLayout({ title, subtitle, children, footer }: Props) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-board lg:block">
        <div className="absolute inset-x-0 top-0 p-10">
          <Link to="/">
            <Logo light />
          </Link>
        </div>
        {DECOR.map((d, i) => (
          <div
            key={i}
            className={`note-shadow paper-sheen animate-float absolute w-44 whitespace-pre-line p-5 font-hand text-2xl leading-tight text-stone-800 ${d.cls}`}
            style={{ animationDelay: `${i * 0.8}s` }}
          >
            <span className="pin absolute -top-2 left-1/2 size-[1.1rem] -translate-x-1/2 bg-rose-500" />
            {d.text}
          </div>
        ))}
        <p className="absolute inset-x-0 bottom-10 px-10 font-hand text-3xl text-amber-100/90">
          Your thoughts, pinned where you can find them.
        </p>
      </aside>

      <main className="flex items-center justify-center bg-paper bg-[radial-gradient(ellipse_at_top_right,rgb(252_211_77/0.22),transparent_55%)] px-4 py-10 sm:px-10">
        <div className="animate-pop w-full max-w-md rounded-3xl bg-white/80 p-7 shadow-xl ring-1 shadow-amber-900/10 ring-stone-900/5 sm:p-10">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-stone-600">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-stone-600">{footer}</div>}
        </div>
      </main>
    </div>
  )
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-semibold text-amber-700 underline-offset-2 hover:text-amber-800 hover:underline">
      {children}
    </Link>
  )
}
