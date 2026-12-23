
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'
import './Dashboard.css'
import './History.css'
import { generateReport } from '../utils/generateReport'

interface UserProfile {
  id: number
  full_name: string
  email: string
}

interface AssessmentRecord {
  id: number
  assessmentDate: string
  businessName: string
  businessSize: string
  category_name: string
  warning_level: string
  interpretation: string
  predicted_category: number
}

interface AssessmentApiRecord {
  id: number
  predicted_category: number
  category_name: string
  warning_level: string
  interpretation: string
  business_size: string
  created_at: string
}

function History() {
  const navigate = useNavigate()

  const [user, setUser] = useState<UserProfile | null>(null)
  const [history, setHistory] = useState<AssessmentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const firstName =
    user?.full_name?.trim().split(/\s+/)[0] || 'there'

  const userInitial = firstName.charAt(0).toUpperCase()

  useEffect(() => {
    let active = true

    async function fetchHistory() {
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

        if (!active) return

        if (
          userResponse.status === 401 ||
          historyResponse.status === 401
        ) {
          navigate('/login', { replace: true })
          return
        }

        if (!userResponse.ok) {
          throw new Error('Unable to load your account information.')
        }

        if (!historyResponse.ok) {
          throw new Error('Unable to load your assessment history.')
        }

        const userData: UserProfile = await userResponse.json()
        const historyData = await historyResponse.json()

        if (!active) return

        setUser(userData)

        const records: AssessmentApiRecord[] =
          Array.isArray(historyData.assessments)
            ? historyData.assessments
            : []

        const formattedHistory: AssessmentRecord[] =
          records.map((record) => ({
            id: record.id,
            assessmentDate: record.created_at,
            businessName: 'My Business',
            businessSize: record.business_size,
            category_name: record.category_name,
            warning_level: record.warning_level,
            interpretation: record.interpretation,
            predicted_category: record.predicted_category,
          }))

        setHistory(formattedHistory)

      } catch (err) {
        if (!active) return

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while loading your history.'
        )
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchHistory()

    return () => {
      active = false
    }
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

      setUser(null)
      setHistory([])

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

  function formatDate(date: string) {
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

  const highWarnings = history.filter(
    (record) =>
      record.warning_level === 'High' ||
      record.warning_level === 'Very High'
  ).length

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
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
            className="dashboard-nav-item"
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

          <button className="dashboard-nav-item active">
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

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        <header className="dashboard-topbar">
          <div>
            <p className="dashboard-breadcrumb">
              Workspace / Assessment History
            </p>
            <h1>Assessment History</h1>
          </div>

          <div className="topbar-profile">
            <div className="topbar-avatar">{userInitial}</div>
            <span className="topbar-username">
              {user ? firstName : 'Loading...'}
            </span>
          </div>
        </header>

        <div className="dashboard-content history-content">

          {/* PAGE INTRODUCTION */}
          <section className="history-welcome">
            <div>
              <span className="panel-eyebrow">YOUR BUSINESS ACTIVITY</span>

              <h2>Your Assessment History</h2>

              <p>
                Review your previous access-to-finance assessments,
                understand their results and download your reports.
              </p>
            </div>

            <button
              className="dashboard-primary-button"
              onClick={() => navigate('/assessment')}
            >
              <span>＋</span>
              New Assessment
            </button>
          </section>

          {/* SUMMARY CARDS */}
          <section className="dashboard-stats history-stats">

            <div className="dashboard-stat-card">
              <div className="stat-card-top">
                <span>Total Assessments</span>
                <div className="stat-icon stat-blue">▦</div>
              </div>

              <h3>{loading ? '—' : history.length}</h3>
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
                <span>Business Profile</span>
                <div className="stat-icon stat-purple">◎</div>
              </div>

              <h3 className="history-profile-name">
                {loading ? '—' : firstName}
              </h3>
              <p>Your personal assessment workspace</p>
            </div>

          </section>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          {/* ASSESSMENT LIST */}
          <section className="dashboard-panel history-list-panel">

            <div className="recent-heading">
              <div>
                <span className="panel-eyebrow">ASSESSMENT RECORDS</span>
                <h3>Previous Assessments</h3>
                <p>
                  Your saved business assessment results.
                </p>
              </div>

              <span className="history-record-count">
                {loading ? 'Loading...' : `${history.length} records`}
              </span>
            </div>

            {loading ? (
              <div className="history-empty-state">
                <div className="dashboard-loader" />
                <p>Loading your assessment history...</p>
              </div>
            ) : error ? (
              <div className="history-empty-state">
                <div className="history-empty-icon">!</div>
                <strong>Unable to load your records</strong>
                <p>Please check your connection and try again.</p>

                <button
                  className="text-link-button"
                  onClick={() => window.location.reload()}
                >
                  Try again →
                </button>
              </div>
            ) : history.length === 0 ? (
              <div className="history-empty-state">
                <div className="history-empty-icon">▦</div>

                <strong>No assessment history yet</strong>

                <p>
                  You have not completed an assessment.
                  Your personal assessment records will appear here
                  after your first submission.
                </p>

                <button
                  className="dashboard-primary-button"
                  onClick={() => navigate('/assessment')}
                >
                  Start Your First Assessment
                  <span>→</span>
                </button>
              </div>
            ) : (
              <div className="history-record-list">

                {history.map((record) => (
                  <article
                    className="history-record-card"
                    key={record.id}
                  >

                    <div className="history-record-top">

                      <div className="history-record-title">
                        <div className="history-record-icon">
                          ▦
                        </div>

                        <div>
                          <h3>Financial Access Assessment</h3>

                          <span>
                            {formatDate(record.assessmentDate)}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`warning-badge ${
                          record.warning_level === 'High' ||
                          record.warning_level === 'Very High'
                            ? 'warning-high'
                            : 'warning-normal'
                        }`}
                      >
                        {record.warning_level}
                      </span>

                    </div>

                    <div className="history-record-details">

                      <div>
                        <span>Business size</span>
                        <strong>{record.businessSize}</strong>
                      </div>

                      <div>
                        <span>Assessment category</span>
                        <strong>{record.category_name}</strong>
                      </div>

                      <div>
                        <span>Warning level</span>
                        <strong>{record.warning_level}</strong>
                      </div>

                    </div>

                    <p className="history-interpretation">
                      {record.interpretation}
                    </p>

                    <div className="history-record-actions">

                      <button
                        className="history-view-button"
                        onClick={() =>
                          navigate('/results', {
                            state: record,
                          })
                        }
                      >
                        View Full Report
                        <span>→</span>
                      </button>

                      <button
                        className="history-download-button"
                        onClick={() => generateReport(record)}
                      >
                        <span>↓</span>
                        Download PDF
                      </button>

                    </div>

                  </article>
                ))}

              </div>
            )}

          </section>

          {/* RESEARCH NOTE */}
          <section className="dashboard-notice">
            <div className="notice-symbol">i</div>

            <div>
              <strong>Important Research Note</strong>

              <p>
                SME Assist classifies reported access-to-finance
                obstacles. Its results do not guarantee loan approval,
                determine creditworthiness or predict verified
                business failure.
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

export default History
