const express = require("express");
const router = express.Router();
const enhancePrompt = require("../services/promptEnhancer");

router.post("/enhance-prompt", async (req, res) => { 
    try {
        const prompt = req.body.prompt;
        if (!prompt) {
            return res.status(400).json({ error: "Prompt is required" });
        }
        const enhancedPrompt = await enhancePrompt(prompt);
        res.json({ enhancedPrompt });
        console.log("Enhanced Prompt:", enhancedPrompt);
        
    } catch (error) {
        console.error("Error enhancing prompt:", error);
        res.status(500).json({ error: "Failed to enhance prompt" });

        
    }
});

module.exports = router;

