
import { useNavigate, useLocation } from 'react-router-dom'
import { generateReport } from '../utils/generateReport'
import './Results.css'

interface AssessmentResult {
  businessName?: string
  businessSize?: string
  businessAge?: number | string
  predicted_category: number
  category_name: string
  warning_level: string
  interpretation?: string
  assessment_id?: number
  created_at?: string
}

function Results() {
  const navigate = useNavigate()
  const location = useLocation()

  const prediction = location.state as AssessmentResult | null

  const category = Number(prediction?.predicted_category)

  const explanations: Record<number, string> = {
    0: 'Your business has been classified as having no reported access-to-finance obstacle. Based on the information provided, access to finance was not identified as a significant constraint by the model.',
    1: 'Your business has been classified as having a minor access-to-finance obstacle. Accessing finance may present some difficulties, but the reported constraint is relatively low.',
    2: 'Your business has been classified as having a moderate access-to-finance obstacle. Obtaining suitable financing may be a noticeable challenge for your business.',
    3: 'Your business has been classified as having a major access-to-finance obstacle. Accessing the financing your business needs may be a significant challenge that deserves attention.',
    4: 'Your business has been classified as having a very severe access-to-finance obstacle. This indicates a high level of reported financing constraint according to the model.'
  }

  const recommendations = [
    {
      number: '01',
      title: 'Review your cash flow',
      description:
        'Review your business income, expenses and cash flow to understand your current financial position.'
    },
    {
      number: '02',
      title: 'Maintain proper financial records',
      description:
        'Keep accurate financial statements, sales records and business transaction records.'
    },
    {
      number: '03',
      title: 'Define your funding needs',
      description:
        'Identify how much funding your business needs and clearly explain how the funds will be used.'
    },
    {
      number: '04',
      title: 'Explore financing options',
      description:
        'Consider suitable options from banks, microfinance institutions and other legitimate financial providers.'
    },
    {
      number: '05',
      title: 'Compare financing terms',
      description:
        'Compare interest rates, repayment periods, collateral requirements and other loan conditions.'
    },
    {
      number: '06',
      title: 'Strengthen your financial position',
      description:
        'Where possible, improve your financial records and repayment capacity before applying for external financing.'
    }
  ]

  const handleDownload = () => {
    if (prediction) {
      generateReport({
        businessName: prediction.businessName || 'Not provided',
        businessSize: prediction.businessSize || 'Not provided',
        category_name: prediction.category_name,
        warning_level: prediction.warning_level,
        interpretation:
          prediction.interpretation ||
          explanations[category] ||
          'The assessment result is unavailable.',
        assessmentDate: prediction.created_at
      })
    }
  }

  if (!prediction) {
    return (
      <div className="results-page">
        <div className="results-empty">
          <div className="empty-icon">!</div>
          <h2>No assessment result found</h2>
          <p>
            Complete a new assessment to view your business
            access-to-finance results.
          </p>
          <button onClick={() => navigate('/assessment')}>
            Start New Assessment
          </button>
        </div>
      </div>
    )
  }

  const warningClass =
    category >= 3 ? 'warning-high' :
    category === 2 ? 'warning-moderate' :
    'warning-low'

  return (
    <div className="results-page">
      <div className="results-container">

        {/* Header */}
        <div className="results-header">
          <div>
            <span className="results-eyebrow">
              SME ASSIST / ASSESSMENT REPORT
            </span>
            <h1>Assessment Results</h1>
            <p>
              Your business access-to-finance assessment is ready.
              Review your result and recommended next steps below.
            </p>
          </div>

          <div className="results-header-icon">
            <span>✓</span>
          </div>
        </div>

        {/* Result Overview */}
        <div className="result-overview">
          <div className="overview-heading">
            <div>
              <span className="section-eyebrow">ASSESSMENT OUTCOME</span>
              <h2>Your financial constraint report</h2>
            </div>
            <span className="completed-label">
              <span className="completed-dot"></span>
              Completed
            </span>
          </div>

          <div className="result-main-card">
            <div className="result-main-content">
              <span className="result-label">PREDICTED CATEGORY</span>
              <h2>{prediction.category_name || 'Not available'}</h2>

              <span className={`warning-level ${warningClass}`}>
                {prediction.warning_level || 'Not available'} Warning
              </span>

              <p>
                {prediction.interpretation ||
                  explanations[category] ||
                  'The assessment result is unavailable.'}
              </p>
            </div>

            <div className="result-score-icon">
              <span>!</span>
            </div>
          </div>
        </div>

        {/* Business Information */}
        <section className="result-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">BUSINESS PROFILE</span>
              <h3>Business Information</h3>
            </div>
          </div>

          <div className="business-info-grid">
            <div className="business-info-card">
              <span className="info-icon">B</span>
              <div>
                <span className="info-label">Business Name</span>
                <strong>{prediction.businessName || 'Not provided'}</strong>
              </div>
            </div>

            <div className="business-info-card">
              <span className="info-icon">S</span>
              <div>
                <span className="info-label">Business Size</span>
                <strong>{prediction.businessSize || 'Not provided'}</strong>
              </div>
            </div>

            <div className="business-info-card">
              <span className="info-icon">A</span>
              <div>
                <span className="info-label">Business Age</span>
                <strong>
                  {prediction.businessAge !== undefined &&
                  prediction.businessAge !== ''
                    ? `${prediction.businessAge} years`
                    : 'Not provided'}
                </strong>
              </div>
            </div>

            <div className="business-info-card">
              <span className="info-icon">#</span>
              <div>
                <span className="info-label">Assessment ID</span>
                <strong>
                  {prediction.assessment_id ?? 'Not available'}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* Explanation */}
        <section className="result-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">UNDERSTANDING YOUR RESULT</span>
              <h3>What does this mean?</h3>
            </div>
          </div>

          <div className="explanation-card">
            <div className="explanation-icon">i</div>
            <div>
              <h4>About your classification</h4>
              <p>
                {explanations[category] ||
                  'The model returned a classification that could not be explained.'}
              </p>
              <p>
                This result does not mean that your business has failed
                or that a financial institution will automatically
                reject your loan application.
              </p>
            </div>
          </div>
        </section>

        {/* Recommendations */}
        <section className="result-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">RECOMMENDED NEXT STEPS</span>
              <h3>What can you do?</h3>
              <p>Practical steps to help strengthen your business finances.</p>
            </div>
          </div>

          <div className="recommendations-grid">
            {recommendations.map((item) => (
              <div className="recommendation-card" key={item.number}>
                <span className="recommendation-number">
                  {item.number}
                </span>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Research Note */}
        <section className="result-note">
          <div className="research-icon">i</div>
          <div>
            <h3>Important Research Note</h3>
            <p>
              SME Assist classifies reported access-to-finance
              obstacles using information supplied about your business
              and patterns learned from its training dataset.
            </p>
            <p>
              It is not a verified prediction of business failure,
              a creditworthiness assessment or a loan approval system.
              Financial institutions make their own independent
              lending decisions.
            </p>
            <p>
              Treat this classification as an indication for further
              business financial review, not a guarantee of a
              particular outcome.
            </p>
          </div>
        </section>

        {/* Actions */}
        <div className="results-actions">
          <button
            className="results-primary-button"
            onClick={handleDownload}
          >
            <span>↓</span>
            Download PDF Report
          </button>

          <button
            className="results-secondary-button"
            onClick={() => navigate('/assessment')}
          >
            New Assessment
          </button>

          <button
            className="results-text-button"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard →
          </button>
        </div>

      </div>
    </div>
  )
}

export default Results
