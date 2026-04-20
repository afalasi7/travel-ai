import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'

import { supabase } from '../../lib/supabase/browser-client'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setMessage(null)

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/login`,
        },
      )

      if (resetError) {
        setError(resetError.message)
        return
      }

      setMessage('Check your email for the reset link.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-card__copy">
          <p className="auth-kicker">Travel AI</p>
          <h1>Reset your password</h1>
          <p>We’ll send a reset link to the email connected to your account.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          {error ? <p className="auth-feedback auth-feedback--error">{error}</p> : null}
          {message ? <p className="auth-feedback auth-feedback--success">{message}</p> : null}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Sending link...' : 'Send reset link'}
          </button>

          <p className="auth-links">
            <Link to="/login">Back to sign in</Link>
          </p>
        </form>
      </section>
    </main>
  )
}
