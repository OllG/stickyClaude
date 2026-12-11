import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { ApiError, errorMessage } from '../api'
import { useAuth } from '../auth'
import { AuthLayout, TextLink } from '../components/AuthLayout'
import { Alert, Button, Field } from '../components/ui'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ login: '', password: '' })
  const [error, setError] = useState<{ message: string; type: number } | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await login(form.login, form.password)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/login' ? from : '/', { replace: true })
    } catch (err) {
      const type = err instanceof ApiError ? Number(err.data.errorType ?? 0) : 0
      setError({ message: errorMessage(err), type })
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to see your board."
      footer={
        <>
          New here? <TextLink to="/register">Create an account</TextLink>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <Alert kind="error">
            <p>{error.message}</p>
            {error.type === 2 && (
              <p>
                Didn't get the e-mail? <TextLink to="/resend-activation">Resend activation link</TextLink>
              </p>
            )}
          </Alert>
        )}
        <Field
          label="Login"
          name="login"
          autoComplete="username"
          autoFocus
          required
          value={form.login}
          onChange={(e) => setForm({ ...form, login: e.target.value })}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          hint={
            <TextLink to="/reset-password">
              <span className="text-xs">Forgot password?</span>
            </TextLink>
          }
        />
        <Button type="submit" loading={loading} icon={<LogIn className="size-4" />} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  )
}
