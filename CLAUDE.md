# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a three-process app for downloading App Store reviews into an Excel spreadsheet:

1. **React frontend** (Vite + TypeScript) — user searches for iOS apps, selects them, triggers review download
2. **Node/Express backend** (`server.js`) — scrapes the App Store via Puppeteer, proxies requests to the Python service
3. **Python Flask API** (`reviews-api/`) — fetches reviews from the iTunes RSS API across all countries in parallel, writes `ios_multiple_apps_reviews.xlsx`

## Running locally

All three processes must run simultaneously in separate terminals. Activate the Python venv first.

```bash
# Terminal 1 — Python venv (required before starting Python service)
source .venv/bin/activate
python reviews-api/reviews_api.py   # Flask on :5001

# Terminal 2
npm run backend                      # Express on :3001

# Terminal 3
npm run dev                          # Vite on :5173
```

Other useful commands:
```bash
npm run build     # Production build
npm run lint      # ESLint
```

## Architecture & data flow

```
Browser → React (Vite :5173)
            ↓
         Express server.js (:3001)
            ├── GET /api/search-app  → Puppeteer scrapes apple.com/search or apps.apple.com/us/app/id{id}
            ├── POST /api/fetch-reviews  → proxies to Python Flask (:5001) /fetch-reviews
            └── GET /api/download/:filename  → proxies to Flask /download/:filename
                    ↓
              Python Flask (:5001)
                  ├── POST /fetch-reviews  → fetch_reviews_for_apps() in generate_reviews.py
                  │       → ThreadPoolExecutor hits iTunes RSS API for every country code
                  │       → writes ios_multiple_apps_reviews.xlsx (one sheet per app)
                  └── GET /download/:filename  → sends file from cwd
```

**Frontend API calls** live in `src/utils/api.ts`. The base URL defaults to `http://localhost:3001` and can be overridden with `VITE_API_BASE_URL`.

**App search** supports both app name search (scrapes `/us/search/`) and numeric App ID lookup (scrapes `/us/app/id{id}`).

**Review output** is always `ios_multiple_apps_reviews.xlsx` in the `reviews-api/` working directory (wherever `python reviews-api/reviews_api.py` is run from). Each app gets its own sheet named after a sanitized version of the app name (max 31 chars, alphanumeric + underscores).

## Key files

| File | Purpose |
|---|---|
| `server.js` | Express server — Puppeteer scraper + proxy to Python |
| `reviews-api/generate_reviews.py` | Core review fetching logic, iTunes RSS API, Excel generation |
| `reviews-api/reviews_api.py` | Flask entrypoint, routes |
| `src/utils/api.ts` | All frontend→backend API calls |
| `src/utils/types.ts` | Shared TypeScript types (`SelectedApp`, `ReviewSummary`, etc.) |
| `src/utils/constants.ts` | Hardcoded sample apps (used for autocomplete suggestions) |
| `src/pages/Index.tsx` | Main page — orchestrates the full user flow |

## Important caveats

- `spreadsheetUtils.ts` contains a `generateMockReviews` function used for a local demo fallback — actual reviews come from the Python backend, not this file.
- The Node backend launches a new Puppeteer browser instance per search request (no pooling) — this is slow for rapid searches.
- The Excel file is saved to the **cwd where Python runs**, not the project root — run the Python process from `reviews-api/` or adjust paths accordingly.
