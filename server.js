
import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001;
const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://localhost:5001";

app.use(cors({ exposedHeaders: ["X-Review-Summaries"] }));
app.use(express.json());

app.get("/api/search-app", async (req, res) => {
  const query = req.query.q;
  if (!query) {
    return res.status(400).json({ error: "Missing query parameter" });
  }

  try {
    const isAppId = /^\d+$/.test(query);

    // Use lookup endpoint for numeric IDs, search endpoint for name queries
    const url = isAppId
      ? `https://itunes.apple.com/lookup?id=${query}&entity=software`
      : `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=software&limit=10&country=us`;

    console.log(`==== App ${isAppId ? "ID" : "Name"} Search ====`);
    console.log(`Query: ${query}`);
    console.log(`URL: ${url}`);

    const response = await fetch(url);
    if (!response.ok) {
      return res.json([]);
    }

    const data = await response.json();
    const results = (data.results || [])
      .filter((item) => item.kind === "software" || item.wrapperType === "software")
      .map((item) => ({
        id: String(item.trackId),
        name: item.trackName,
        icon: item.artworkUrl512 || item.artworkUrl100 || item.artworkUrl60,
      }))
      .filter((item) => item.id && item.name && item.icon);

    console.log(`Search results: ${results.length} found`);
    res.json(results);
  } catch (error) {
    console.error("Search error details:", error);
    res.status(500).json({ error: "Failed to fetch search results" });
  }
});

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
