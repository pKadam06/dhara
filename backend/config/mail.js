const nodemailer = require("nodemailer");

const mailConfigured = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const transporter = mailConfigured
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    })
    : null;

if (transporter && process.env.VERIFY_MAIL_ON_START === "true") {
    transporter.verify((err) => {
        if (err) {
            console.warn("⚠️ Mail server verification failed:", err.message);
        } else {
            console.log("✅ Mail Server Ready");
        }
    });
} else if (!mailConfigured) {
    console.warn("⚠️ EMAIL_USER or EMAIL_PASS not set; email features are disabled.");
}

module.exports = transporter;
