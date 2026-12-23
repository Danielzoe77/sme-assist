import '../App.css'
import './Dashboard.css'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

type UserProfile = {
  full_name: string
  email: string
}

type AssessmentRecord = {
  id?: number
  warning_level?: string
  category_name?: string
  created_at?: string
}

function Dashboard() {
  const navigate = useNavigate()

  const [user, setUser] = useState<UserProfile | null>(null)
  const [totalAssessments, setTotalAssessments] = useState(0)
  const [highWarnings, setHighWarnings] = useState(0)
  const [recentAssessments, setRecentAssessments] = useState<AssessmentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || 'there'
  const userInitial = firstName.charAt(0).toUpperCase()

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const [userResponse, historyResponse] = await Promise.all([
          fetch('http://localhost:8000/auth/me', {
            method: 'GET',
            credentials: 'include',
          }),
          fetch('http://localhost:8000/assessments', {
            method: 'GET',
            credentials: 'include',
          }),
        ])

        if (!userResponse.ok) {
          navigate('/login', { replace: true })
          return
        }

        if (!historyResponse.ok) {
          throw new Error('Unable to load your assessment history.')
        }

        const userData = await userResponse.json()
        const historyData = await historyResponse.json()

        setUser(userData)

        const assessments: AssessmentRecord[] =
          Array.isArray(historyData.assessments)
            ? historyData.assessments
            : []

        setTotalAssessments(assessments.length)

        const highCount = assessments.filter(
          (record) =>
            record.warning_level === 'High' ||
            record.warning_level === 'Very High'
        ).length

        setHighWarnings(highCount)

        setRecentAssessments(
          [...assessments]
            .sort(
              (a, b) =>
                new Date(b.created_at || 0).getTime() -
                new Date(a.created_at || 0).getTime()
            )
            .slice(0, 4)
        )
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while loading your dashboard.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [navigate])


