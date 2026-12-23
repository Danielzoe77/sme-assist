
import { Link, useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'
import './Register.css'
import API_URL from '../api'

function Register() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            full_name: fullName.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.detail || 'Registration failed. Please try again.'
        )
      }

      navigate('/login', {
        state: {
          email: result.email,
          registered: true,
        },
      })

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to register. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="register-page">
      <div className="register-shell">

        {/* LEFT BRAND PANEL */}
        <section className="register-showcase">

          <div className="register-showcase-top">
            <Link to="/register" className="register-brand">
              <span className="register-brand-icon">S</span>
              <span>SME Assist</span>
            </Link>

            <span className="register-label">
              BUSINESS INTELLIGENCE
            </span>
          </div>

          <div className="register-showcase-content">

            <span className="register-eyebrow">
              START YOUR BUSINESS INSIGHT JOURNEY
            </span>

            <h1>
              Every business
              <span> deserves clarity.</span>
            </h1>

            <p>
              Create your account and discover a smarter
              way to understand your business financing
              situation.
            </p>

            <div className="register-visual">

              <div className="register-visual-card">

                <div className="register-visual-header">
                  <div>
                    <span>YOUR BUSINESS JOURNEY</span>
                    <h3>Start with insight.</h3>
                  </div>

                  <span className="register-visual-symbol">✦</span>
                </div>

                <div className="journey-steps">

                  <div className="journey-step">
                    <span className="journey-step-icon">01</span>
                    <div>
                      <strong>Create an account</strong>
                      <small>Set up your SME Assist profile</small>
                    </div>
                    <span className="journey-check">✓</span>
                  </div>

                  <div className="journey-line"></div>

                  <div className="journey-step">
                    <span className="journey-step-icon">02</span>
                    <div>
                      <strong>Assess your business</strong>
                      <small>Provide relevant business information</small>
                    </div>
                    <span className="journey-arrow">→</span>
                  </div>

                  <div className="journey-line"></div>

                  <div className="journey-step">
                    <span className="journey-step-icon">03</span>
                    <div>
                      <strong>Explore your results</strong>
                      <small>Understand your financing classification</small>
                    </div>
                    <span className="journey-arrow">→</span>
                  </div>

                </div>

              </div>

              <div className="register-floating-note">
                <span>✦</span>
                <div>
                  <strong>Welcome to SME Assist</strong>
                  <small>Your business insights start here.</small>
                </div>
              </div>

            </div>

          </div>

          <div className="register-showcase-footer">
            <span>SME Assist</span>
            <span>Empowering better business decisions.</span>
          </div>

        </section>


        {/* RIGHT REGISTRATION PANEL */}
        <section className="register-form-panel">

          <div className="register-form-container">

            <div className="register-mobile-brand">
              <span className="register-brand-icon">S</span>
              <span>SME Assist</span>
            </div>

            <div className="register-heading">

              <span className="register-form-eyebrow">
                GET STARTED
              </span>

              <h2>Create your account</h2>

              <p>
                Join SME Assist and start exploring
                your business financing insights.
              </p>

            </div>


            {error && (
              <div className="register-error" role="alert">
                <span>!</span>
                <p>{error}</p>
              </div>
            )}


            <form
              className="modern-register-form"
              onSubmit={handleRegister}
            >

              <div className="register-field">

                <label htmlFor="fullname">
                  Full name
                </label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">♙</span>

                  <input
                    id="fullname"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    maxLength={100}
                    required
                  />

                </div>

              </div>


              <div className="register-field">

                <label htmlFor="register-email">
                  Email address
                </label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">✉</span>

                  <input
                    id="register-email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />

                </div>

              </div>


              <div className="register-field">

                <label htmlFor="register-password">
                  Password
                </label>

                <div className="register-input-wrap">

                  <span className="register-input-icon">▣</span>

                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>

                </div>

                <small className="register-field-hint">
                  Use at least 8 characters for your password.
                </small>

              </div>


              <button
                type="submit"
                className="modern-register-button"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="register-spinner"></span>
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create your account
                    <span>→</span>
                  </>
                )}

              </button>

            </form>


            <div className="register-divider">
              <span></span>
              <small>ALREADY PART OF SME ASSIST?</small>
              <span></span>
            </div>


            <p className="modern-login-link">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </p>


            <div className="register-security-note">
              <span>▣</span>
              <p>
                Your account information is stored securely
                in the SME Assist database.
              </p>
            </div>

          </div>


          <footer className="register-panel-footer">
            <span>© {new Date().getFullYear()} SME Assist</span>
            <span>Financial Access Assessment</span>
          </footer>

        </section>

      </div>
    </main>
  )
}

export default Register
