import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch"; // ✅ FIX 1

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/* ✅ HEALTH CHECK (important for deployment) */
app.get("/", (req, res) => {
  res.send("🚀 NeuroMeet AI Backend is running");
});

/* 🔥 MAIN CHAT API */
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  console.log("[Server] Message:", message);

  if (!message?.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    console.error("[Server] Missing API Key");
    return res.status(500).json({ error: "API key not configured." });
  }

  try {
    /* ⏱️ TIMEOUT CONTROL */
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
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "NeuroMeet AI",
        },
        body: JSON.stringify({
          model: "openai/gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content:
                "You are NeuroMeet AI, a smart meeting assistant. Give short, helpful, professional responses.",
            },
            { role: "user", content: message },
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

app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);