async function handleLogout() {
  setLoggingOut(true)
  setError('')

  try {
    const response = await fetch(
      'http://localhost:8000/auth/logout',
      {
        method: 'POST',
        credentials: 'include',
      }
    )

    if (!response.ok) {
      throw new Error('Unable to log out. Please try again.')
    }

    // Clear the displayed account information
    setUser(null)
    setTotalAssessments(0)
    setHighWarnings(0)
    setRecentAssessments([])

    // Return to login
    navigate('/login', { replace: true })

  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Logout failed. Please try again.'
    )
  } finally {
    setLoggingOut(false)
  }
}


  function formatDate(date?: string) {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="dashboard-brand-icon">S</div>
          <div>
            <h2>SME Assist</h2>
            <span>Business Intelligence</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">WORKSPACE</p>

          <button
            className="dashboard-nav-item active"
            onClick={() => navigate('/dashboard')}
          >
            <span className="nav-icon">▦</span>
            Dashboard
          </button>

          <button
            className="dashboard-nav-item"
            onClick={() => navigate('/assessment')}
          >
            <span className="nav-icon">＋</span>
            New Assessment
          </button>

          <button
            className="dashboard-nav-item"
            onClick={() => navigate('/history')}
          >
            <span className="nav-icon">◷</span>
            Assessment History
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">INFORMATION</p>

          <button
            className="dashboard-nav-item"
            onClick={() => navigate('/about-model')}
          >
            <span className="nav-icon">ⓘ</span>
            About the Model
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{userInitial}</div>
            <div className="sidebar-user-info">
              <strong>{user ? firstName : 'Loading...'}</strong>
              <span>Business Owner</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <span>↪</span>
            {loggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="dashboard-breadcrumb">Workspace / Dashboard</p>
            <h1>Dashboard</h1>
          </div>

          <div className="topbar-profile">
            <div className="topbar-status">
              <span className="status-indicator" />
              Model Ready
            </div>

            <div className="topbar-avatar">{userInitial}</div>
            <span className="topbar-username">
              {user ? firstName : 'Loading...'}
            </span>
          </div>
        </header>

        <div className="dashboard-content">
          {error && <div className="dashboard-error">{error}</div>}

          <section className="dashboard-welcome">
            <div className="welcome-content">
              <span className="welcome-label">YOUR BUSINESS WORKSPACE</span>

              <h2>
                Welcome back, {firstName} <span>👋</span>
              </h2>

              <p>
                Get a clearer understanding of your business's access to
                finance. Your assessments and insights are all in one place.
              </p>

              <button
                className="dashboard-primary-button"
                onClick={() => navigate('/assessment')}
              >
                <span>＋</span>
                Start New Assessment
              </button>
            </div>

            <div className="welcome-illustration" aria-hidden="true">
              <div className="illustration-circle">
                <div className="illustration-chart">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="illustration-check">✓</div>
              </div>
              <div className="illustration-caption">
                <strong>Make informed decisions</strong>
                <span>Understand your financing challenges</span>
              </div>
            </div>
          </section>

          <section className="dashboard-stats">
            <div className="dashboard-stat-card">
              <div className="stat-card-top">
                <span>Total Assessments</span>
                <div className="stat-icon stat-blue">▦</div>
              </div>
              <h3>{loading ? '—' : totalAssessments}</h3>
              <p>Your completed assessments</p>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-card-top">
                <span>High Warning Results</span>
                <div className="stat-icon stat-orange">⚠</div>
              </div>
              <h3>{loading ? '—' : highWarnings}</h3>
              <p>High or very high warning levels</p>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-card-top">
                <span>Model Availability</span>
                <div className="stat-icon stat-green">✓</div>
              </div>
              <h3 className="stat-ready">Ready</h3>
              <p>Available for assessment</p>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-card-top">
                <span>Assessment Focus</span>
                <div className="stat-icon stat-purple">◎</div>
              </div>
              <h3 className="stat-focus">Finance</h3>
              <p>Access-to-finance obstacles</p>
            </div>
          </section>

          <section className="dashboard-grid">
            <div className="dashboard-panel assessment-panel">
              <div className="panel-title-row">
                <div>
                  <span className="panel-eyebrow">GET STARTED</span>
                  <h3>Financial Access Assessment</h3>
                  <p>
                    Understand the financing obstacles reported by your
                    business.
                  </p>
                </div>
                <div className="large-panel-icon">📊</div>
              </div>

              <div className="assessment-highlight">
                <div className="highlight-icon">✦</div>
                <div>
                  <strong>AI-assisted business assessment</strong>
                  <p>
                    Provide your business information and receive an
                    assessment of its access-to-finance obstacles.
                  </p>
                </div>
              </div>

              <button
                className="dashboard-primary-button panel-button"
                onClick={() => navigate('/assessment')}
              >
                Begin Assessment <span>→</span>
              </button>
            </div>

            <div className="dashboard-panel information-panel">
              <div className="panel-heading">
                <span className="panel-eyebrow">KNOW YOUR RESULTS</span>
                <h3>Understanding Your Assessment</h3>
              </div>

              <div className="info-list">
                <div className="info-list-item">
                  <span className="info-dot green-dot" />
                  <div>
                    <strong>No Obstacle</strong>
                    <p>No significant access-to-finance obstacle was reported.</p>
                  </div>
                </div>

                <div className="info-list-item">
                  <span className="info-dot orange-dot" />
                  <div>
                    <strong>Major or Very Severe Obstacle</strong>
                    <p>Significant financing challenges were reported.</p>
                  </div>
                </div>
              </div>

              <button
                className="text-link-button"
                onClick={() => navigate('/about-model')}
              >
                Learn about the model →
              </button>
            </div>
          </section>

          <section className="dashboard-panel recent-panel">
            <div className="recent-heading">
              <div>
                <span className="panel-eyebrow">YOUR ACTIVITY</span>
                <h3>Recent Assessments</h3>
              </div>

              <button
                className="text-link-button"
                onClick={() => navigate('/history')}
              >
                View all →
              </button>
            </div>

            {loading ? (
              <div className="empty-assessments">
                <div className="dashboard-loader" />
                <p>Loading your assessments...</p>
              </div>
            ) : recentAssessments.length > 0 ? (
              <div className="recent-list">
                {recentAssessments.map((record, index) => (
                  <div
                    className="recent-item"
                    key={record.id ?? `${record.created_at}-${index}`}
                  >
                    <div className="recent-item-icon">▦</div>

                    <div className="recent-item-details">
                      <strong>Financial Access Assessment</strong>
                      <span>
                        {record.category_name || 'Assessment completed'}
                        {' · '}
                        {formatDate(record.created_at)}
                      </span>
                    </div>

                    <span
                      className={`warning-badge ${
                        record.warning_level === 'High' ||
                        record.warning_level === 'Very High'
                          ? 'warning-high'
                          : 'warning-normal'
                      }`}
                    >
                      {record.warning_level || 'Completed'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-assessments">
                <div className="empty-icon">▦</div>
                <strong>Your workspace is ready</strong>
                <p>
                  You have not completed an assessment yet. Your personal
                  assessment activity will appear here.
                </p>
                <button
                  className="text-link-button"
                  onClick={() => navigate('/assessment')}
                >
                  Create your first assessment →
                </button>
              </div>
            )}
          </section>

          <section className="dashboard-notice">
            <div className="notice-symbol">i</div>
            <div>
              <strong>Important Research Note</strong>
              <p>
                SME Assist classifies reported access-to-finance obstacles.
                Its results do not guarantee loan approval, determine
                creditworthiness, or predict verified business failure.
              </p>
            </div>
          </section>

          <footer className="dashboard-footer">
            SME Assist · AI-powered financial access assessment
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Dashboard