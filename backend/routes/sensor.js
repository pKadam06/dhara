const express = require("express");
const router = express.Router();
const { getLatestReading, getSensorStatus, saveReading } = require("../utils/sensorSerial");

// Get latest live sensor reading (from backend serial or IoT HTTP push)
router.get("/latest", (req, res) => {
    const reading = getLatestReading();
    res.json({ success: true, reading });
});

// Get hardware status
router.get("/status", (req, res) => {
    res.json({ success: true, status: getSensorStatus() });
});

// Push sensor reading from ESP32 / NodeMCU / Wi-Fi device or local serial bridge
router.post("/reading", (req, res) => {
    const requiredKey = process.env.SENSOR_API_KEY?.trim();
    if (requiredKey) {
        const providedKey = req.headers["x-sensor-key"] || req.body?.apiKey;
        if (providedKey !== requiredKey) {
            return res.status(401).json({ success: false, message: "Invalid sensor API key." });
        }
    }

    const { n, p, k, ph = null, moisture = null } = req.body || {};
    const values = [n, p, k].map(Number);
    if (!values.every((value) => Number.isFinite(value) && value >= 0 && value <= 2000)) {
        return res.status(400).json({
            success: false,
            message: "Valid numeric n, p, and k values (0–2000) are required."
        });
    }

    if (ph !== null && ph !== undefined && ph !== "") {
        const numPh = Number(ph);
        if (!Number.isFinite(numPh) || numPh < 0 || numPh > 14) {
            return res.status(400).json({ success: false, message: "pH must be between 0 and 14." });
        }
    }

    if (moisture !== null && moisture !== undefined && moisture !== "") {
        const numMoist = Number(moisture);
        if (!Number.isFinite(numMoist) || numMoist < 0 || numMoist > 100) {
            return res.status(400).json({ success: false, message: "Moisture must be between 0 and 100." });
        }
    }

    const saved = saveReading(n, p, k, ph, moisture, "iot-http");
    res.status(201).json({ success: true, reading: saved });
});

module.exports = router;
