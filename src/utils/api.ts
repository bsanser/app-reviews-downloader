import axios from "axios";
import { SelectedApp, ReviewSummary, AppSearchResult } from "./types";
import { APPS_INFO } from "./constants";

// Function to search the App Store via Apple's search page
export const searchAppleStore = async (searchTerm: string): Promise<AppSearchResult[]> => {
  try {
    // This would typically make a server request, but for now we'll simulate it
    // In a real implementation, you'd make a server-side request to Apple's search page
    console.log(`Searching for ${searchTerm} on Apple Store...`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Create a mock response with multiple results based on the search term
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    // Filter from our constants list apps that match the search term
    const filteredApps = APPS_INFO.filter(app => 
      app.name.toLowerCase().includes(lowerSearchTerm) || 
      app.developer?.toLowerCase().includes(lowerSearchTerm)
    );
    
    if (filteredApps.length > 0) {
      return filteredApps;
    }
    
    // If no matches in our constant list, create some mock results
    const mockResults: AppSearchResult[] = [
      {
        id: `app-${Date.now()}-1`,
        name: `${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)} App`,
        icon: `https://is1-ssl.mzstatic.com/image/thumb/Purple116/v4/8c/a3/52/8ca352e8-9b9a-6449-c807-32a321750aa7/AppIcon-0-0-1x_U007emarketing-0-0-0-7-0-0-sRGB-0-0-0-GLES2_U002c0-512MB-85-220-0-0.png/256x256bb.jpg`,
        developer: "Developer Inc."
      },
      {
        id: `app-${Date.now()}-2`,
        name: `Lite ${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)}`,
        icon: `https://is1-ssl.mzstatic.com/image/thumb/Purple126/v4/a4/b8/5a/a4b85a1c-898e-2959-468a-6ac13bda8d6f/AppIcon-0-0-1x_U007emarketing-0-0-0-7-0-0-sRGB-0-0-0-GLES2_U002c0-512MB-85-220-0-0.png/256x256bb.jpg`,
        developer: "App Studio Ltd."
      },
      {
        id: `app-${Date.now()}-3`,
        name: `Pro ${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)}`,
        icon: `https://is1-ssl.mzstatic.com/image/thumb/Purple126/v4/be/f2/8a/bef28a39-938e-cb31-c6cc-75d5431ec3de/AppIcon-0-0-1x_U007emarketing-0-0-0-7-0-0-sRGB-0-0-0-GLES2_U002c0-512MB-85-220-0-0.png/230x0w.webp`,
        developer: "Tech Solutions"
      }
    ];
    
    return mockResults;
  } catch (error) {
    console.error("Error searching App Store:", error);
    return [];
  }
};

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
