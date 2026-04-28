import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());

// ✅ HEALTH CHECK
app.get("/", (req, res) => {
  res.send("🚀 NeuroMeet AI Backend is running");
});

// ✅ CHAT API
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    console.error("❌ Missing API key");
    return res.status(500).json({ error: "API key not configured" });
  }

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // ✅ FIXED MODEL (VERY IMPORTANT)
          model: "openai/gpt-4o-mini",

          messages: [
            {
              role: "system",
              content:
                "You are NeuroMeet AI, a smart assistant. Give short, helpful answers.",
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
      }
    );

    // ❗ Handle API errors properly
    if (!response.ok) {
      const errText = await response.text();
      console.error("❌ OpenRouter Error:", errText);
      return res.status(500).json({
        reply: "⚠️ AI service error. Try again later.",
      });
    }

    const data = await response.json();

    const reply =
      data?.choices?.[0]?.message?.content || "⚠️ No response from AI";

    res.json({ reply });

  } catch (error) {
    console.error("❌ Server crash:", error.message);
    res.status(500).json({
      reply: "❌ Server error. Check backend.",
    });
  }
});

// ✅ START SERVER
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});