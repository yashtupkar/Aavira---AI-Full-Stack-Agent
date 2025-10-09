const express = require("express");
const router = express.Router();
const WorkspaceAgent = require("../services/WorkspaceAgent"); // Adjust path as needed
const Chat = require("../models/ChatSchema"); // Your Chat model
const Project = require("../models/ProjectSchema"); // Your Project model

// SSE Route for streaming WorkspaceAgent responses
router.get("/stream-workspace-agent/:sessionId", async (req, res) => {
  const { sessionId } = req.params;

  // Set headers for SSE
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    // Get the chat and check if there's a pending user message
    const chat = await Chat.findOne({ sessionId });
    if (!chat) {
      res.write(
        `event: error\ndata: ${JSON.stringify({
          message: "Chat not found",
        })}\n\n`
      );
      return res.end();
    }

    // Get the last user message
    const lastMessage = chat.messages[chat.messages.length - 1];
    if (!lastMessage || lastMessage.role !== "user") {
      res.write(
        `event: error\ndata: ${JSON.stringify({
          message: "No user message to process",
        })}\n\n`
      );
      return res.end();
    }

    const userInput = lastMessage.content;

    // Send started event
    res.write(
      `event: started\ndata: ${JSON.stringify({
        message: "Processing your request...",
      })}\n\n`
    );

    // Call WorkspaceAgent with sessionId - THIS WAS THE BUG
    const responseStream = await WorkspaceAgent(userInput, sessionId);
    let fullResponse = "";

    // Listen to the stream
    responseStream.on("data", (chunk) => {
      try {
        const parsed = JSON.parse(chunk.toString());
        const content = parsed.content;

        if (content) {
          fullResponse += content;

          // Send the streaming response to frontend
          res.write(
            `event: response\ndata: ${JSON.stringify({
              text: fullResponse,
            })}\n\n`
          );
        }
      } catch (err) {
        console.error("Error parsing stream chunk:", err);
      }
    });

    responseStream.on("end", async () => {
      try {
        // Get the current flow state to check if we're ready to generate
        const flowState = await WorkspaceAgent.getFlowState(sessionId);

        if (flowState && flowState.stage === "generatingPrompt") {
          // Save the acknowledgment message
          chat.messages.push({ role: "assistant", content: fullResponse });
          await chat.save();

          res.write(
            `event: progress\ndata: ${JSON.stringify({
              step: "Generating optimized prompt...",
            })}\n\n`
          );

          // Call WorkspaceAgent again to generate final prompt
          const promptStream = await WorkspaceAgent("", sessionId);
          let finalPrompt = "";

          promptStream.on("data", (chunk) => {
            try {
              const parsed = JSON.parse(chunk.toString());
              const content = parsed.content;
              if (content) {
                finalPrompt += content;

                // Stream the prompt generation to frontend
                res.write(
                  `event: prompt\ndata: ${JSON.stringify({
                    text: finalPrompt,
                  })}\n\n`
                );
              }
            } catch (err) {
              console.error("Error parsing prompt stream:", err);
            }
          });

          promptStream.on("end", async () => {
            // Save the final prompt
            chat.messages.push({ role: "assistant", content: finalPrompt });
            chat.metadata.status = "completed";
            await chat.save();

            // Update project with the optimized prompt
            const project = await Project.findOne({ sessionId });
            if (project) {
              project.optimizedPrompt = finalPrompt;
              await project.save();
            }

            res.write(
              `event: complete\ndata: ${JSON.stringify({
                message: "Prompt generation complete",
                prompt: finalPrompt,
                chat: chat,
              })}\n\n`
            );
            res.end();
          });

          promptStream.on("error", (err) => {
            console.error("Prompt generation error:", err);
            res.write(
              `event: error\ndata: ${JSON.stringify({
                message: "Failed to generate prompt",
              })}\n\n`
            );
            res.end();
          });
        } else {
          // Not done yet, save the response and continue
          chat.messages.push({ role: "assistant", content: fullResponse });
          await chat.save();

          res.write(
            `event: complete\ndata: ${JSON.stringify({
              message: "Response complete",
              chat: chat,
            })}\n\n`
          );
          res.end();
        }
      } catch (err) {
        console.error("Error saving response:", err);
        res.write(
          `event: error\ndata: ${JSON.stringify({
            message: "Failed to save response",
          })}\n\n`
        );
        res.end();
      }
    });

    responseStream.on("error", (err) => {
      console.error("Stream error:", err);
      res.write(
        `event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`
      );
      res.end();
    });

    // Handle client disconnect
    req.on("close", () => {
      responseStream.destroy();
      res.end();
    });
  } catch (error) {
    console.error("WorkspaceAgent error:", error);
    res.write(
      `event: error\ndata: ${JSON.stringify({ message: error.message })}\n\n`
    );
    res.end();
  }
});

// POST Route to initiate WorkspaceAgent conversation
router.post("/start", async (req, res) => {
  const { sessionId, userPrompt } = req.body;

  try {
    // Validate required fields
    if (!sessionId || !userPrompt) {
      return res.status(400).json({
        success: false,
        error: "sessionId and userPrompt are required",
      });
    }

    // Create or get existing chat
    let chat = await Chat.findOne({ sessionId });
    if (!chat) {
      chat = new Chat({
        sessionId,
        messages: [],
        metadata: { status: "pending" },
      });
    }

    // Add user message
    chat.messages.push({ role: "user", content: userPrompt });
    chat.metadata.status = "processing";
    await chat.save();

    res.json({
      success: true,
      message: "WorkspaceAgent started",
      sessionId,
    });
  } catch (error) {
    console.error("Error starting WorkspaceAgent:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// POST Route to continue WorkspaceAgent conversation
router.post("/continue", async (req, res) => {
  const { sessionId, answer } = req.body;

  try {
    // Validate required fields
    if (!sessionId || !answer) {
      return res.status(400).json({
        success: false,
        error: "sessionId and answer are required",
      });
    }

    const chat = await Chat.findOne({ sessionId });
    if (!chat) {
      return res.status(404).json({
        success: false,
        error: "Chat not found",
      });
    }

    // Add user answer
    chat.messages.push({ role: "user", content: answer });
    await chat.save();

    res.json({
      success: true,
      message: "Answer recorded",
      sessionId,
    });
  } catch (error) {
    console.error("Error continuing conversation:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// GET Route to get conversation history
router.get("/history/:sessionId", async (req, res) => {
  const { sessionId } = req.params;

  try {
    const history = await WorkspaceAgent.getHistory(sessionId);
    res.json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// DELETE Route to clear conversation
router.delete("/clear/:sessionId", async (req, res) => {
  const { sessionId } = req.params;

  try {
    const result = await WorkspaceAgent.clearHistory(sessionId);

    // Also clear the chat messages if needed
    const chat = await Chat.findOne({ sessionId });
    if (chat) {
      chat.messages = [];
      chat.metadata.status = "pending";
      await chat.save();
    }

    res.json(result);
  } catch (error) {
    console.error("Error clearing history:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// POST Route to regenerate last response
router.post("/regenerate/:sessionId", async (req, res) => {
  const { sessionId } = req.params;

  try {
    // This will trigger a new stream, so you'd typically call this
    // and then connect to the SSE endpoint
    res.json({
      success: true,
      message:
        "Regeneration initiated. Connect to SSE endpoint to receive the response.",
      sessionId,
    });
  } catch (error) {
    console.error("Error regenerating response:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
