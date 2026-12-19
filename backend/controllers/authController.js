const User = require("../models/user");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function serializeUser(user) {
    return {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone || "",
        state: user.state || "",
        district: user.district || "",
        village: user.village || ""
    };
}

function verifyOtpProof({ email, verificationToken, otp, purpose }) {
    if (verificationToken) {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }
        try {
            const decoded = jwt.verify(verificationToken, process.env.JWT_SECRET);
            return decoded.otpVerified === true
                && decoded.email === email
                && decoded.purpose === purpose;
        } catch {
            return false;
        }
    }

    if (otp) {
        return Otp.findOneAndDelete({ email, otp: String(otp).trim() }).then(Boolean);
    }

    return false;
}

// Register
exports.register = async (req, res) => {
    try {
        const { fullName, email, password, phone, state, district, village, otp, verificationToken } = req.body || {};
        const normalizedEmail = email?.trim().toLowerCase();

        if (!fullName?.trim() || !normalizedEmail || !password) {
            return res.status(400).json({
                success: false,
                message: "Full name, email, and password are required."
            });
        }

        if (!EMAIL_PATTERN.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (String(password).length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long."
            });
        }

        const verified = await verifyOtpProof({
            email: normalizedEmail,
            verificationToken,
            otp,
            purpose: "register"
        });

        if (!verified) {
            return res.status(400).json({
                success: false,
                message: "Please verify your email with a valid OTP before registering."
            });
        }

        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone?.trim() || "",
            state: state?.trim() || "",
            district: district?.trim() || "",
            village: village?.trim() || ""
        });

        res.status(201).json({
            success: true,
            message: "Registration successful!",
            user: serializeUser(user)
        });
    } catch (error) {
        console.error("Register error:", error.message);
        res.status(500).json({
            success: false,
            message: error.code === 11000
                ? "An account with this email already exists."
                : "Could not complete registration."
        });
    }
};

// Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        const normalizedEmail = email?.trim().toLowerCase();

        if (!normalizedEmail || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user || !user.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            success: true,
            message: "Login successful!",
            token,
            user: serializeUser(user)
        });
    } catch (error) {
        console.error("Login error:", error.message);
        res.status(500).json({
            success: false,
            message: "Could not complete login."
        });
    }
};

// Current user profile
exports.me = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }
        res.json({ success: true, user: serializeUser(user) });
    } catch (error) {
        console.error("Profile error:", error.message);
        res.status(500).json({ success: false, message: "Could not load user profile." });
    }
};

// Reset Password with OTP or verificationToken
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, verificationToken, newPassword } = req.body || {};
        const normalizedEmail = email?.trim().toLowerCase();

        if (!normalizedEmail || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Email and new password are required."
            });
        }

        if (String(newPassword).length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters long."
            });
        }

        const verified = await verifyOtpProof({
            email: normalizedEmail,
            verificationToken,
            otp,
            purpose: "reset"
        });

        if (!verified) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP."
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({
            success: true,
            message: "Password reset successful. You can now log in."
        });
    } catch (error) {
        console.error("Reset password error:", error.message);
        res.status(500).json({
            success: false,
            message: "Could not reset password."
        });
    }
};
