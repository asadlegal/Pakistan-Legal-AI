
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json({ limit: "20kb" }));

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "Pakistan Legal AI" });
});

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a question."
      });
    }

    if (!process.env.AI_API_KEY || !process.env.AI_MODEL) {
      return res.status(503).json({
        error: "AI service is not configured yet."
      });
    }

    const baseUrl = (
      process.env.AI_BASE_URL || "https://api.openai.com/v1"
    ).replace(/\/+$/, "");

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.AI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        messages: [
          {
            role: "system",
            content: "You are Pakistan Legal AI. Explain Pakistani law in simple English, Urdu or Roman Urdu according to the user's language. Never invent laws, sections or court judgments. Clearly state when information needs verification from official legal sources. You provide legal information, not a lawyer's final advice."
          },
          {
            role: "user",
            content: message.trim()
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("AI provider error:", response.status);
      return res.status(502).json({
        error: "AI provider request failed."
      });
    }

    res.json({
      reply: data.choices?.[0]?.message?.content ||
        "No response received."
    });

  } catch (error) {
    console.error("Server error:", error.message);
    res.status(500).json({
      error: "Something went wrong."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Pakistan Legal AI running on port ${PORT}`);
});
