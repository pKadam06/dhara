const nodemailer = require("nodemailer");

const smtpConfigured = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const transporter = smtpConfigured
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },
        connectionTimeout: 6000,
        greetingTimeout: 6000,
        socketTimeout: 8000
    })
    : null;

function isMailConfigured() {
    return Boolean(process.env.BREVO_API_KEY || process.env.RESEND_API_KEY || transporter);
}

async function sendViaBrevo({ to, subject, text, html, replyTo }) {
    const senderEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;
    if (!senderEmail) {
        throw new Error("EMAIL_FROM or EMAIL_USER must be set for Brevo.");
    }

    const body = {
        sender: { name: "DHARA", email: senderEmail },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html || `<p>${text}</p>`
    };
    if (replyTo) {
        body.replyTo = { email: replyTo };
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": process.env.BREVO_API_KEY.trim(),
            "Content-Type": "application/json",
            Accept: "application/json"
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Brevo API error (${response.status})`);
    }
    return { messageId: data.messageId || "brevo-sent", provider: "brevo" };
}

async function sendViaResend({ to, subject, text, html, replyTo }) {
    const senderEmail = process.env.EMAIL_FROM || "onboarding@resend.dev";
    const body = {
        from: `DHARA <${senderEmail}>`,
        to: [to],
        subject,
        text,
        html: html || `<p>${text}</p>`
    };
    if (replyTo) {
        body.reply_to = replyTo;
    }

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Resend API error (${response.status})`);
    }
    return { messageId: data.id || "resend-sent", provider: "resend" };
}

async function sendEmail({ to, subject, text, html, replyTo }) {
    if (process.env.BREVO_API_KEY?.trim()) {
        return sendViaBrevo({ to, subject, text, html, replyTo });
    }
    if (process.env.RESEND_API_KEY?.trim()) {
        return sendViaResend({ to, subject, text, html, replyTo });
    }
    if (!transporter) {
        const err = new Error("Email service is not configured on the server.");
        err.code = "MAIL_NOT_CONFIGURED";
        throw err;
    }

    const info = await transporter.sendMail({
        from: `"DHARA" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html,
        replyTo
    });
    return { messageId: info.messageId, provider: "smtp" };
}

if (!isMailConfigured()) {
    console.warn("⚠️ No email provider configured (BREVO_API_KEY, RESEND_API_KEY, or EMAIL_USER/EMAIL_PASS).");
}

module.exports = { transporter, sendEmail, isMailConfigured };
