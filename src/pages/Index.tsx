
import React, { useState, useEffect } from "react";
import { AppSearchInput } from "@/components/AppSearchInput";
import { SelectedAppsList } from "@/components/SelectedAppsList";
import { ProcessingIndicator } from "@/components/ProcessingIndicator";
import { ResultsSummary } from "@/components/ResultsSummary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileSpreadsheet } from "lucide-react";
import { SelectedApp, ProcessingState, ReviewSummary } from "@/utils/types";
import { fetchAppReviews, downloadReviewsSpreadsheet } from "@/utils/api";

const Index = () => {
  const [selectedApps, setSelectedApps] = useState<SelectedApp[]>([]);
  const [processing, setProcessing] = useState<ProcessingState>({
    isProcessing: false,
    progress: 0,
    status: "",
    results: [],
  });

  const handleAppSelect = (app: SelectedApp) => {
    // Don't add if already in the list
    if (selectedApps.some((a) => a.id === app.id)) {
      return;
    }
    setSelectedApps([...selectedApps, app]);
  };

  const handleRemoveApp = (appId: string) => {
    setSelectedApps(selectedApps.filter((app) => app.id !== appId));
  };

  const handleDownload = () => {
    if (selectedApps.length === 0) return;
    
    // Start the processing animation
    setProcessing({
      isProcessing: true,
      progress: 0,
      status: "Initializing review harvester...",
      results: [],
    });

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setProcessing((prev) => {
        const newProgress = Math.min(prev.progress + Math.floor(Math.random() * 5) + 1, 95);
        let newStatus = prev.status;
        
        if (newProgress > 10 && newProgress <= 30) {
          newStatus = "Connecting to App Store servers...";
        } else if (newProgress > 30 && newProgress <= 60) {
          newStatus = "Harvesting reviews from different countries...";
        } else if (newProgress > 60 && newProgress <= 85) {
          newStatus = "Processing and organizing reviews...";
        } else if (newProgress > 85) {
          newStatus = "Generating spreadsheet...";
        }
        
        return { ...prev, progress: newProgress, status: newStatus };
      });
    }, 200);

    // Fetch reviews
    fetchAppReviews(selectedApps)
      .then(({ results, error }) => {
        clearInterval(progressInterval);
        
        // Complete the progress animation
        setProcessing((prev) => ({ 
          ...prev, 
          progress: 100,
          status: "Completed!",
          results: results || [],
          error
        }));
        
        // After a short delay, show the results
        setTimeout(() => {
          setProcessing((prev) => ({ 
            ...prev, 
            isProcessing: false,
          }));
        }, 500);
      })
      .catch(() => {
        clearInterval(progressInterval);
        setProcessing((prev) => ({ 
          ...prev, 
          isProcessing: false,
          error: "Something went wrong while harvesting reviews."
        }));
      });
  };

  const handleReset = () => {
    setProcessing({
      isProcessing: false,
      progress: 0,
      status: "",
      results: [],
    });
  };

  const handleDownloadSpreadsheet = () => {
    downloadReviewsSpreadsheet(selectedApps, processing.results);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary to-background py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground font-poppins mb-3">ReviewHarvest</h1>
          <p className="text-xl text-muted-foreground">
            Harvest app reviews from around the world in seconds!
          </p>
        </div>
        
        <Card className="border-harvest/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-harvest" />
              App Review Harvester
            </CardTitle>
            <CardDescription>
              Select apps from the App Store and download their reviews in a spreadsheet
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {processing.isProcessing ? (
              <ProcessingIndicator progress={processing.progress} status={processing.status} />
            ) : processing.results.length > 0 || processing.error ? (
              <ResultsSummary 
                results={processing.results} 
                onReset={handleReset}
                onDownload={handleDownloadSpreadsheet}
                error={processing.error}
              />
            ) : (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search for apps</label>
                  <AppSearchInput onAppSelect={handleAppSelect} disabled={processing.isProcessing} />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium">Selected Apps</label>
                    <span className="text-xs text-muted-foreground">
                      {selectedApps.length} app{selectedApps.length !== 1 ? 's' : ''} selected
                    </span>
                  </div>
                  <div className="border rounded-md p-4 bg-white/50 min-h-[120px]">
                    <SelectedAppsList 
                      selectedApps={selectedApps} 
                      onRemoveApp={handleRemoveApp}
                      disabled={processing.isProcessing}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
          
          {!processing.isProcessing && processing.results.length === 0 && !processing.error && (
            <CardFooter>
              <Button 
                onClick={handleDownload} 
                disabled={selectedApps.length === 0} 
                className="w-full"
              >
                <Download className="mr-2 h-4 w-4" />
                Harvest Reviews
              </Button>
            </CardFooter>
          )}
        </Card>
        
        <footer className="text-center text-sm text-muted-foreground">
          <p>Created with ❤️ | Personal Project</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
