import { useState, type FormEvent } from 'react'
import { MailCheck, UserPlus } from 'lucide-react'
import { api, ApiError, errorMessage, type Registration } from '../api'
import { AuthLayout, TextLink } from '../components/AuthLayout'
import { Alert, Button, Field } from '../components/ui'

const EMPTY: Registration = { login: '', password: '', confPassword: '', mail: '', firstName: '', lastName: '' }

export default function Register() {
  const [form, setForm] = useState<Registration>(EMPTY)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const bind = (name: keyof Registration) => ({
    name,
    value: form[name],
    error: fieldErrors[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [name]: e.target.value })
      if (fieldErrors[name]) setFieldErrors({ ...fieldErrors, [name]: '' })
    },
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setFieldErrors({})
    try {
      const res = await api.register(form)
      setDone(res.message)
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) setFieldErrors(err.fieldErrors)
      else setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <AuthLayout title="Check your inbox" footer={<TextLink to="/login">Back to sign in</TextLink>}>
        <div className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-stone-200">
          <span className="grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <MailCheck className="size-7" />
          </span>
          <p className="mt-4 text-stone-700">{done}</p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute."
      footer={
        <>
          Already have an account? <TextLink to="/login">Sign in</TextLink>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Alert kind="error">{error}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" autoComplete="given-name" {...bind('firstName')} />
          <Field label="Last name" autoComplete="family-name" {...bind('lastName')} />
        </div>
        <Field label="Login" autoComplete="username" {...bind('login')} />
        <Field label="E-mail" type="email" autoComplete="email" {...bind('mail')} />
        <Field label="Password" type="password" autoComplete="new-password" {...bind('password')} />
        <Field label="Confirm password" type="password" autoComplete="new-password" {...bind('confPassword')} />
        <Button type="submit" loading={loading} icon={<UserPlus className="size-4" />} className="w-full !mt-6">
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
