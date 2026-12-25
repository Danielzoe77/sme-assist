
import { useNavigate } from 'react-router-dom'
import './AboutModel.css'

function AboutModel() {
  const navigate = useNavigate()

  const classifications = [
    {
      number: '00',
      title: 'No Obstacle',
      description: 'Access to finance is not classified as an obstacle.',
      level: 'Minimal constraint',
      color: 'level-zero',
    },
    {
      number: '01',
      title: 'Minor Obstacle',
      description: 'A relatively low financing constraint is indicated.',
      level: 'Low constraint',
      color: 'level-one',
    },
    {
      number: '02',
      title: 'Moderate Obstacle',
      description: 'A noticeable financing constraint is indicated.',
      level: 'Moderate constraint',
      color: 'level-two',
    },
    {
      number: '03',
      title: 'Major Obstacle',
      description: 'A significant financing constraint is indicated.',
      level: 'High constraint',
      color: 'level-three',
    },
    {
      number: '04',
      title: 'Very Severe Obstacle',
      description: 'A very high financing constraint is indicated.',
      level: 'Very high constraint',
      color: 'level-four',
    },
  ]

  const features = [
    {
      icon: '🏢',
      title: 'Business Profile',
      description:
        'Business size, age and changes in employee numbers help describe the business.',
    },
    {
      icon: '📊',
      title: 'Business Performance',
      description:
        'Annual sales and export sales share provide information about business activity.',
    },
    {
      icon: '🏦',
      title: 'Financing Sources',
      description:
        'The model considers bank financing, non-bank financing and supplier credit.',
    },
    {
      icon: '💰',
      title: 'Internal Financing',
      description:
        'The model considers the use of internal funds and dependence on internal financing.',
    },
  ]

  return (
    <div className="about-page">

      {/* HERO SECTION */}
      <section className="about-hero">

        <div className="about-hero-top">
          <span className="about-eyebrow">
            <span className="eyebrow-dot"></span>
            INSIDE SME ASSIST
          </span>

          <button
            className="about-back-button"
            onClick={() => navigate('/dashboard')}
          >
            ← Dashboard
          </button>
        </div>

        <div className="about-hero-content">

          <div className="about-hero-text">
            <span className="about-small-label">
              INTELLIGENCE FOR SMALL BUSINESSES
            </span>

            <h1>
              Understand your
              <span> business financing.</span>
              <br />
              Make informed moves.
            </h1>

            <p>
              Discover how SME Assist uses machine learning
              to classify reported access-to-finance obstacles
              and help business owners better understand their
              financing situation.
            </p>

            <div className="about-hero-actions">
              <button
                className="about-primary-button"
                onClick={() => navigate('/assessment')}
              >
                Explore Your Assessment <span>↗</span>
              </button>

              <button
                className="about-text-button"
                onClick={() =>
                  document.getElementById('how-it-works')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
              >
                Discover how it works ↓
              </button>
            </div>
          </div>

          <div className="about-visual">

            <div className="visual-orbit orbit-one"></div>
            <div className="visual-orbit orbit-two"></div>

            <div className="visual-main-card">
              <div className="visual-card-top">
                <span>SME ASSIST</span>
                <span className="visual-status">
                  <span></span> AI MODEL
                </span>
              </div>

              <div className="visual-chart-icon">
                <div className="chart-bar bar-one"></div>
                <div className="chart-bar bar-two"></div>
                <div className="chart-bar bar-three"></div>
                <div className="chart-bar bar-four"></div>
              </div>

              <h3>Business Insights</h3>
              <p>Turning business information into useful classifications.</p>

              <div className="visual-divider"></div>

              <div className="visual-bottom">
                <div>
                  <span>MODEL OUTPUT</span>
                  <strong>5 Categories</strong>
                </div>
                <div className="visual-arrow">↗</div>
              </div>
            </div>

            <div className="floating-label floating-top">
              <span>✦</span> Machine Learning
            </div>

            <div className="floating-label floating-bottom">
              <span>✓</span> Financial Insights
            </div>

          </div>
        </div>

        <div className="about-hero-footer">
          <span>01 — BUSINESS UNDERSTANDING</span>
          <span>02 — MODEL CLASSIFICATION</span>
          <span>03 — INFORMED DECISIONS</span>
        </div>

      </section>


      {/* INTRODUCTION */}
      <section className="about-introduction">

        <div className="about-section-heading">
          <span className="about-section-tag">01 / THE PLATFORM</span>
          <h2>More clarity for your business journey.</h2>
        </div>

        <div className="about-intro-content">
          <p className="about-intro-lead">
            Financing is an important part of running and
            growing a business. Understanding possible
            financing obstacles is a useful starting point.
          </p>

          <div className="about-intro-description">
            <p>
              SME Assist is an AI-powered assessment application
              designed to help small and medium-sized enterprises
              understand their reported access-to-finance obstacles.
            </p>

            <p>
              By analysing information provided about a business,
              its trained machine learning model produces one of
              five obstacle classifications.
            </p>
          </div>
        </div>

      </section>


      {/* HOW IT WORKS */}
      <section className="about-process" id="how-it-works">

        <div className="about-section-heading">
          <span className="about-section-tag">02 / THE PROCESS</span>
        <h2 style={{ color: '#000000' }}>
  From business information to insights.
</h2>
          <p>
            A straightforward process designed to make
            understanding your financing situation easier.
          </p>
        </div>

        <div className="about-process-grid">

          <div className="process-card">
            <span className="process-number">01</span>
            <div className="process-icon">📝</div>
            <h3>Provide Information</h3>
            <p>
              Enter relevant information about your business,
              sales, employees and financing sources.
            </p>
          </div>

          <div className="process-connector">→</div>

          <div className="process-card process-highlight">
            <span className="process-number">02</span>
            <div className="process-icon">✦</div>
            <h3>AI Classification</h3>
            <p>
              The trained machine learning model analyses
              the submitted information and generates
              an obstacle classification.
            </p>
          </div>

          <div className="process-connector">→</div>

          <div className="process-card">
            <span className="process-number">03</span>
            <div className="process-icon">📈</div>
            <h3>Understand Your Result</h3>
            <p>
              Review the classification and its interpretation
              to better understand your financing situation.
            </p>
          </div>

        </div>

      </section>


      {/* MODEL INPUTS */}
      <section className="about-features">

        <div className="about-section-heading">
          <span className="about-section-tag">03 / WHAT THE MODEL CONSIDERS</span>
          <h2>Understanding the bigger picture.</h2>
          <p>
            The model uses different business characteristics
            and financing information to produce its classification.
          </p>
        </div>

        <div className="about-feature-grid">

          {features.map((feature, index) => (
            <div className="about-feature-card" key={feature.title}>
              <div className="feature-card-top">
                <span className="feature-icon">{feature.icon}</span>
                <span className="feature-index">
                  0{index + 1}
                </span>
              </div>

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <span className="feature-decoration">↗</span>
            </div>
          ))}

        </div>

      </section>


      {/* CLASSIFICATIONS */}
      <section className="about-classifications">

        <div className="about-section-heading">
          <span className="about-section-tag">04 / MODEL OUTPUT</span>
          <h2>Five levels. One clearer picture.</h2>
          <p>
            Every assessment is assigned one of five
            access-to-finance obstacle categories.
          </p>
        </div>

        <div className="classification-list">

          {classifications.map((item) => (
            <div
              className={`classification-item ${item.color}`}
              key={item.number}
            >
              <span className="classification-number">
                {item.number}
              </span>

              <div className="classification-information">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <span className="classification-level">
                {item.level}
              </span>

              <span className="classification-arrow">↗</span>
            </div>
          ))}

        </div>

      </section>


      {/* BENEFITS */}
      <section className="about-benefits">

        <div className="benefits-dark-panel">
          <span className="about-section-tag">
            05 / WHY SME ASSIST
          </span>

          <h2>
            Better understanding
            starts with better information.
          </h2>

          <p>
            SME Assist gives business owners an accessible
            way to review their reported financing obstacles
            and reflect on their business financing situation.
          </p>

          <button
            className="about-light-button"
            onClick={() => navigate('/assessment')}
          >
            Start Your Assessment ↗
          </button>
        </div>

        <div className="benefits-list">

          <div className="benefit-item">
            <span>01</span>
            <div>
              <h3>Understand financing obstacles</h3>
              <p>
                Get a classification of your reported
                access-to-finance obstacle level.
              </p>
            </div>
          </div>

          <div className="benefit-item">
            <span>02</span>
            <div>
              <h3>Review business information</h3>
              <p>
                Consider how business activity and financing
                sources relate to your assessment.
              </p>
            </div>
          </div>

          <div className="benefit-item">
            <span>03</span>
            <div>
              <h3>Support informed decisions</h3>
              <p>
                Use your result as one source of information
                when exploring financing options.
              </p>
            </div>
          </div>

        </div>

      </section>


      {/* RESEARCH LIMITATION */}
      <section className="about-research">

        <div className="research-icon">ⓘ</div>

        <div className="research-content">
          <span className="about-section-tag">
            RESEARCH TRANSPARENCY
          </span>

        <h2 style={{ color: 'black' }}>
  Understanding what the model can — and cannot — do.
</h2>
          <p>
            SME Assist classifies reported access-to-finance
            obstacles. It has not been validated as a business
            failure prediction system.
          </p>

          <p>
            The classification does not determine a business's
            creditworthiness, guarantee loan approval or mean
            that the business will fail. Financial institutions
            make their own lending decisions.
          </p>

          <p>
            Model predictions should be treated as decision-support
            information rather than guaranteed outcomes.
          </p>
        </div>

      </section>


      {/* FINAL CTA */}
      <section className="about-final-cta">

        <span className="about-section-tag">
          YOUR BUSINESS. YOUR NEXT STEP.
        </span>

        <h2 style={{ color: 'black' }}>
          Ready to understand your
          <span> financing situation?</span>
        </h2>

        <p>
          Take a business assessment and explore your
          access-to-finance obstacle classification.
        </p>

        <button
          className="about-primary-button"
          onClick={() => navigate('/assessment')}
        >
          Start New Assessment <span>↗</span>
        </button>

      </section>


      {/* FOOTER */}
      <footer className="about-footer">
        <div className="about-footer-brand">
          <span className="footer-logo">S</span>
          <div>
            <strong>SME Assist</strong>
            <span>Business Intelligence</span>
          </div>
        </div>

        <span>
          AI-powered access-to-finance assessment.
        </span>

        <button onClick={() => navigate('/dashboard')}>
          Return to Dashboard ↑
        </button>
      </footer>

    </div>
  )
}

export default AboutModel
