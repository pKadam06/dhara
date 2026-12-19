const mongoose = require("mongoose");

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI?.trim();
    if (!mongoUri) {
        throw new Error("MONGO_URI is not configured");
    }

    try {
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 8000
        });

        console.log("✅ MongoDB Connected Successfully");
        console.log("Host:", conn.connection.host);
    } catch (error) {
        console.error("❌ MongoDB Connection Failed:", error.message);
        throw error;
    }
};

module.exports = connectDB;
