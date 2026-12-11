import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { api, errorMessage } from '../api'
import { AuthLayout, TextLink } from '../components/AuthLayout'
import { Alert, Button, Field } from '../components/ui'

interface Props {
  title: string
  subtitle: string
  submitLabel: string
  successText: string
  send: (mail: string) => Promise<unknown>
}

/** Shared "enter your e-mail" form used for password reset and resending activation. */
function MailForm({ title, subtitle, submitLabel, successText, send }: Props) {
  const [mail, setMail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await send(mail)
      setSent(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title={title} subtitle={subtitle} footer={<TextLink to="/login">Back to sign in</TextLink>}>
      {sent ? (
        <Alert kind="success">
          {successText} <strong>{mail}</strong>.
        </Alert>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          {error && <Alert kind="error">{error}</Alert>}
          <Field
            label="E-mail"
            name="mail"
            type="email"
            autoComplete="email"
            autoFocus
            required
            value={mail}
            onChange={(e) => setMail(e.target.value)}
          />
          <Button type="submit" loading={loading} icon={<Send className="size-4" />} className="w-full">
            {submitLabel}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}

export function ResetPassword() {
  return (
    <MailForm
      title="Reset your password"
      subtitle="We'll e-mail you a link to choose a new one."
      submitLabel="Send reset link"
      successText="If everything checks out, a reset link is on its way to"
      send={api.resetPassword}
    />
  )
}

export function ResendActivation() {
  return (
    <MailForm
      title="Resend activation link"
      subtitle="Enter the e-mail you registered with."
      submitLabel="Resend link"
      successText="A fresh activation link was sent to"
      send={api.resendActivation}
    />
  )
}
