
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'
import './Login.css'
import API_URL from "../api";

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const registeredEmail = location.state?.email || ''
  const registrationSuccess = location.state?.registered || false

  const [email, setEmail] = useState(registeredEmail)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.detail || 'Login failed. Please check your details.'
        )
      }

      navigate('/dashboard')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to log in. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-shell">

        {/* LEFT BRAND PANEL */}
        <section className="login-showcase">
          <div className="showcase-top">
            <Link to="/login" className="login-brand">
              <span className="login-brand-icon">S</span>
              <span>SME Assist</span>
            </Link>

            <span className="showcase-label">
              BUSINESS INTELLIGENCE
            </span>
          </div>

          <div className="showcase-content">
            <span className="showcase-eyebrow">
              YOUR BUSINESS. BETTER INSIGHTS.
            </span>

            <h1>
              Understand your
              <span> financial position.</span>
            </h1>

            <p>
              Make more informed business decisions with
              insights into your access-to-finance situation.
              Your business journey starts here.
            </p>

            <div className="showcase-visual">
              <div className="visual-card visual-card-main">
                <div className="visual-card-heading">
                  <div>
                    <span className="visual-caption">BUSINESS INSIGHT</span>
                    <h3>Financial Overview</h3>
                  </div>
                  <span className="visual-icon">↗</span>
                </div>

                <div className="visual-chart">
                  <div className="chart-line chart-line-one"></div>
                  <div className="chart-line chart-line-two"></div>
                  <div className="chart-line chart-line-three"></div>
                  <div className="chart-bars">
                    <span style={{ height: '35%' }}></span>
                    <span style={{ height: '55%' }}></span>
                    <span style={{ height: '43%' }}></span>
                    <span style={{ height: '75%' }}></span>
                    <span style={{ height: '60%' }}></span>
                    <span style={{ height: '90%' }}></span>
                    <span style={{ height: '70%' }}></span>
                  </div>
                </div>

                <div className="visual-card-footer">
                  <span>Business insights</span>
                  <span className="visual-status">
                    <i></i> Assessment tools
                  </span>
                </div>
              </div>

              <div className="floating-note">
                <span className="floating-note-icon">✓</span>
                <div>
                  <strong>Stay informed</strong>
                  <small>Understand financing obstacles</small>
                </div>
              </div>
            </div>
          </div>

          <div className="showcase-footer">
            <span>SME Assist</span>
            <span>Empowering better business decisions.</span>
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="login-form-panel">
          <div className="login-form-container">

            <div className="login-mobile-brand">
              <span className="login-brand-icon">S</span>
              <span>SME Assist</span>
            </div>

            <div className="login-heading">
              <span className="form-eyebrow">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p>
                Enter your details below to continue to your workspace.
              </p>
            </div>

            {registrationSuccess && (
              <div className="login-success">
                <span className="message-icon">✓</span>
                <div>
                  <strong>Account created successfully</strong>
                  <p>You can now sign in with your registered details.</p>
                </div>
              </div>
            )}

            {error && (
              <div className="login-error">
                <span>!</span>
                <p>{error}</p>
              </div>
            )}

            <form className="modern-login-form" onSubmit={handleLogin}>
              <div className="modern-field">
                <label htmlFor="email">Email address</label>
                <div className="modern-input-wrap">
                  <span className="input-icon">✉</span>
                  <input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="modern-field">
                <div className="password-label-row">
                  <label htmlFor="password">Password</label>
                </div>

                <div className="modern-input-wrap">
                  <span className="input-icon">▣</span>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="modern-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="modern-login-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="login-spinner"></span>
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign in to workspace
                    <span>→</span>
                  </>
                )}
              </button>
            </form>

            <div className="login-divider">
              <span></span>
              <small>NEW TO SME ASSIST?</small>
              <span></span>
            </div>

            <p className="modern-register-link">
              Don't have an account?
              <Link to="/register"> Create an account</Link>
            </p>

            <div className="login-security-note">
              <span>▣</span>
              <p>
                Your account and business information are protected
                by secure authentication.
              </p>
            </div>
          </div>

          <footer className="login-panel-footer">
            <span>© {new Date().getFullYear()} SME Assist</span>
            <span>Financial Access Assessment</span>
          </footer>
        </section>
      </div>
    </main>
  )
}

export default Login
