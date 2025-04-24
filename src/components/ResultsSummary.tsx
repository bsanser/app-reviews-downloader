
import React from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReviewSummary } from "@/utils/types";

interface ResultsSummaryProps {
  results: ReviewSummary[];
  onReset: () => void;
  onDownload: () => void;
  error?: string;
}

export function ResultsSummary({ results, onReset, onDownload, error }: ResultsSummaryProps) {
  if (error) {
    return (
      <div className="flex flex-col items-center space-y-6 p-6 animate-fade-in">
        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Em_-_Hydrochoerus_hydrochaeris_-_1.jpg/640px-Em_-_Hydrochoerus_hydrochaeris_-_1.jpg" 
          alt="Confused capybara" 
          className="w-48 h-48 object-cover rounded-full  border-harvest" 
        />
        <div className="text-center">
          <h3 className="text-xl font-bold mb-2">Oops! Something went wrong</h3>
          <p className="mb-4">{error || "Failed to harvest app reviews. Don't worry, even capybaras have bad days!"}</p>
  
        </div>
        <Button onClick={onReset} variant="default">Try Again</Button>
      </div>
    );
  }

  if (results.length === 0) {
    return null;
  }

  const anySuccessful = results.some(result => result.status === "success");

  return (
    <div className="space-y-6 p-4 animate-fade-in">
      <h3 className="text-xl font-bold text-center">Results Summary</h3>
      
      <div className="space-y-4 mb-6">
        {results.map((result) => (
          <div 
            key={result.appName} 
            className="flex items-center p-4 bg-white rounded-lg shadow-sm border"
          >
            {result.status === "success" ? (
              <CheckCircle className="h-6 w-6 text-green-500 mr-3 flex-shrink-0" />
            ) : (
              <XCircle className="h-6 w-6 text-destructive mr-3 flex-shrink-0" />
            )}
            <div className="flex-1">
              <p className="font-medium">{result.appName}</p>
              {result.status === "success" ? (
                <p className="text-sm text-muted-foreground">
                  Found {result.totalReviews} reviews from {result.countryCount} different countries
                </p>
              ) : (
                <p className="text-sm text-destructive">Download failed</p>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button onClick={onReset} variant="outline">
          Get More Reviews
        </Button>
        {anySuccessful && (
          <Button onClick={onDownload} variant="default">
            Download Spreadsheet
          </Button>
        )}
      </div>
    </div>
  );
}
