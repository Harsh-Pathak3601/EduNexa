const { contactUsEmail } = require("../mail/templates/ContactFormRes")
const mailSender = require("../utils/mailSender")

exports.contactUsController = async (req, res) => {
  const { email, firstname, lastname, message, phoneNo, countrycode } = req.body

  if (!email || !firstname || !message) {
    return res.status(400).json({
      success: false,
      message: "Email, first name, and message are required",
    })
  }

  try {
    const body = contactUsEmail(
      email,
      firstname,
      lastname || "",
      message,
      phoneNo || "",
      countrycode || ""
    )

    // Send confirmation to visitor + inquiry copy to Edunexa admin inbox
    await Promise.all([
      mailSender(email, "Your Data send successfully", body),
      process.env.MAIL_USER
        ? mailSender(
            process.env.MAIL_USER,
            `New Contact Us Inquiry from ${firstname} ${lastname || ""}`.trim(),
            body
          )
        : Promise.resolve(),
    ])

    return res.status(200).json({
      success: true,
      message: "Email send successfully",
    })
  } catch (error) {
    console.log("Error message :", error.message)
    return res.status(500).json({
      success: false,
      message: "Failed to send email. Please try again later.",
    })
  }
}