const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    text: { type: String, required: true, trim: true, maxlength: 500 },
    authorName: { type: String, default: "Farmer", trim: true },
    createdAt: { type: Date, default: Date.now }
});

const communityPostSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, maxlength: 140 },
    category: {
        type: String,
        enum: ["Crops", "Pest Control", "Equipment & Tools", "General Chat"],
        default: "Crops"
    },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    authorName: { type: String, default: "Farmer", trim: true },
    votes: { type: Number, default: 1, min: 0 },
    comments: { type: [commentSchema], default: [] }
}, {
    timestamps: true
});

module.exports = mongoose.model("CommunityPost", communityPostSchema);
