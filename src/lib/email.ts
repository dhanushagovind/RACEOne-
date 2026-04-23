import nodemailer from 'nodemailer'

type SendCouponEmailInput = {
  to: string
  studentName: string
  courseName: string
  couponCode: string
  expiryDate: Date
  batchName?: string
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 587)
  const secure = process.env.SMTP_SECURE === 'true'
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM

  if (!host || !user || !pass || !from) {
    throw new Error('SMTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS and SMTP_FROM.')
  }

  return {
    host,
    port,
    secure,
    user,
    pass,
    from,
  }
}

export async function sendCouponEmail(input: SendCouponEmailInput) {
  const smtp = getSmtpConfig()

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  })

  const formattedExpiry = new Date(input.expiryDate).toLocaleDateString('en-IN')

  const subject = `Your Course Coupon - ${input.courseName}`
  const text = [
    `Hi ${input.studentName},`,
    '',
    'Here is your course coupon:',
    `Course: ${input.courseName}`,
    `Coupon Code: ${input.couponCode}`,
    `Expiry Date: ${formattedExpiry}`,
    input.batchName ? `Batch: ${input.batchName}` : '',
    '',
    'Please keep this code safe.',
  ]
    .filter(Boolean)
    .join('\n')

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
      <h2 style="margin-bottom: 8px;">Your Course Coupon</h2>
      <p style="margin-top: 0;">Hi ${input.studentName},</p>
      <p>Here is your course coupon:</p>
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px;">
        <p style="margin: 0 0 8px;"><strong>Course:</strong> ${input.courseName}</p>
        <p style="margin: 0 0 8px;"><strong>Coupon Code:</strong> ${input.couponCode}</p>
        <p style="margin: 0 0 8px;"><strong>Expiry Date:</strong> ${formattedExpiry}</p>
        ${input.batchName ? `<p style="margin: 0;"><strong>Batch:</strong> ${input.batchName}</p>` : ''}
      </div>
      <p style="margin-top: 16px;">Please keep this code safe.</p>
    </div>
  `

  return transporter.sendMail({
    from: smtp.from,
    to: input.to,
    subject,
    text,
    html,
  })
}