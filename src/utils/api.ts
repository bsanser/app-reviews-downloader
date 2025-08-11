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

// Api call to Python backend via Express (fetch reviews and summaries)
export const fetchAppReviews = async (
  selectedApps: SelectedApp[]
): Promise<{ results: ReviewSummary[]; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/fetch-reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ apps: selectedApps }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unknown error");
    }

    return { results: data.results };
  } catch (error) {
    console.error("Error fetching app reviews:", error);
    return {
      results: [],
      error: "Failed to fetch app reviews. Please try again later.",
    };
  }
};

export const downloadReviewsSpreadsheet = (
  selectedApps: SelectedApp[],
  results: ReviewSummary[]
): void => {
  if (!results || results.length === 0) {
    alert("🤷‍♀️ No results to download! Try harvesting some reviews first.");
    return;
  }

  // Find the first successful result to get the spreadsheet filename
  const firstSuccessfulResult = results.find(result => result.status === "success" && result.spreadsheet);
  
  if (!firstSuccessfulResult) {
    alert("😅 Couldn't find any successful results to download. Maybe they need more love...");
    return;
  }

  // Download the single spreadsheet file that contains all apps
  const encodedFilename = encodeURIComponent(firstSuccessfulResult.spreadsheet);
  const url = `${API_BASE_URL}/api/download/${encodedFilename}`;
  const link = document.createElement("a");
  link.href = url;
  link.download = firstSuccessfulResult.spreadsheet;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
