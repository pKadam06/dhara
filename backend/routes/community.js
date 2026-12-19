const express = require("express");
const mongoose = require("mongoose");
const CommunityPost = require("../models/CommunityPost");
const User = require("../models/user");
const { optionalAuth } = require("../middleware/authMiddleware");

const router = express.Router();

const ALLOWED_CATEGORIES = new Set(["Crops", "Pest Control", "Equipment & Tools", "General Chat"]);

const SEED_POSTS = [
    {
        id: "seed-1",
        title: "Best practice for paddy after heavy rain",
        category: "Crops",
        message: "After heavy rain, draining the field early in the morning helped reduce fungal stress in paddy. We also avoided overwatering for two days.",
        authorName: "Ramesh Patil",
        votes: 18,
        comments: [
            { text: "Good advice — drainage timing matters a lot.", authorName: "Suresh K." },
            { text: "We used neem spray after the field dried slightly.", authorName: "Anita D." }
        ],
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
        id: "seed-2",
        title: "How to spot early pest attack in tomato",
        category: "Pest Control",
        message: "Look for curled leaves and small bite marks on the underside of the plant. Early scouting reduces damage by a lot.",
        authorName: "Meena Sharma",
        votes: 11,
        comments: [
            { text: "I check under the leaves every morning.", authorName: "Vikram S." },
            { text: "Sticky traps helped me catch the pest faster.", authorName: "Priya N." }
        ],
        createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
        id: "seed-3",
        title: "Portable sprinkler for small farms",
        category: "Equipment & Tools",
        message: "A 12-meter portable sprinkler is perfect for smaller plots and helps with even moisture distribution during summer.",
        authorName: "Arjun Verma",
        votes: 9,
        comments: [
            { text: "Works well for vegetable plots.", authorName: "Kavita R." },
            { text: "Best used before noon when wind is low.", authorName: "Deepak M." }
        ],
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
    }
];

let memoryPosts = SEED_POSTS.map((post) => ({
    ...post,
    comments: post.comments.map((comment) => ({ ...comment }))
}));

function isDbReady() {
    return mongoose.connection.readyState === 1;
}

function serializePost(doc) {
    return {
        id: doc._id ? doc._id.toString() : doc.id,
        title: doc.title,
        category: doc.category,
        message: doc.message,
        authorName: doc.authorName || "Farmer",
        votes: doc.votes || 0,
        comments: Array.isArray(doc.comments)
            ? doc.comments.map((comment) => ({
                text: typeof comment === "string" ? comment : comment.text,
                authorName: typeof comment === "string" ? "Farmer" : (comment.authorName || "Farmer"),
                createdAt: comment.createdAt || null
            }))
            : [],
        createdAt: doc.createdAt || new Date().toISOString()
    };
}

async function resolveAuthorName(req, fallbackName) {
    if (req.userId && isDbReady()) {
        try {
            const user = await User.findById(req.userId).select("fullName");
            if (user?.fullName) return user.fullName;
        } catch {
            // Fall through to provided fallback.
        }
    }
    const clean = String(fallbackName || "").trim().slice(0, 60);
    return clean || "Farmer";
}

// List posts
router.get("/", async (req, res) => {
    try {
        const category = (req.query.category || "").trim();
        if (isDbReady()) {
            const existingCount = await CommunityPost.estimatedDocumentCount();
            if (existingCount === 0) {
                await CommunityPost.insertMany(SEED_POSTS.map(({ id, ...rest }) => rest));
            }
            const filter = category && category !== "All" && ALLOWED_CATEGORIES.has(category)
                ? { category }
                : {};
            const docs = await CommunityPost.find(filter).sort({ createdAt: -1 }).limit(100);
            return res.json({ success: true, posts: docs.map(serializePost), storage: "mongodb" });
        }

        const filtered = category && category !== "All"
            ? memoryPosts.filter((post) => post.category === category)
            : memoryPosts;
        res.json({ success: true, posts: filtered, storage: "memory" });
    } catch (error) {
        console.error("COMMUNITY LIST ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not load community posts." });
    }
});

// Create post
router.post("/", optionalAuth, async (req, res) => {
    try {
        const title = req.body?.title?.trim();
        const message = req.body?.message?.trim();
        const category = ALLOWED_CATEGORIES.has(req.body?.category) ? req.body.category : "Crops";

        if (!title || !message) {
            return res.status(400).json({ success: false, message: "Title and message are required." });
        }

        const authorName = await resolveAuthorName(req, req.body?.authorName);

        if (isDbReady()) {
            const post = await CommunityPost.create({
                title: title.slice(0, 140),
                message: message.slice(0, 2000),
                category,
                authorName,
                votes: 1,
                comments: []
            });
            return res.status(201).json({ success: true, post: serializePost(post) });
        }

        const post = {
            id: `mem-${Date.now()}`,
            title: title.slice(0, 140),
            message: message.slice(0, 2000),
            category,
            authorName,
            votes: 1,
            comments: [],
            createdAt: new Date().toISOString()
        };
        memoryPosts.unshift(post);
        res.status(201).json({ success: true, post });
    } catch (error) {
        console.error("COMMUNITY CREATE ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not create post." });
    }
});

// Upvote post
router.post("/:id/vote", async (req, res) => {
    try {
        const { id } = req.params;
        if (isDbReady()) {
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ success: false, message: "Invalid post ID." });
            }
            const post = await CommunityPost.findByIdAndUpdate(
                id,
                { $inc: { votes: 1 } },
                { new: true }
            );
            if (!post) {
                return res.status(404).json({ success: false, message: "Post not found." });
            }
            return res.json({ success: true, post: serializePost(post) });
        }

        const post = memoryPosts.find((item) => item.id === id);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found." });
        }
        post.votes += 1;
        res.json({ success: true, post });
    } catch (error) {
        console.error("COMMUNITY VOTE ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not update vote." });
    }
});

// Add comment
router.post("/:id/comments", optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const text = req.body?.text?.trim();
        if (!text) {
            return res.status(400).json({ success: false, message: "Comment cannot be empty." });
        }

        const authorName = await resolveAuthorName(req, req.body?.authorName);

        if (isDbReady()) {
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ success: false, message: "Invalid post ID." });
            }
            const post = await CommunityPost.findByIdAndUpdate(
                id,
                { $push: { comments: { text: text.slice(0, 500), authorName } } },
                { new: true }
            );
            if (!post) {
                return res.status(404).json({ success: false, message: "Post not found." });
            }
            return res.status(201).json({ success: true, post: serializePost(post) });
        }

        const post = memoryPosts.find((item) => item.id === id);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found." });
        }
        post.comments.push({ text: text.slice(0, 500), authorName, createdAt: new Date().toISOString() });
        res.status(201).json({ success: true, post });
    } catch (error) {
        console.error("COMMUNITY COMMENT ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not post comment." });
    }
});

module.exports = router;
