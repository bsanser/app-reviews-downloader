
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
  // Fire-and-forget: wake the Python backend while the user reads the UI
  useEffect(() => { fetch("/api/warmup").catch(() => {}); }, []);

  const [selectedApps, setSelectedApps] = useState<SelectedApp[]>([]);
  const [processing, setProcessing] = useState<ProcessingState>({
    isProcessing: false,
    progress: 0,
    status: "",
    results: [],
    error: null,
    hasFinished: false,
  });

  const handleAppSelect = (app: SelectedApp) => {
    if (selectedApps.some((a) => a.id === app.id)) return;
    setSelectedApps([...selectedApps, app]);
  };

  const handleRemoveApp = (appId: string) => {
    setSelectedApps(selectedApps.filter((app) => app.id !== appId));
  };

  const handleDownload = () => {
    if (selectedApps.length === 0) return;

    setProcessing({
      isProcessing: true,
      progress: 0,
      status: "Initializing review harvester...",
      results: [],
      error: null,
      hasFinished: false,
    });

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

    fetchAppReviews(selectedApps)
      .then(({ results, downloadUrl, error }) => {
        clearInterval(progressInterval);

        const success = !!results && results.length > 0;

        setProcessing({
          isProcessing: false,
          progress: 100,
          status: success ? "Completed!" : "No reviews found.",
          results: results || [],
          downloadUrl,
          error,
          hasFinished: true,
        });
      })
      .catch(() => {
        clearInterval(progressInterval);
        setProcessing({
          isProcessing: false,
          progress: 100,
          status: "Failed",
          results: [],
          error: "Something went wrong while harvesting reviews.",
          hasFinished: true,
        });
      });
  };

  const handleReset = () => {
    setSelectedApps([]);
    setProcessing({
      isProcessing: false,
      progress: 0,
      status: "",
      results: [],
      error: null,
      hasFinished: false,
    });
  };

  const handleDownloadSpreadsheet = () => {
    if (processing.downloadUrl) {
      const appNames = processing.results
        .filter((r) => r.status === "success")
        .map((r) => r.appName.toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9]/g, ""))
        .join("_");
      const filename = `ios_reviews_${appNames}.xlsx`;
      downloadReviewsSpreadsheet(processing.downloadUrl, filename);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary to-background py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-3">App Reviews Retriever</h1>
          <p className="text-xl text-muted-foreground">
          Select apps from the App Store and download their reviews from all around the world to a spreadsheet
          </p>
        </div>

        <Card className="border-harvest/20 shadow-lg">
          <CardHeader>
            <CardDescription>
            </CardDescription>
          </CardHeader>

          <CardContent>
            {processing.isProcessing ? (
              <ProcessingIndicator progress={processing.progress} status={processing.status} />
            ) : processing.hasFinished ? (
              <ResultsSummary 
                results={processing.results} 
                onReset={handleReset}
                onDownload={handleDownloadSpreadsheet}
                error={processing.error}
              />
            ) : (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search for iOS apps:</label>
                  <AppSearchInput onAppSelect={handleAppSelect} disabled={processing.isProcessing} />
                  <p className="text-xs text-muted-foreground"> (Android apps coming soon!)</p>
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

          {!processing.isProcessing && !processing.hasFinished && (
            <CardFooter>
              <Button 
                onClick={handleDownload} 
                disabled={selectedApps.length === 0} 
                className="w-full"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Reviews
              </Button>
            </CardFooter>
          )}
        </Card>

      </div>
    </div>
  );
};

export default Index;
