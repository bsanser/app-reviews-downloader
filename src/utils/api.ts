
import axios from "axios";
import { SelectedApp, ReviewSummary } from "./types";

// This is a mock API that simulates fetching reviews from the Python backend
// In a real implementation, you would create a backend API using the Python code
export const fetchAppReviews = async (
  selectedApps: SelectedApp[]
): Promise<{ results: ReviewSummary[]; error?: string }> => {
  try {
    // Simulating API request with a delay
    await new Promise((resolve) => setTimeout(resolve, 3000));
    
    // Random success/failure for demo purposes
    const results: ReviewSummary[] = selectedApps.map((app) => {
      const isSuccess = Math.random() > 0.2; // 80% success rate
      const totalReviews = isSuccess ? Math.floor(Math.random() * 3000) + 200 : 0;
      const countryCount = isSuccess ? Math.floor(Math.random() * 25) + 5 : 0;
      
      return {
        appName: app.name,
        totalReviews,
        countryCount,
        status: isSuccess ? "success" : "failed",
      };
    });

    // Simulate random overall failure case (~10% chance)
    if (Math.random() < 0.1) {
      throw new Error("API request failed");
    }

    return { results };
  } catch (error) {
    console.error("Error fetching app reviews:", error);
    return {
      results: [],
      error: "Failed to fetch app reviews. Please try again later."
    };
  }
};

import { generateReviewsSpreadsheet } from "./spreadsheetUtils";

// In a real implementation, this would be an API call to download the file
export const downloadReviewsSpreadsheet = (
  selectedApps: SelectedApp[],
  results: ReviewSummary[]
): void => {
  generateReviewsSpreadsheet(selectedApps, results);
};
