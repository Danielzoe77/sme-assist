import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

function VerifyEmail() {
  const navigate = useNavigate()
  const location = useLocation()

  const email = location.state?.email || ''

  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:8000/auth/verify-email',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            code,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Verification failed.')
      }

      setMessage(result.message)

      setTimeout(() => {
        navigate('/login', {
          state: {
            email,
            verified: true,
          },
        })
      }, 1500)

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to verify email.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setError('')
    setMessage('')
    setResending(true)

    try {
      const response = await fetch(
        'http://localhost:8000/auth/resend-verification',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to resend code.')
      }

      setMessage(result.message)
      setCode('')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to resend verification code.'
      )
    } finally {
      setResending(false)
    }
  }

  if (!email) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Verification session unavailable</h1>
          <p>Please register or request a new verification session.</p>
          <Link to="/register">Go to registration</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="brand-icon">S</div>
          <span>SME Assist</span>
        </div>

        <h1>Verify your email</h1>

        <p className="auth-subtitle">
          We have sent a six-digit verification code to:
        </p>

        <p style={{ fontWeight: 600, marginBottom: '20px' }}>
          {email}
        </p>

        <form onSubmit={handleVerify}>

          <label htmlFor="verification-code">
            Verification Code
          </label>

          <input
            id="verification-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Enter 6-digit code"
            maxLength={6}
            pattern="[0-9]{6}"
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
            }
            required
          />

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p style={{ color: 'green', marginTop: '12px' }}>
              {message}
            </p>
          )}

          <button
            type="submit"
            className="auth-button"
            disabled={loading || code.length !== 6}
          >
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>

        </form>

        <p style={{ marginTop: '20px', textAlign: 'center' }}>
          Didn't receive the code?
        </p>

        <button
          type="button"
          className="secondary-button"
          onClick={handleResend}
          disabled={resending}
        >
          {resending ? 'Sending...' : 'Resend Verification Code'}
        </button>

        <p className="auth-switch">
          Already verified? <Link to="/login">Sign in</Link>
        </p>

        <p className="auth-footer">
          SME Assist · Financial Access Assessment
        </p>

      </div>
    </div>
  )
}

export default VerifyEmail