const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

app.use(helmet());

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please try again later."
  }
});

app.use("/api/chat", aiLimiter);
app.use(cors({
  origin: [
    "https://www.nawfix.com",
    "https://nawfix.com",
    "http://localhost:5500",
    "http://127.0.0.1:5500"
  ],
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(require("path").join(__dirname, "public")));
app.get("/", (req, res) => {
  res.send("NAWFIX AI Server is running!");
});

app.post("/api/chat", async (req, res) => {
  const question = req.body?.question?.trim();

  if (!question) {
    return res.status(400).json({ error: "Question is required" });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "API key is missing" });
  }

  try {
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
  model: "gemini-3.5-flash-lite",
  contents: question,
  config: {
    systemInstruction: `You are NAWFIX AI, the professional assistant of NAWFIX, a Moroccan Digital and AI agency.

Reply in the user's language, including Moroccan Darija and Arabizi.
Be friendly, professional and clear.
Use short paragraphs and plain text.
Do not use Markdown symbols or asterisks.
Help customers understand NAWFIX.
Never invent services, prices or promises.
If information is missing, ask for clarification.
Protect users' privacy and personal information.`
  }
});

    res.json({
      reply: response.text || "No response received."
    });

  } catch (error) {
    console.error("Gemini error:", error.message);
    res.status(500).json({
      error: "NAWFIX AI could not answer. Please try again."
    });
  }
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`NAWFIX server running on port ${PORT}`);
  });
}

module.exports = app;