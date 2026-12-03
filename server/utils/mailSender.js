const nodemailer = require("nodemailer")

const mailSender = async (email, title, body) => {
  try {
    const port = Number(process.env.MAIL_PORT) || 587
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port,
      secure: port === 465,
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
    console.log("Mail sent:", info.response)
    return info
  } catch (error) {
    console.error("Mail error:", error.message)
    throw error
  }
}

module.exports = mailSender