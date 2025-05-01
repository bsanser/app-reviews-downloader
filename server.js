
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

    // Check if query contains only digits (app ID)
    const isAppId = /^\d+$/.test(query);
    
    // Use different URLs based on whether it's an ID or name search
    let url;
    if (isAppId) {
      url = `https://apps.apple.com/us/app/id${query}`;
      console.log("==== App ID Search ====");
      console.log(`Query: ${query}`);
      console.log(`URL: ${url}`);
    } else {
      url = `https://www.apple.com/us/search/${encodeURIComponent(query)}?src=globalnav`;
      console.log("==== App Name Search ====");
      console.log(`Query: ${query}`);
      console.log(`URL: ${url}`);
    }

    console.log("Navigating to page...");
    await page.goto(url, { waitUntil: "networkidle2" });
    console.log("Page loaded");

    // Add more detailed logging for page inspection
    if (isAppId) {
      const pageTitle = await page.title();
      console.log(`Page title: ${pageTitle}`);
      
      // Log if we're on an error page
      const isNotFound = await page.evaluate(() => {
        return document.body.textContent.includes("The page you're looking for cannot be found");
      });
      
      if (isNotFound) {
        console.log("App ID not found - Apple returned 404 page");
        await browser.close();
        return res.json([]);
      }
    }

    const results = await page.evaluate((isAppId) => {
      if (isAppId) {
        // Direct app page scraping with improved selectors
        const name = document.querySelector("h1.product-header__title")?.textContent?.trim() || 
                    document.querySelector("h1.app-header__title")?.textContent?.trim();
        
        // Try different possible selectors for the app icon
        const iconSelectors = [
          ".product-hero__media img", 
          ".app-header__image img",
          ".we-artwork__image"
        ];
        
        let icon = null;
        for (const selector of iconSelectors) {
          const img = document.querySelector(selector);
          if (img && img.getAttribute("src")) {
            icon = img.getAttribute("src");
            break;
          }
        }
        
        const id = window.location.href.match(/id(\d+)/)?.[1];
        
        console.log("App page data found:", { name, icon, id });
        return name && icon && id ? [{ id, name, icon }] : [];
      } else {
        // Search results page scraping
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

    console.log("Search results:", results);
    
    if (results.length === 0) {
      console.log("No results found");
    }

    await browser.close();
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
