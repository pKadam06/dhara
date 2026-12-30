const jwt = require("jsonwebtoken");
const Otp = require("../models/Otp");
const User = require("../models/user");
const generateOTP = require("../utils/generateOTP");
const { sendEmail, isMailConfigured } = require("../config/mail");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signOtpToken(email, purpose) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }
    return jwt.sign(
        { email, purpose, otpVerified: true },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
}

// SEND OTP
exports.sendOTP = async (req, res) => {
    try {
        const normalizedEmail = req.body?.email?.trim().toLowerCase();
        const purpose = req.body?.purpose === "reset" ? "reset" : "register";

        if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
            return res.status(400).json({ success: false, message: "Please enter a valid email address." });
        }

        if (!isMailConfigured()) {
            return res.status(503).json({
                success: false,
                message: "Email OTP is unavailable right now. Please use 'Continue with Google' to sign in instantly."
            });
        }

        if (purpose === "register") {
            const existing = await User.findOne({ email: normalizedEmail });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: "An account with this email already exists. Please log in."
                });
            }
        } else if (purpose === "reset") {
            const existing = await User.findOne({ email: normalizedEmail });
            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "No account found with this email address."
                });
            }
        }

        const otp = generateOTP();

        await Otp.findOneAndDelete({ email: normalizedEmail });
        await Otp.create({ email: normalizedEmail, otp });

        const subject = purpose === "reset"
            ? "DHARA Password Reset OTP"
            : "DHARA Email Verification OTP";

        const info = await sendEmail({
            to: normalizedEmail,
            subject,
            text: `Your DHARA verification OTP is ${otp}. It expires in 5 minutes.`,
            html: `<div style="font-family:Poppins,Arial,sans-serif;padding:24px;background:#f6fbf4;border-radius:12px;">
                <h2 style="color:#2e7d32;margin:0 0 12px;">DHARA Smart Agriculture</h2>
                <p style="color:#333;margin:0 0 16px;">Your verification code is:</p>
                <div style="font-size:32px;font-weight:700;letter-spacing:6px;color:#1b5e20;background:#fff;padding:14px 20px;border-radius:10px;display:inline-block;border:1px solid #c8e6c9;">${otp}</div>
                <p style="color:#666;margin:16px 0 0;font-size:13px;">This code expires in 5 minutes. If you did not request it, ignore this email.</p>
            </div>`
        });

        console.log(`OTP email sent via ${info.provider}:`, info.messageId);

        res.json({
            success: true,
            message: "OTP sent to your email. Please check your inbox (and spam folder)."
        });
    } catch (error) {
        console.error("Send OTP error:", error.message);
        const isTimeout = /timeout|ETIMEDOUT|ECONNREFUSED|ENETUNREACH/i.test(error.message || "");
        res.status(isTimeout ? 503 : 500).json({
            success: false,
            message: isTimeout
                ? "Email server is blocked/slow on this host. Please use 'Continue with Google' to sign in instantly."
                : "Could not send OTP right now. Please try again or use 'Continue with Google'."
        });
    }
};

// VERIFY OTP
exports.verifyOTP = async (req, res) => {
    try {
        const email = req.body?.email?.trim().toLowerCase();
        const otp = req.body?.otp?.trim();
        const purpose = req.body?.purpose === "reset" ? "reset" : "register";

        if (!email || !otp) {
            return res.status(400).json({ success: false, message: "Email and OTP are required." });
        }

        const data = await Otp.findOne({ email, otp });
        if (!data) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP."
            });
        }

        await Otp.deleteOne({ email });

        const verificationToken = signOtpToken(email, purpose);

        res.json({
            success: true,
            message: "OTP verified.",
            verificationToken
        });
    } catch (error) {
        console.error("Verify OTP error:", error.message);
        res.status(500).json({
            success: false,
            message: "Could not verify OTP right now."
        });
    }
};
