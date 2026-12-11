import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, KeyRound, XCircle } from 'lucide-react'
import { api, errorMessage } from '../api'
import { useAuth } from '../auth'
import { useToast } from '../toast'
import { AuthLayout, TextLink } from '../components/AuthLayout'
import { Alert, Button, Field } from '../components/ui'
import { Spinner } from '../components/Spinner'

type Status = { state: 'loading' } | { state: 'ok' } | { state: 'error'; message: string }

/** Runs a token action once on mount (activation / mail confirmation links). */
function useTokenAction(action: (login: string, token: string) => Promise<unknown>) {
  const [params] = useSearchParams()
  const [status, setStatus] = useState<Status>({ state: 'loading' })
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return // StrictMode double-invokes effects; tokens are single-use
    ran.current = true
    const login = params.get('login')
    const token = params.get('token')
    if (!login || !token) {
      setStatus({ state: 'error', message: 'This link is incomplete.' })
      return
    }
    action(login, token)
      .then(() => setStatus({ state: 'ok' }))
      .catch((e) => setStatus({ state: 'error', message: errorMessage(e) }))
  }, [action, params])

  return status
}

function StatusCard({ status, okTitle, okText, cta }: { status: Status; okTitle: string; okText: string; cta: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-stone-200">
      {status.state === 'loading' && (
        <>
          <Spinner className="size-8 text-amber-600" />
          <p className="mt-4 text-stone-600">Checking your link…</p>
        </>
      )}
      {status.state === 'ok' && (
        <>
          <CheckCircle2 className="size-14 text-emerald-500" />
          <p className="mt-4 text-lg font-semibold text-stone-900">{okTitle}</p>
          <p className="mt-1 text-sm text-stone-600">{okText}</p>
          <div className="mt-6">{cta}</div>
        </>
      )}
      {status.state === 'error' && (
        <>
          <XCircle className="size-14 text-rose-500" />
          <p className="mt-4 text-lg font-semibold text-stone-900">This link didn't work</p>
          <p className="mt-1 text-sm text-stone-600">{status.message}</p>
          <p className="mt-1 text-sm text-stone-500">It may have expired or already been used.</p>
        </>
      )}
    </div>
  )
}

export function Activate() {
  const status = useTokenAction(api.activate)
  return (
    <AuthLayout title="Account activation" footer={<TextLink to="/login">Go to sign in</TextLink>}>
      <StatusCard
        status={status}
        okTitle="You're all set!"
        okText="Your account is active. Sign in to start pinning notes."
        cta={<TextLink to="/login">Sign in →</TextLink>}
      />
    </AuthLayout>
  )
}

export function ConfirmMail() {
  const status = useTokenAction(api.confirmMail)
  const { user } = useAuth()
  return (
    <AuthLayout title="E-mail change" footer={<TextLink to={user ? '/profile' : '/login'}>Continue</TextLink>}>
      <StatusCard
        status={status}
        okTitle="E-mail updated"
        okText="Your new address is now active."
        cta={<TextLink to={user ? '/profile' : '/login'}>{user ? 'Back to profile →' : 'Sign in →'}</TextLink>}
      />
    </AuthLayout>
  )
}

export function NewPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const login = params.get('login') ?? ''
  const token = params.get('token') ?? ''
  const [valid, setValid] = useState<boolean | null>(null)
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!login || !token) return setValid(false)
    api
      .checkResetToken(login, token)
      .then(() => setValid(true))
      .catch(() => setValid(false))
  }, [login, token])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (form.password.length < 6) return setError('Password must have at least 6 characters')
    if (form.password !== form.confirm) return setError('Passwords do not match')
    setLoading(true)
    setError(null)
    try {
      await api.setNewPassword(login, token, form.password)
      toast.success('Password changed. You can sign in now.')
      navigate('/login')
    } catch (err) {
      setError(errorMessage(err))
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle={valid ? <>For account <strong>{login}</strong></> : undefined}
      footer={<TextLink to="/login">Back to sign in</TextLink>}
    >
      {valid === null ? (
        <div className="flex justify-center py-8">
          <Spinner className="size-8 text-amber-600" />
        </div>
      ) : !valid ? (
        <Alert kind="error">
          <p>This password reset link is invalid or has expired.</p>
          <p>
            <TextLink to="/reset-password">Request a new one</TextLink>
          </p>
        </Alert>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          {error && <Alert kind="error">{error}</Alert>}
          <Field
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            autoFocus
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <Field
            label="Confirm new password"
            name="confirm"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
          />
          <Button type="submit" loading={loading} icon={<KeyRound className="size-4" />} className="w-full">
            Set new password
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
