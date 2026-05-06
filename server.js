
import express from "express";
import cors from "cors";
import { Readable } from "stream";

const app = express();
const PORT = process.env.PORT || 3001;
const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://localhost:5001";

app.use(cors());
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

app.get("/api/download/:filename", async (req, res) => {
    const { filename } = req.params;
  
    try {
      const response = await fetch(`http://localhost:5001/download/${filename}`);
      if (!response.ok) {
        return res.status(404).send("File not found");
      }
  
      const buffer = await response.arrayBuffer();
      const stream = Readable.from(Buffer.from(buffer));
  
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      stream.pipe(res);
    } catch (err) {
      console.error("Error downloading file:", err);
      res.status(500).send("Download failed");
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
  
      const data = await response.json();
      res.json(data);
    } catch (err) {
      console.error("❌ Error contacting Python backend:", err);
      res.status(500).json({ error: "Review fetch failed" });
    }
  });

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
