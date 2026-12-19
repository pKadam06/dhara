const jwt = require("jsonwebtoken");

function extractBearerToken(req) {
    const header = req.headers.authorization || "";
    if (header.startsWith("Bearer ")) {
        return header.slice(7).trim();
    }
    return null;
}

function requireAuth(req, res, next) {
    const token = extractBearerToken(req);
    if (!token) {
        return res.status(401).json({ success: false, message: "Authentication required." });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ success: false, message: "JWT_SECRET is not configured." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        return next();
    } catch {
        return res.status(401).json({ success: false, message: "Invalid or expired session. Please log in again." });
    }
}

function optionalAuth(req, res, next) {
    const token = extractBearerToken(req);
    if (token && process.env.JWT_SECRET) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.userId = decoded.id;
        } catch {
            req.userId = null;
        }
    }
    next();
}

module.exports = { requireAuth, optionalAuth };
