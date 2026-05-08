
import React, { useState, useEffect, useRef, FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ImageOff } from "lucide-react";
import { SelectedApp } from "@/utils/types";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSearch } from "@/hooks/useAppSearch";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AppSearchInputProps {
  onAppSelect: (app: SelectedApp) => void;
  disabled: boolean;
}

export function AppSearchInput({ onAppSelect, disabled }: AppSearchInputProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { 
    currentResult, 
    currentResultIndex,
    isSearching, 
    error, 
    searchApp, 
    resetSearch, 
    nextResult,
    previousResult,
    hasMoreResults
  } = useAppSearch();

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    const trimmed = searchTerm.trim();
    if (trimmed.length >= 3) {
      debounceTimer.current = setTimeout(() => searchApp(trimmed), 400);
    }
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [searchTerm]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      searchApp(trimmed);
    }
  };

  const handleSelectApp = (app: SelectedApp) => {
    onAppSelect(app);
    resetSearch();
    setSearchTerm("");
  };

  const handleTryNext = () => {
    nextResult();
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "/placeholder.svg";
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Enter app name or ID..."
          disabled={disabled}
          className="flex-1"
        />
        <Button type="submit" disabled={disabled || isSearching || !searchTerm.trim()}>
          <Search className="mr-2 h-4 w-4" />
          Search
        </Button>
      </form>

      {isSearching && (
        <Card className="p-4">
          <Skeleton className="h-4 w-32 mb-3" />
          <div className="flex items-center gap-3 p-2">
            <Skeleton className="w-10 h-10 rounded-lg shrink-0" />
            <div className="flex flex-col gap-2 flex-1">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </Card>
      )}

      {error && (
        <Alert variant="destructive" className="text-sm">
          <AlertDescription className="whitespace-pre-line">{error}</AlertDescription>
        </Alert>
      )}

      {currentResult && (
        <Card className="p-4">
          <div className="text-sm font-medium mb-2">Found this app:</div>
          <div 
            className="flex items-center gap-3 p-2 hover:bg-muted rounded-md cursor-pointer"
            onClick={() => handleSelectApp({
              id: currentResult.id,
              name: currentResult.name,
              icon: currentResult.icon
            })}
          >
            {currentResult.icon ? (
              <img 
                src={currentResult.icon} 
                alt={`${currentResult.name} icon`}
                className="w-10 h-10 rounded-lg object-contain"
                onError={handleImageError}
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <ImageOff className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
            <div>
              <div className="font-medium">{currentResult.name}</div>
              {currentResult.developer && (
                <div className="text-xs text-muted-foreground">{currentResult.developer}</div>
              )}
            </div>
          </div>
          <div className="mt-2 flex justify-between">
            <div className="space-x-2">
              {currentResultIndex > 0 && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={previousResult}
                >
                  Previous result
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={hasMoreResults ? handleTryNext : resetSearch}
              >
                {hasMoreResults ? "Try next result" : "No, search again"}
              </Button>
            </div>
            <Button 
              size="sm" 
              onClick={() => handleSelectApp({
                id: currentResult.id,
                name: currentResult.name,
                icon: currentResult.icon
              })}
            >
              Yes, add this app
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
