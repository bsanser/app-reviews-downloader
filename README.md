# App Reviews Downloader

A small tool to find an app/s on the Apple App Store and download all its reviews into a spreadsheet.
It runs a React UI, a Node/Express API, and a Python scraper.

![Screenshot](assets/app_screenshot.png)

## What it does

- Searches for one or more apps on the Apple App Store
- Fetches its app reviews worldwide
- Exports them into a spreadsheet that can be downloaded

## Tech stack

**Frontend**
- React + TypeScript (Vite)
- shadcn-ui
- Tailwind CSS

**Backend**
- Node.js + Express
- Puppeteer (scraping / automation)
- Python (review scraping script)

## Run locally

### First time setup
```bash
# install JS deps
npm install

# create + activate a Python venv (example)
python -m venv .venv
source .venv/bin/activate

# install Python deps (if you have a requirements file)
pip install -r reviews-api/requirements.txt
```

### Daily run steps

**1) Activate virtual environment**
```bash
source .venv/bin/activate
```

**2) Start the frontend (Vite dev server)**
```bash
npm run dev
```

**3) Start the backend (Node server)**
```bash
npm run backend
```

**4) Run the Python scraper**
```bash
python reviews-api/reviews_api.py
```

> Tip: you’ll usually want these running in separate terminals.

## Roadmap

- [ ] **Review insights**
  - [ ] Use aspect-based sentiment analysis and categorise raw reviews into actionable buckets: bugs, feature requests, negative feedback, praise

- [ ] **Translation**
  - [ ] Automatically translate non-English reviews into English (store original + translated text)

- [ ] **More sources**
  - [ ] Google Play reviews
  - [ ] Add other review sources as needed

- [ ] **Reliability & performance**
  - [ ] Reuse Puppeteer sessions (pooling) instead of launching a new browser each time
  - [ ] Add retries + timeouts around scraping
  - [ ] Add health check endpoints
  - [ ] Improve error handling and user-facing messages

- [ ] **Operational polish**
  - [ ] One command to run everything (e.g., `npm run start:all`)
  - [ ] Standardize export format and output location
