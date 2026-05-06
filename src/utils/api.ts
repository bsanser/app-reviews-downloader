import { SelectedApp, ReviewSummary, AppSearchResult, FetchReviewsResponse } from "./types";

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

// Api call to Python backend via Express (fetch reviews and summaries)
export const fetchAppReviews = async (
  selectedApps: SelectedApp[]
): Promise<{ results: ReviewSummary[]; downloadKey?: string; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/fetch-reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ apps: selectedApps }),
    });

    const data: FetchReviewsResponse = await response.json();
    if (!response.ok) {
      throw new Error((data as any).error || "Unknown error");
    }

    return { results: data.results, downloadKey: data.downloadKey };
  } catch (error) {
    console.error("Error fetching app reviews:", error);
    return {
      results: [],
      error: "Failed to fetch app reviews. Please try again later.",
    };
  }
};

export const downloadReviewsSpreadsheet = (downloadKey: string, filename: string): void => {
  const url = `${API_BASE_URL}/api/download/${encodeURIComponent(downloadKey)}`;
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
