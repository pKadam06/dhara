const express = require("express");
const router = express.Router();

const DATA_GOV_KEY = process.env.DATA_GOV_KEY || "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b";
const RESOURCE = "9ef84268-d588-465a-a308-a864a43d0070";

const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

function toTitleCase(value) {
    return value
        .trim()
        .toLowerCase()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function getCached(key) {
    const entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.at > CACHE_TTL_MS) {
        cache.delete(key);
        return null;
    }
    return entry.value;
}

async function fetchMarketRecords({ state, commodityFilter, date, limit = 100 }) {
    const params = new URLSearchParams({
        "api-key": DATA_GOV_KEY,
        format: "json",
        limit: String(limit)
    });
    if (state) {
        params.set("filters[state]", state);
    }
    if (commodityFilter) {
        params.set("filters[commodity]", commodityFilter);
    }
    if (date) {
        params.set("filters[arrival_date]", date);
    }

    const url = `https://api.data.gov.in/resource/${RESOURCE}?${params.toString()}`;
    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));
    return {
        ok: response.ok,
        status: response.status,
        records: Array.isArray(data.records) ? data.records : [],
        total: Number(data.total || 0)
    };
}

router.get("/", async (req, res) => {
    try {
        const state = (req.query.state || "").trim();
        const commodity = (req.query.commodity || req.query.q || "").trim();
        const requestedDate = (req.query.date || "").trim();

        const cacheKey = `${state.toLowerCase()}|${commodity.toLowerCase()}|${requestedDate}`;
        const cached = getCached(cacheKey);
        if (cached) {
            return res.json(cached);
        }

        const commodityTitle = commodity ? toTitleCase(commodity) : "";
        let result = await fetchMarketRecords({
            state,
            commodityFilter: commodityTitle,
            date: requestedDate,
            limit: 100
        });

        if (!result.ok) {
            return res.status(result.status === 429 ? 429 : 502).json({
                success: false,
                message: result.status === 429
                    ? "Market price API rate limit reached. Please try again shortly."
                    : "Market price service is temporarily unavailable."
            });
        }

        let records = result.records;
        let usedFallbackDate = false;

        // If exact date returned nothing, retry without date filter.
        if (!records.length && requestedDate) {
            const retry = await fetchMarketRecords({
                state,
                commodityFilter: commodityTitle,
                date: "",
                limit: 100
            });
            if (retry.ok) {
                records = retry.records;
                usedFallbackDate = true;
            }
        }

        // If server-side commodity filter found nothing (e.g., user searched by market/state/partial name),
        // fall back to broader fetch + client-side substring filtering.
        if (!records.length && commodity) {
            const broader = await fetchMarketRecords({
                state,
                commodityFilter: "",
                date: "",
                limit: 100
            });
            if (broader.ok) {
                const term = commodity.toLowerCase();
                records = broader.records.filter((item) => {
                    const haystack = [
                        item.commodity || "",
                        item.variety || "",
                        item.market || "",
                        item.state || "",
                        item.district || ""
                    ].join(" ").toLowerCase();
                    return haystack.includes(term);
                });
            }
        }

        const payload = {
            success: true,
            usedFallbackDate,
            records: records.slice(0, 40)
        };
        cache.set(cacheKey, { at: Date.now(), value: payload });
        res.json(payload);
    } catch (error) {
        console.error("MARKET ERROR:", error.message);
        res.status(500).json({ success: false, message: "Could not load market prices." });
    }
});

module.exports = router;
