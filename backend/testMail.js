require("dotenv").config();
const { sendEmail } = require("./config/mail");

async function test() {
  try {
    const info = await sendEmail({
      to: process.env.EMAIL_USER,
      subject: "DHARA Test Mail",
      text: "This is a test email from DHARA."
    });
    console.log(`✅ Email sent successfully via ${info.provider}:`, info.messageId);
  } catch (err) {
    console.log("❌ Error:", err.message);
  }
}

test();
