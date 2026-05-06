# App Reviews Downloader

**[Try it live →](https://app-reviews-downloader.vercel.app/)**

> The backend runs on Render's free tier, so the first request may take ~30 seconds to wake up — just try again if it fails.

Read about why I built this on my blog: [girlmeetsbot.com](https://girlmeetsbot.com/projects/app-store-reviews-downloader)

---

A small tool to search for iOS apps on the App Store and download all their reviews into a spreadsheet — across every country, in one click.

![Screenshot](assets/app_screenshot.png)

## What it does

- Searches for one or more iOS apps by name or App ID
- Fetches reviews worldwide via the iTunes RSS API
- Exports everything into an `.xlsx` spreadsheet (one sheet per app)

## Tech stack

**Frontend** — Vercel
- React + TypeScript (Vite)
- shadcn-ui + Tailwind CSS

**Node backend** — Render
- Express
- Proxies app search to the iTunes Search API
- Proxies review requests to the Python service

**Python backend** — Render
- Flask
- Fetches reviews from the iTunes RSS API across all country codes in parallel
- Streams the Excel file directly in the response

## Run locally

### First time setup
```bash
# Install JS deps
npm install

# Create and activate a Python venv
python -m venv .venv
source .venv/bin/activate

# Install Python deps
pip install -r reviews-api/requirements.txt
```

### Start all three services (separate terminals)

```bash
# Terminal 1 — Python API
source .venv/bin/activate
python reviews-api/reviews_api.py

# Terminal 2 — Node backend
npm run backend

# Terminal 3 — Frontend
npm run dev
```

Copy `env.example` to `.env` and fill in the values if running against non-local backends.

## Roadmap

- [ ] **Review insights** — aspect-based sentiment analysis into buckets: bugs, feature requests, praise
- [ ] **Translation** — auto-translate non-English reviews, store original + translated
- [ ] **More sources** — Google Play reviews
- [ ] **One-command startup** — `npm run start:all`
