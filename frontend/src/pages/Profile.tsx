import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, AtSign, CalendarDays, Mail, StickyNote, UserRound } from 'lucide-react'
import { api, errorMessage, type UserDetails } from '../api'
import { useToast } from '../toast'
import { TopBar } from '../components/TopBar'
import { Alert, Button, Field } from '../components/ui'
import { Spinner } from '../components/Spinner'
import { formatDate } from '../lib/notes'

export default function Profile() {
  const toast = useToast()
  const [user, setUser] = useState<UserDetails | null>(null)
  const [noteCount, setNoteCount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mail, setMail] = useState('')
  const [mailError, setMailError] = useState<string | null>(null)
  const [mailSent, setMailSent] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.details().then(setUser).catch((e) => setError(errorMessage(e)))
    api.notes().then((n) => setNoteCount(n.length)).catch(() => {})
  }, [])

  const changeMail = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMailError(null)
    try {
      const res = await api.changeMail(mail.trim())
      setMailSent(res.message)
      setMail('')
      toast.success('Check your new inbox to confirm')
    } catch (err) {
      setMailError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-dvh bg-board">
      <TopBar>
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-100/80 hover:text-amber-50">
          <ArrowLeft className="size-4" /> Back to board
        </Link>
      </TopBar>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {error ? (
          <Alert kind="error">{error}</Alert>
        ) : !user ? (
          <div className="flex justify-center py-20 text-amber-100">
            <Spinner className="size-8" />
          </div>
        ) : (
          <div className="animate-drop space-y-6">
            <section className="overflow-hidden rounded-2xl bg-paper shadow-2xl ring-1 ring-black/5">
              <div className="relative h-28 bg-board">
                <span className="note-shadow paper-sheen absolute top-5 right-8 rotate-3 bg-amber-200 px-4 py-2 font-hand text-xl font-bold text-stone-800">
                  <span className="pin absolute -top-2 left-1/2 size-4 -translate-x-1/2 bg-rose-500" />
                  That's me!
                </span>
              </div>
              <div className="px-6 pb-6 sm:px-8">
                <div className="relative -mt-10 flex items-start gap-4">
                  <span className="grid size-20 place-items-center rounded-2xl bg-stone-900 font-hand text-5xl font-bold text-amber-200 shadow-lg ring-4 ring-[var(--color-paper)]">
                    {user.firstName?.charAt(0) || user.login.charAt(0)}
                  </span>
                  <div className="pt-12">
                    <h1 className="text-xl font-bold text-stone-900">
                      {user.firstName} {user.lastName}
                    </h1>
                    <p className="text-sm text-stone-500">@{user.login}</p>
                  </div>
                </div>

                <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                  <Info icon={<UserRound className="size-4" />} label="Login" value={user.login} />
                  <Info icon={<Mail className="size-4" />} label="E-mail" value={user.mail} />
                  <Info icon={<CalendarDays className="size-4" />} label="Member since" value={formatDate(user.creationTime)} />
                  <Info
                    icon={<StickyNote className="size-4" />}
                    label="Notes"
                    value={noteCount == null ? '…' : String(noteCount)}
                  />
                </dl>
              </div>
            </section>

            <section className="rounded-2xl bg-paper p-6 shadow-2xl ring-1 ring-black/5 sm:p-8">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-stone-900">
                <AtSign className="size-5 text-amber-600" /> Change e-mail
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                We'll send a confirmation link to the new address. Your current e-mail stays active until you click it.
              </p>
              <form onSubmit={changeMail} className="mt-5 space-y-4">
                {mailSent && <Alert kind="success">{mailSent}</Alert>}
                {mailError && <Alert kind="error">{mailError}</Alert>}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <Field
                      label="New e-mail"
                      name="mail"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={mail}
                      onChange={(e) => setMail(e.target.value)}
                    />
                  </div>
                  <Button type="submit" loading={saving} disabled={!mail.trim()}>
                    Send confirmation
                  </Button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
      <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-stone-500 uppercase">
        {icon} {label}
      </dt>
      <dd className="mt-1 truncate font-medium text-stone-900">{value}</dd>
    </div>
  )
}
