
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import './Assessment.css'
import API_URL from '../api'


interface AssessmentForm {
  businessName: string
  businessSize: string
  businessAge: string
  employmentChange: string
  annualSales: string
  exportSalesShare: string
  externalFinancingShare: string
  bankFinancing: string
  nonbankFinancing: string
  supplierCredit: string
  internalFinancing: string
  highInternalFinancing: string
}

function Assessment() {
  const navigate = useNavigate()

  const [form, setForm] = useState<AssessmentForm>({
    businessName: '',
    businessSize: 'Small',
    businessAge: '',
    employmentChange: '',
    annualSales: '',
    exportSalesShare: '',
    externalFinancingShare: '',
    bankFinancing: 'No',
    nonbankFinancing: 'No',
    supplierCredit: 'No',
    internalFinancing: 'No',
    highInternalFinancing: 'No',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/predict`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            business_size: form.businessSize,
            business_age: Number(form.businessAge),
            employment_change: Number(form.employmentChange),
            annual_sales: Number(form.annualSales),
            export_sales_share: Number(form.exportSalesShare),
            selected_external_financing_share: Number(
              form.externalFinancingShare
            ),
            uses_bank_financing: form.bankFinancing === 'Yes',
            uses_nonbank_financing: form.nonbankFinancing === 'Yes',
            uses_supplier_credit: form.supplierCredit === 'Yes',
            uses_internal_financing: form.internalFinancing === 'Yes',
            high_internal_financing:
              form.highInternalFinancing === 'Yes',
          }),
        }
      )

      const result = await response.json()

      if (response.status === 401) {
        navigate('/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error(
          result.detail || 'Unable to complete your assessment.'
        )
      }

      // Use the assessment saved by the backend.
      // No localStorage history is needed.
      const assessmentRecord = {
        ...form,
        ...result,
        id: result.assessment_id,
        assessmentDate: result.created_at,
        businessName: form.businessName,
        businessSize: form.businessSize,
        predicted_category: result.predicted_category,
        category_name: result.category_name,
        warning_level: result.warning_level,
        interpretation: result.interpretation,
      }

      navigate('/results', {
        state: assessmentRecord,
      })

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const financingFields = [
    {
      name: 'bankFinancing',
      label: 'Bank Financing',
      description: 'Does your business use commercial bank loans?',
    },
    {
      name: 'nonbankFinancing',
      label: 'Non-bank Financing',
      description: 'Does your business use microfinance or other non-bank lenders?',
    },
    {
      name: 'supplierCredit',
      label: 'Supplier Credit',
      description: 'Does your business obtain goods or services on credit from suppliers?',
    },
    {
      name: 'internalFinancing',
      label: 'Internal Financing',
      description: 'Does your business use its own retained funds or savings?',
    },
    {
      name: 'highInternalFinancing',
      label: 'High Dependence on Internal Financing',
      description: 'Does your business rely heavily on internal funds to finance operations?',
    },
  ]

  return (
    <div className="assessment-page">

      {/* PAGE HEADER */}
      <header className="assessment-topbar">
        <div className="assessment-heading">
          <div className="assessment-breadcrumb">
            <span onClick={() => navigate('/dashboard')}>
              Dashboard
            </span>
            <span>/</span>
            <strong>New Assessment</strong>
          </div>

          <h1>Business Assessment</h1>

          <p>
            Provide information about your business to assess
            its reported access-to-finance obstacles.
          </p>
        </div>

        <button
          type="button"
          className="assessment-back-button"
          onClick={() => navigate('/dashboard')}
        >
          <span>←</span> Back to Dashboard
        </button>
      </header>

      {/* INTRODUCTION */}
      <section className="assessment-intro">
        <div className="assessment-intro-icon">
          <span>↗</span>
        </div>

        <div>
          <span className="assessment-intro-label">
            SME FINANCIAL INSIGHTS
          </span>

          <h2>Understand your business financing position.</h2>

          <p>
            Complete the assessment below. Your information will
            be used by the SME Assist model to classify your
            reported access-to-finance obstacle level.
          </p>
        </div>
      </section>

      {/* FORM PROGRESS */}
      <div className="assessment-progress">
        <div>
          <span className="progress-number">01</span>
          <div>
            <strong>Business Information</strong>
            <small>Tell us about your business</small>
          </div>
        </div>

        <div className="progress-line"></div>

        <div>
          <span className="progress-number">02</span>
          <div>
            <strong>Financing Sources</strong>
            <small>Tell us how you finance operations</small>
          </div>
        </div>
      </div>

      <form
        className="assessment-form"
        onSubmit={handleSubmit}
      >

        {/* BUSINESS INFORMATION */}
        <section className="assessment-card">

          <div className="assessment-section-heading">
            <div className="section-icon">01</div>

            <div>
              <h2>Business Information</h2>
              <p>
                Basic details and operating information about your business.
              </p>
            </div>
          </div>

          <div className="assessment-fields-grid">

            <div className="assessment-field">
              <label htmlFor="businessName">
                Business Name
              </label>

              <input
                id="businessName"
                name="businessName"
                type="text"
                value={form.businessName}
                onChange={handleChange}
                placeholder="Enter your business name"
                required
              />

              <small>
                Enter the registered or commonly used name of your business.
              </small>
            </div>

            <div className="assessment-field">
              <label htmlFor="businessSize">
                Business Size
              </label>

              <select
                id="businessSize"
                name="businessSize"
                value={form.businessSize}
                onChange={handleChange}
                required
              >
                <option value="Small">Small Business</option>
                <option value="Medium">Medium Business</option>
              </select>

              <small>
                Select the size classification of your enterprise.
              </small>
            </div>

            <div className="assessment-field">
              <label htmlFor="businessAge">
                Business Age
                <span className="field-unit">(Years)</span>
              </label>

              <input
                id="businessAge"
                name="businessAge"
                type="number"
                min="0"
                step="any"
                value={form.businessAge}
                onChange={handleChange}
                placeholder="e.g. 8"
                required
              />

              <small>
                How many years has your business been operating?
              </small>
            </div>

            <div className="assessment-field">
              <label htmlFor="employmentChange">
                Employment Change
                <span className="field-unit">(Employees)</span>
              </label>

              <input
                id="employmentChange"
                name="employmentChange"
                type="number"
                step="any"
                value={form.employmentChange}
                onChange={handleChange}
                placeholder="e.g. 3 or -3"
                required
              />

              <small>
                Enter the change in employees compared with three years ago.
                Use a positive number for an increase and a negative number
                for a decrease.
              </small>
            </div>

            <div className="assessment-field">
              <label htmlFor="annualSales">
                Annual Sales
                <span className="field-unit">(₦ Naira)</span>
              </label>

              <input
                id="annualSales"
                name="annualSales"
                type="number"
                min="0"
                step="any"
                value={form.annualSales}
                onChange={handleChange}
                placeholder="e.g. 5000000"
                required
              />

              <small>
                Enter your business's annual sales in Nigerian Naira.
              </small>
            </div>

            <div className="assessment-field">
              <label htmlFor="exportSalesShare">
                Export Sales Share
                <span className="field-unit">(%)</span>
              </label>

              <input
                id="exportSalesShare"
                name="exportSalesShare"
                type="number"
                min="0"
                max="100"
                step="any"
                value={form.exportSalesShare}
                onChange={handleChange}
                placeholder="e.g. 20"
                required
              />

              <small>
                What percentage of your total sales comes from customers
                outside Nigeria? Enter 0 if your business does not export.
              </small>
            </div>

            <div className="assessment-field assessment-field-full">
              <label htmlFor="externalFinancingShare">
                External Financing Share
                <span className="field-unit">(%)</span>
              </label>

              <input
                id="externalFinancingShare"
                name="externalFinancingShare"
                type="number"
                min="0"
                max="100"
                step="any"
                value={form.externalFinancingShare}
                onChange={handleChange}
                placeholder="e.g. 40"
                required
              />

              <small>
                What percentage of your business financing comes from
                external sources such as bank loans, non-bank lenders
                or supplier credit? Enter a value between 0 and 100.
              </small>
            </div>

          </div>
        </section>

        {/* FINANCING SOURCES */}
        <section className="assessment-card">

          <div className="assessment-section-heading">
            <div className="section-icon">02</div>

            <div>
              <h2>Financing Sources</h2>
              <p>
                Tell us which financing methods your business currently uses.
              </p>
            </div>
          </div>

          <div className="financing-intro">
            <span className="financing-info-icon">i</span>

            <p>
              Select Yes or No for each financing source based on
              your business's current financing activities.
            </p>
          </div>

          <div className="financing-options">

            {financingFields.map((field, index) => (
              <div
                className="financing-option"
                key={field.name}
              >
                <div className="financing-option-number">
                  {String(index + 1).padStart(2, '0')}
                </div>

                <div className="financing-option-content">
                  <label htmlFor={field.name}>
                    {field.label}
                  </label>

                  <small>{field.description}</small>
                </div>

                <select
                  id={field.name}
                  name={field.name}
                  value={form[field.name as keyof AssessmentForm]}
                  onChange={handleChange}
                  required
                  aria-label={field.label}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            ))}

          </div>
        </section>

        {/* RESEARCH NOTE */}
        <div className="assessment-research-note">
          <div className="research-note-icon">i</div>

          <div>
            <strong>Important Assessment Information</strong>

            <p>
              SME Assist provides a model-based classification of reported
              access-to-finance obstacles. The result is an analytical
              indication, not a guarantee of business failure, credit
              approval or loan eligibility. Please provide accurate
              information for a more meaningful assessment.
            </p>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="assessment-error">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        {/* FORM ACTIONS */}
        <div className="assessment-actions">

          <button
            type="button"
            className="assessment-cancel-button"
            onClick={() => navigate('/dashboard')}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="assessment-submit-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="assessment-spinner"></span>
                Processing Assessment...
              </>
            ) : (
              <>
                Generate Assessment
                <span>→</span>
              </>
            )}
          </button>

        </div>

      </form>
    </div>
  )
}

export default Assessment
