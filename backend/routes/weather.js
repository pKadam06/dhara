const express = require("express");
const router = express.Router();

const OPENWEATHER_KEY = process.env.OPENWEATHER_API_KEY;

function parseCoords(req) {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        return null;
    }
    return { lat, lon };
}

router.get("/current", async (req, res) => {
    const coords = parseCoords(req);
    if (!coords) {
        return res.status(400).json({ success: false, message: "Valid lat and lon query parameters are required." });
    }
    if (!OPENWEATHER_KEY) {
        return res.status(503).json({ success: false, message: "OPENWEATHER_API_KEY is not configured." });
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${encodeURIComponent(OPENWEATHER_KEY)}&units=metric`;
        const response = await fetch(url);
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.main || !data.weather?.length) {
            return res.status(502).json({ success: false, message: data.message || "Weather unavailable." });
        }
        res.json({ success: true, data });
    } catch (error) {
        console.error("WEATHER CURRENT ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not fetch current weather." });
    }
});

router.get("/forecast", async (req, res) => {
    const coords = parseCoords(req);
    if (!coords) {
        return res.status(400).json({ success: false, message: "Valid lat and lon query parameters are required." });
    }
    if (!OPENWEATHER_KEY) {
        return res.status(503).json({ success: false, message: "OPENWEATHER_API_KEY is not configured." });
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lon}&appid=${encodeURIComponent(OPENWEATHER_KEY)}&units=metric`;
        const response = await fetch(url);
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !Array.isArray(data.list)) {
            return res.status(502).json({ success: false, message: data.message || "Forecast unavailable." });
        }
        res.json({ success: true, data });
    } catch (error) {
        console.error("WEATHER FORECAST ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not fetch weather forecast." });
    }
});

module.exports = router;
