const express = require("express");
const cors = require("cors");
const session = require("express-session");
const passport = require("passport");
const crypto = require("node:crypto");
const dns = require("node:dns");
const path = require("node:path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dns.setDefaultResultOrder("ipv4first");
dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const { startSensorListener } = require("./utils/sensorSerial");

console.log("Google OAuth:", process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? "configured" : "not configured");
console.log("Gemini API:", process.env.GEMINI_API_KEY ? "configured" : "MISSING");
console.log("OpenWeather API:", process.env.OPENWEATHER_API_KEY ? "configured" : "MISSING");

const aiRoutes = require("./routes/ai");
const authRoutes = require("./routes/auth");
const otpRoutes = require("./routes/otpRoutes");
const sensorRoutes = require("./routes/sensor");
const marketRoutes = require("./routes/market");
const weatherRoutes = require("./routes/weather");
const communityRoutes = require("./routes/community");
const contactRoutes = require("./routes/contact");

const app = express();
const FRONTEND_ROOT = path.join(__dirname, "..");

app.disable("x-powered-by");
app.set("trust proxy", 1);

const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS || "http://localhost:5000,http://127.0.0.1:5000,http://localhost:3000,http://localhost:5501,http://127.0.0.1:5501")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
);
if (process.env.FRONTEND_URL) {
    allowedOrigins.add(process.env.FRONTEND_URL.trim());
}

app.use(cors({
    origin(origin, callback) {
        // Allow same-origin / curl / non-browser requests and explicitly listed origins
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }
        try {
            const originHost = new URL(origin).hostname;
            if (["localhost", "127.0.0.1"].includes(originHost)) {
                return callback(null, true);
            }
        } catch {
            // Invalid origin string
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "10mb" }));
app.use(session({
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production"
    }
}));
app.use(passport.initialize());

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "DHARA API running",
        database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
        timestamp: new Date().toISOString()
    });
});

// API routes
app.use("/api/ai", aiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/sensor", sensorRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/contact", contactRoutes);

// Explicitly serve ONLY public frontend directories and HTML pages
// (prevents exposing backend/, .env, node_modules/, package.json, etc.)
app.use("/css", express.static(path.join(FRONTEND_ROOT, "css")));
app.use("/js", express.static(path.join(FRONTEND_ROOT, "js")));
app.use("/images", express.static(path.join(FRONTEND_ROOT, "images")));

const publicPages = new Set(["/", "/index.html", "/login.html", "/register.html", "/dashboard.html"]);
app.get(["/", "/index.html", "/login.html", "/register.html", "/dashboard.html"], (req, res) => {
    if (!publicPages.has(req.path)) {
        return res.status(404).send("Not found");
    }
    const file = req.path === "/" ? "index.html" : req.path.slice(1);
    res.sendFile(path.join(FRONTEND_ROOT, file));
});

// API 404 handler
app.use("/api", (req, res) => {
    res.status(404).json({ success: false, message: "API endpoint not found." });
});

// Error handler
app.use((err, req, res, next) => {
    if (err.message === "Not allowed by CORS") {
        return res.status(403).json({ success: false, message: "Origin not allowed." });
    }
    console.error("Unhandled error:", err.message);
    res.status(500).json({ success: false, message: "Internal server error." });
});

const port = Number(process.env.PORT) || 5000;

async function startServer() {
    try {
        await connectDB();
    } catch {
        console.warn("⚠️ MongoDB is unavailable; auth features require database connectivity.");
    }
    startSensorListener();
    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });
}

startServer().catch((error) => {
    console.error("Unable to start server:", error.message);
    process.exit(1);
});
