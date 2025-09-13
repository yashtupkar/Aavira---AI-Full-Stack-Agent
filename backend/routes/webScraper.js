const express = require("express");
const router = express.Router();

router.post("/scrape", async (req, res) => {
  const { scrapeWebsite } = require("../webScrapper/scraper");
    const { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: "URL is required" });
    }
    try {
        const data = await scrapeWebsite(url);
        res.json(data);
    }
    catch (error) {
        console.error("Scraping error:", error);
        res.status(500).json({ error: "Failed to scrape the website" });
    }
});

module.exports = router;