import jsPDF from 'jspdf'

interface ReportData {
  businessName: string
  businessSize: string
  category_name: string
  warning_level: string
  interpretation: string
  assessmentDate?: string
}

export const generateReport = (data: ReportData) => {
  const pdf = new jsPDF()

  pdf.setFontSize(20)
  pdf.text('SME FINANCIAL CONSTRAINT REPORT', 20, 25)

  pdf.setFontSize(12)

  pdf.text(`Business Name: ${data.businessName}`, 20, 45)
  pdf.text(`Business Size: ${data.businessSize}`, 20, 55)

  pdf.text(
    `Assessment Date: ${
      data.assessmentDate
        ? new Date(data.assessmentDate).toLocaleDateString()
        : new Date().toLocaleDateString()
    }`,
    20,
    65
  )

  pdf.setFontSize(14)
  pdf.text('Assessment Result', 20, 85)

  pdf.setFontSize(12)
  pdf.text(`Predicted Category: ${data.category_name}`, 20, 100)
  pdf.text(`Warning Level: ${data.warning_level}`, 20, 110)

  pdf.text('Interpretation:', 20, 130)

  const interpretationLines = pdf.splitTextToSize(
    data.interpretation,
    170
  )

  pdf.text(interpretationLines, 20, 140)

  pdf.text('Important Research Note:', 20, 175)

  const note = pdf.splitTextToSize(
    'This model classifies reported access-to-finance obstacles. It is not a verified prediction of business failure, a creditworthiness assessment, or a guarantee of loan approval.',
    170
  )

  pdf.text(note, 20, 185)

  pdf.save('SME-Financial-Constraint-Report.pdf')
}