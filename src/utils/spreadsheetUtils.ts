
import * as XLSX from 'xlsx';
import { SelectedApp, ReviewSummary } from './types';

// Generate mock review data for demo purposes
const generateMockReviews = (appName: string, count: number = 20) => {
  const countries = ['US', 'GB', 'CA', 'AU', 'DE', 'FR', 'JP', 'BR', 'IN', 'RU'];
  const ratings = [1, 2, 3, 4, 5];
  const titles = [
    "Love this app!",
    "Could be better",
    "Needs improvement",
    "Best app ever",
    "Disappointing experience",
    "Great functionality",
    "Not worth the download",
    "Amazing features"
  ];
  const bodies = [
    "This app has been really helpful in my daily routine.",
    "While it has some good features, there are still bugs to fix.",
    "I can't imagine using any other app for this purpose.",
    "The latest update broke several key features.",
    "The developers are responsive and fix issues quickly.",
    "Would recommend to anyone looking for this kind of functionality.",
    "Still waiting for dark mode and better performance.",
    "Intuitive interface and smooth operation."
  ];
  
  return Array.from({ length: count }, (_, i) => ({
    date: new Date(Date.now() - Math.random() * 10000000000).toISOString().split('T')[0],
    country: countries[Math.floor(Math.random() * countries.length)],
    user_rating: ratings[Math.floor(Math.random() * ratings.length)],
    title: titles[Math.floor(Math.random() * titles.length)],
    body: bodies[Math.floor(Math.random() * bodies.length)],
    vote_sum: Math.floor(Math.random() * 50),
    vote_count: Math.floor(Math.random() * 100),
    app_version: `${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 10)}`
  }));
};

export const generateReviewsSpreadsheet = (
  selectedApps: SelectedApp[],
  results: ReviewSummary[]
): void => {
  try {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Process each successful app
    selectedApps.forEach((app, index) => {
      const result = results.find(r => r.appName === app.name);
      
      // Skip failed apps
      if (!result || result.status === "failed") return;
      
      // Generate mock reviews for demo purposes
      // In a real app, this would use actual data from the backend
      const reviewCount = result.totalReviews > 100 ? 100 : result.totalReviews; // Limit to 100 for demo
      const reviews = generateMockReviews(app.name, reviewCount);
      
      // Create a worksheet from the reviews
      const worksheet = XLSX.utils.json_to_sheet(reviews);
      
      // Add the worksheet to the workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, app.name);
    });
    
    // Generate and download the XLSX file
    XLSX.writeFile(workbook, "app_store_reviews.xlsx");
  } catch (error) {
    console.error("Error generating spreadsheet:", error);
    alert("Failed to generate spreadsheet. Please try again.");
  }
};
