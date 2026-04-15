const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const GROQ_API_KEY = process.env.GROQ_API_KEY;

// 🧠 GROQ CALL FUNCTION
async function callGroq(messages) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages,
      temperature: 0.7
    })
  });

  const data = await response.json();

  if (!data.choices) {
    throw new Error("Invalid response from Groq API");
  }

  return data.choices[0].message.content;
}

// ✅ TEST ROUTE
app.get("/api/test", (req, res) => {
  res.json({ message: "API working" });
});


// 🚀 GENERATE CAROUSEL
app.post("/api/generate", async (req, res) => {
  console.log("🔥 GENERATE HIT");

  try {
    const { idea } = req.body;

    const content = await callGroq([
      {
        role: "user",
        content: `Create 5 slides about "${idea}"

Return ONLY JSON array:
[
{"headline":"Short title","body":"Short explanation"},
{"headline":"...","body":"..."},
{"headline":"...","body":"..."},
{"headline":"...","body":"..."},
{"headline":"Final tip","body":"Actionable advice"}
]`
      }
    ]);

    console.log("AI RAW:", content);

    // ✅ Extract JSON safely
    const match = content.match(/\[[\s\S]*\]/);

    if (!match) {
      throw new Error("AI did not return valid JSON");
    }

    const slides = JSON.parse(match[0]);

    res.json({ slides });

  } catch (err) {
    console.error("❌ GENERATE ERROR:", err.message);

    // ✅ fallback (so app NEVER crashes)
    res.json({
      slides: [
        { headline: "Oops!", body: "AI failed. Try again." },
        { headline: "Tip 1", body: "Keep inputs simple." },
        { headline: "Tip 2", body: "Retry generation." },
        { headline: "Tip 3", body: "Check API key." },
        { headline: "Done", body: "You're good to go!" }
      ]
    });
  }
});


// 🔄 REGENERATE SLIDE
app.post("/api/regenerate", async (req, res) => {
  console.log("🔥 REGENERATE HIT");

  try {
    const { idea, slideNum } = req.body;

    const content = await callGroq([
      {
        role: "user",
        content: `Regenerate slide ${slideNum} for "${idea}"

Return ONLY JSON:
{"headline":"Better title","body":"Improved explanation"}`
      }
    ]);

    console.log("AI RAW:", content);

    // ✅ Extract JSON safely
    const match = content.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error("Invalid JSON from AI");
    }

    const slide = JSON.parse(match[0]);

    res.json({ slide });

  } catch (err) {
    console.error("❌ REGENERATE ERROR:", err.message);

    // fallback
    res.json({
      slide: {
        headline: "Retry",
        body: "AI failed to regenerate. Try again."
      }
    });
  }
});


// 🚀 START SERVER
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});