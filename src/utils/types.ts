
export interface AppInfo {
  id: string;
  name: string;
  icon: string;
  developer: string;
}

export interface SelectedApp {
  id: string;
  name: string;
  icon: string;
}

export interface ReviewSummary {
  appName: string;
  totalReviews: number;
  countryCount: number;
  status: "success" | "failed";
}

export interface FetchReviewsResponse {
  results: ReviewSummary[];
  downloadKey: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  progress: number;
  status: string;
  results: ReviewSummary[];
  downloadKey?: string;
  error?: string | null;
  hasFinished?: boolean;
}

export interface AppSearchResult {
  id: string;
  name: string;
  icon: string;
  developer?: string;
}

export interface AppSearchResponse {
  results: AppSearchResult[];
}
