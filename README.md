# App Reviews Downloader 🔍

> Your one-stop shop for scraping and analyzing app reviews! Built with Node.js, Express, and Puppeteer magic ✨

## What's This All About? 🤔

This project is a powerful review analysis tool that:
- 🎯 Scrapes app data from Apple's App Store
- 📊 Downloads and processes review data
- 🔄 Communicates between Node.js and Python services
- 🚀 Provides a modern React frontend

### Tech Stack 🛠️

**Frontend:**
- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

**Backend:**
- Node.js/Express
- Puppeteer for web scraping
- Python service for data processing
- RESTful API architecture

## Roadmap & Improvements 🎯

We're constantly improving! Here's what's on our radar:

1. **Product Improvements**
   - [ ] Get actionable insights from reviews
   - [ ] Add Android app reviews
   - [ ] Add other sources for reviews

2. **Performance Optimization**
   - [ ] Implement browser instance pooling
   - [ ] Add Redis caching for search results
   - [ ] Add request compression

2. **Reliability & Scaling**
   - [ ] Add health check endpoints
   - [ ] Implement circuit breakers
   - [ ] Add request timeouts and retries

3. **Security**
   - [ ] Add rate limiting
   - [ ] Enhance input validation
   - [ ] Implement request sanitization


## Quick Start Guide 🚀

1. **Prerequisites**
   ```bash
   # Install Node.js (if you haven't already)
   nvm install node
   
   # Clone the repo
   git clone <YOUR_GIT_URL>
   cd <YOUR_PROJECT_NAME>
   
   # Install dependencies
   npm install
   ```

2. **Environment Setup**
   ```bash
   # Create a .env file
   PORT=3001
   PYTHON_SERVICE_URL=http://localhost:5001
   ```

3. **Start the Services**
   ```bash
   # Start the Node.js server
   npm run dev
   
   # In a separate terminal, start the Python service
   cd reviews-api
   python app.py
   ```

## Development Options 💻

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/ece07fc8-d079-4638-90ca-37604cf589fe) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.



## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/ece07fc8-d079-4638-90ca-37604cf589fe) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
