const express = require("express");
const mongoose = require("mongoose");
const ContactMessage = require("../models/ContactMessage");
const transporter = require("../config/mail");

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/", async (req, res) => {
    try {
        const name = req.body?.name?.trim();
        const email = req.body?.email?.trim().toLowerCase();
        const message = req.body?.message?.trim();

        if (!name || !email || !message) {
            return res.status(400).json({ success: false, message: "Please fill in your name, email, and message." });
        }
        if (!EMAIL_PATTERN.test(email)) {
            return res.status(400).json({ success: false, message: "Please enter a valid email address." });
        }

        if (mongoose.connection.readyState === 1) {
            await ContactMessage.create({
                name: name.slice(0, 120),
                email: email.slice(0, 180),
                message: message.slice(0, 3000)
            });
        }

        if (transporter && process.env.EMAIL_USER) {
            transporter.sendMail({
                from: `"DHARA Contact" <${process.env.EMAIL_USER}>`,
                to: process.env.EMAIL_USER,
                replyTo: email,
                subject: `DHARA Contact from ${name}`,
                text: `Name: ${name}\nEmail: ${email}\n\n${message}`
            }).catch((mailErr) => {
                console.warn("Contact notification mail skipped:", mailErr.message);
            });
        }

        res.status(201).json({
            success: true,
            message: "Thank you for reaching out! We received your message."
        });
    } catch (error) {
        console.error("CONTACT ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not send message right now." });
    }
});

module.exports = router;
