import { SelectedApp, ReviewSummary, AppSearchResult } from "./types";


// Api call to Node server to search the relevant app info in the App Store 
export const searchAppleStore = async (searchTerm: string): Promise<AppSearchResult[]> => {
  try {
    const response = await fetch(`http://localhost:3001/api/search-app?q=${encodeURIComponent(searchTerm)}`);
    if (!response.ok) throw new Error("Search failed");

    const data: AppSearchResult[] = await response.json();
    return data;
  } catch (error) {
    console.error("Error searching App Store:", error);
    return [];
  }
};

// Api call to Python backend via Express (fetch reviews and summaries)
export const fetchAppReviews = async (
  selectedApps: SelectedApp[]
): Promise<{ results: ReviewSummary[]; error?: string }> => {
  try {
    const response = await fetch("http://localhost:3001/api/fetch-reviews", {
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

  results.forEach((result) => {
    if (!result.spreadsheet) {
      alert(`😅 Couldn't find a spreadsheet for ${result.appName}. Maybe it needs more love...`);
      return;
    }

    const encodedFilename = encodeURIComponent(result.spreadsheet);
    const url = `http://localhost:3001/api/download/${encodedFilename}`;
    const link = document.createElement("a");
    link.href = url;
    link.download = result.spreadsheet;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
};
