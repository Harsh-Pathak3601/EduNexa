const nodemailer = require("nodemailer")

const sendViaSmtp = async ({ host, port, email, title, body }) => {
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    family: 4, // Force IPv4; avoids ENETUNREACH/ETIMEDOUT on cloud containers
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  })

  const info = await transporter.sendMail({
    from: `"Edunexa" <${process.env.MAIL_USER}>`,
    to: `${email}`,
    subject: `${title}`,
    html: `${body}`,
  })
  console.log(`Mail sent via SMTP (${port}):`, info.response)
  return info
}

const sendViaBrevoApi = async ({ email, title, body }) => {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Edunexa", email: process.env.MAIL_USER },
      to: [{ email }],
      subject: title,
      htmlContent: body,
    }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Brevo API error (${res.status}): ${text}`)
  }
  return res.json()
}

const sendViaResendApi = async ({ email, title, body }) => {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || `Edunexa <onboarding@resend.dev>`,
      to: [email],
      subject: title,
      html: body,
    }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Resend API error (${res.status}): ${text}`)
  }
  return res.json()
}

const mailSender = async (email, title, body) => {
  try {
    // Prefer HTTPS email APIs if configured (bypasses cloud SMTP port blocks)
    if (process.env.BREVO_API_KEY) {
      return await sendViaBrevoApi({ email, title, body })
    }
    if (process.env.RESEND_API_KEY) {
      return await sendViaResendApi({ email, title, body })
    }

    const host = process.env.MAIL_HOST
    const primaryPort = Number(process.env.MAIL_PORT) || 465

    try {
      return await sendViaSmtp({ host, port: primaryPort, email, title, body })
    } catch (primaryErr) {
      // Retry on alternate port (587 <-> 465) if the primary port is blocked/timed out
      const fallbackPort = primaryPort === 465 ? 587 : 465
      console.warn(
        `SMTP port ${primaryPort} failed (${primaryErr.message}), retrying port ${fallbackPort}...`
      )
      return await sendViaSmtp({ host, port: fallbackPort, email, title, body })
    }
  } catch (error) {
    console.error("Mail error:", error.message)
    throw error
  }
}

module.exports = mailSender
