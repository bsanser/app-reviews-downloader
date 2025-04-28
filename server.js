import express from "express";
import cors from "cors";
import puppeteer from "puppeteer";
import { Readable } from "stream";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get("/api/search-app", async (req, res) => {
  const query = req.query.q;
  if (!query) {
    return res.status(400).json({ error: "Missing query parameter" });
  }

  try {
    const browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();

    const isAppId = /^\d+$/.test(query);
    const url = isAppId
      ? `https://apps.apple.com/app/id${query}`
      : `https://www.apple.com/us/search/${encodeURIComponent(query)}?src=globalnav`;

    await page.goto(url, { waitUntil: "networkidle2" });

    const results = await page.evaluate((isAppId) => {
      if (isAppId) {
        const name = document.querySelector("h1.product-header__title")?.textContent?.trim();
        const icon = document.querySelector(".product-hero__media img")?.getAttribute("src");
        const id = window.location.href.match(/id(\d+)/)?.[1];

        return name && icon && id ? [{ id, name, icon }] : [];
      } else {
        const items = [];
        const products = document.querySelectorAll("#exploreCurated .rf-serp-curated-product");
        
        products.forEach((el, i) => {
          const name = el.querySelector("a.rf-serp-productname-link")?.textContent?.trim();
          const href = el.querySelector("a.rf-serp-productname-link")?.getAttribute("href") || "";
          const icon = el.querySelector(".rf-serp-productimage img.rf-serp-explore-image")?.getAttribute("src") || "";

          const idMatch = href.match(/id(\d+)/);
          const id = idMatch ? idMatch[1] : `missing-id-${i}`;

          if (name && icon && id) {
            items.push({ id, name, icon });
          }
        });

        return items;
      }
    }, isAppId);

    await browser.close();
    res.json(results);
  } catch (error) {
    console.error("❌ Puppeteer scraping failed:", error);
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
      const response = await fetch("http://localhost:5001/fetch-reviews", {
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
