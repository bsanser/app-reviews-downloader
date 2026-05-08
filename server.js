
import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001;
const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://localhost:5001";

app.use(cors({ exposedHeaders: ["X-Review-Summaries"] }));
app.use(express.json());

// /api/search-app removed: browser now calls itunes.apple.com directly (CORS-enabled)

app.post("/api/fetch-reviews", async (req, res) => {
  const apps = req.body.apps;

  if (!apps || !Array.isArray(apps)) {
    return res.status(400).json({ error: "Missing apps array" });
  }

  try {
    const response = await fetch(`${PYTHON_API_URL}/fetch-reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apps }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      if (!err) {
        // Got HTML instead of JSON — Python service is likely starting up
        return res.status(503).json({ error: "backend_sleeping" });
      }
      return res.status(500).json({ error: err.error || "Review fetch failed" });
    }

    const summaries = response.headers.get("X-Review-Summaries") || "[]";
    const buffer = await response.arrayBuffer();

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("X-Review-Summaries", summaries);
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error("❌ Error contacting Python backend:", err);
    res.status(503).json({ error: "backend_sleeping" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
