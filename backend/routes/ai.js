const express = require("express");
const router = express.Router();

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// ---------- TEXT CHAT ----------
router.post("/chat", async (req, res) => {
    try {
        const question = req.body?.question;

        if (!question?.trim()) {
            return res.status(400).json({ success: false, message: "Please enter a question." });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({ success: false, message: "GEMINI_API_KEY is not configured on the backend." });
        }

        const response = await fetch(GEMINI_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.GEMINI_API_KEY
            },
            body: JSON.stringify({
                system_instruction: {
                    parts: [{
                        text: "You are DHARA, a helpful farming assistant for Indian farmers. Answer clearly and simply in short, practical points about crops, soil, weather, fertilizers, irrigation, and pest control."
                    }]
                },
                contents: [
                    { role: "user", parts: [{ text: question.slice(0, 4000) }] }
                ]
            })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            console.log("Gemini error:", data.error?.message || response.status);
            return res.status(response.status === 429 ? 429 : 502).json({
                success: false,
                message: data.error?.message || "AI assistant request failed."
            });
        }

        const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || "No answer generated.";
        res.json({ success: true, answer });
    } catch (error) {
        console.log("AI ERROR:", error.message);
        res.status(500).json({ success: false, message: "AI service encountered an error." });
    }
});

// ---------- DISEASE DETECTION (image) ----------
router.post("/disease", async (req, res) => {
    try {
        const { image, mimeType } = req.body || {};

        if (!image) {
            return res.status(400).json({ success: false, message: "No image provided." });
        }

        if (!/^image\/(jpeg|png|webp)$/.test(mimeType || "")) {
            return res.status(400).json({ success: false, message: "Use a JPG, PNG, or WebP crop image." });
        }

        if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image)) {
            return res.status(400).json({ success: false, message: "The image data is invalid. Please choose the image again." });
        }

        if (image.length > 8 * 1024 * 1024) {
            return res.status(413).json({ success: false, message: "Image is too large. Use an image smaller than 6 MB." });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({ success: false, message: "GEMINI_API_KEY is not configured on the backend." });
        }

        const response = await fetch(GEMINI_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.GEMINI_API_KEY
            },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        {
                            text: "You are a plant pathology expert helping an Indian farmer. Look at this crop/leaf image and respond in short, clear points with these headings: **Plant** (the crop or plant name, or 'Not a plant' if the image is not a plant), **Disease** (name, or 'Healthy' if no disease is visible), **Confidence** (High / Medium / Low), **Symptoms** seen in the image, and **Treatment** (simple, practical steps and any affordable remedy or fungicide). Keep it brief and easy to understand."
                        },
                        {
                            inline_data: {
                                mime_type: mimeType || "image/jpeg",
                                data: image
                            }
                        }
                    ]
                }]
            })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            console.log("Gemini vision error:", data.error?.message || response.status);
            return res.status(response.status === 429 ? 429 : 502).json({
                success: false,
                message: data.error?.message || "AI image analysis failed."
            });
        }

        const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || "No result generated.";
        res.json({ success: true, answer });
    } catch (error) {
        console.log("DISEASE AI ERROR:", error.message);
        res.status(500).json({ success: false, message: "Disease analysis encountered an error." });
    }
});

module.exports = router;
