import { SelectedApp, ReviewSummary, AppSearchResult } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

// Api call to Node server to search the relevant app info in the App Store
export const searchAppleStore = async (searchTerm: string): Promise<{ results: AppSearchResult[]; error?: string; status?: number }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/search-app?q=${encodeURIComponent(searchTerm)}`);
    const status = response.status;

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error || "Search failed";
      return { results: [], error: errorMessage, status };
    }

    const data: AppSearchResult[] = await response.json();

    if (!data || data.length === 0) {
      return { results: [], error: "App not found", status };
    }

    return { results: data, status };
  } catch (error) {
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
