import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());

/* ✅ HEALTH CHECK */
app.get("/", (req, res) => {
  res.send("🚀 NeuroMeet AI Backend is running");
});

/* 🔥 CHAT API */
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  console.log("[Server] Message:", message);

  if (!message?.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    console.error("[Server] Missing API key");
    return res.status(500).json({ error: "API key not configured." });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content:
                "You are NeuroMeet AI, a smart meeting assistant. Give short and helpful answers.",
            },
            {
              role: "user",
              content: message,
            },
          ],
          max_tokens: 200,
        }),
      }
    );

    clearTimeout(timeout);

    console.log("[Server] Status:", response.status);

    if (!response.ok) {
      const errText = await response.text();
      console.error("[Server] API Error:", errText);
      return res.status(502).json({
        error: "OpenRouter API failed",
        detail: errText,
      });
    }

    const data = await response.json();

    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      "⚠️ No response from AI.";

    console.log("[Server] Reply:", reply);

    res.json({ reply });
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("[Server] Timeout error");
      return res.status(504).json({ error: "Request timed out." });
    }

    console.error("[Server] Crash:", err.message);
    res.status(500).json({ error: "Server crashed." });
  }
});

/* ✅ START SERVER */
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});