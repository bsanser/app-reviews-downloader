import { SelectedApp, ReviewSummary, AppSearchResult } from "./types";
import { APPS_INFO } from "./constants";

// Empty string = same-origin (Vercel Function). Local dev: set VITE_API_BASE_URL=http://localhost:3001
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const searchCache = new Map<string, AppSearchResult[]>();

// Calls the iTunes Search API directly from the browser (CORS-enabled, no Node proxy needed)
export const searchAppleStore = async (searchTerm: string, signal?: AbortSignal): Promise<{ results: AppSearchResult[]; error?: string; status?: number }> => {
  const cached = searchCache.get(searchTerm);
  if (cached) return { results: cached, status: 200 };

  const normalizedTerm = searchTerm.trim().toLowerCase();
  const localMatch = APPS_INFO.find(app => app.name.toLowerCase() === normalizedTerm);
  if (localMatch) {
    return { results: [{ id: localMatch.id, name: localMatch.name, icon: localMatch.icon, developer: localMatch.developer }], status: 200 };
  }

  try {
    const isAppId = /^\d+$/.test(searchTerm);
    const url = isAppId
      ? `https://itunes.apple.com/lookup?id=${encodeURIComponent(searchTerm)}&entity=software`
      : `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&entity=software&limit=10&country=us`;

    const response = await fetch(url, { signal });
    const status = response.status;

    if (!response.ok) {
      return { results: [], error: "Search failed", status };
    }

    const data = await response.json();
    const results: AppSearchResult[] = (data.results || [])
      .filter((item: any) => item.kind === "software" || item.wrapperType === "software")
      .map((item: any) => ({
        id: String(item.trackId),
        name: item.trackName,
        icon: item.artworkUrl100 || item.artworkUrl60 || item.artworkUrl512,
        developer: item.artistName,
      }))
      .filter((item: AppSearchResult) => item.id && item.name && item.icon);

    if (results.length === 0) {
      return { results: [], error: "App not found", status };
    }

    searchCache.set(searchTerm, results);
    return { results, status };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return { results: [], status: 0 };
    }
    console.error("Error searching App Store:", error);
    return { results: [], error: "connection_error", status: 0 };
  }
};

// Fetches reviews and returns summaries + a blob URL for the spreadsheet download
export const fetchAppReviews = async (
  selectedApps: SelectedApp[]
): Promise<{ results: ReviewSummary[]; downloadUrl?: string; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/fetch-reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apps: selectedApps }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const errorCode = data.error || "Unknown error";
      if (errorCode === "backend_sleeping") {
        throw new Error("backend_sleeping");
      }
      throw new Error(errorCode);
    }

    const summariesHeader = response.headers.get("X-Review-Summaries") || "[]";
    const results: ReviewSummary[] = JSON.parse(summariesHeader);

    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);

    return { results, downloadUrl };
  } catch (error) {
    console.error("Error fetching app reviews:", error);
    const message = error instanceof Error && error.message === "backend_sleeping"
      ? "The server may be waking up from a little siesta 🦫 Wait 30 seconds and try again."
      : "Failed to fetch app reviews. Please try again later.";
    return { results: [], error: message };
  }
};

export const downloadReviewsSpreadsheet = (downloadUrl: string, filename: string): void => {
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(downloadUrl);
};
