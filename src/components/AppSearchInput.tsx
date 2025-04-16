
import React, { useState, FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { SelectedApp } from "@/utils/types";
import { Card } from "@/components/ui/card";
import { useAppSearch } from "@/hooks/useAppSearch";

interface AppSearchInputProps {
  onAppSelect: (app: SelectedApp) => void;
  disabled: boolean;
}

export function AppSearchInput({ onAppSelect, disabled }: AppSearchInputProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { searchResults, isSearching, error, searchApp, resetSearch } = useAppSearch();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      searchApp(searchTerm.trim());
    }
  };

  const handleSelectApp = (app: SelectedApp) => {
    onAppSelect(app);
    resetSearch();
    setSearchTerm("");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Enter app name..."
          disabled={disabled || isSearching}
          className="flex-1"
        />
        <Button type="submit" disabled={disabled || isSearching || !searchTerm.trim()}>
          <Search className="mr-2 h-4 w-4" />
          Search
        </Button>
      </form>

      {isSearching && (
        <div className="text-center py-4 text-muted-foreground">
          <p>Searching for "{searchTerm}"...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-4 text-destructive">
          <p>{error}</p>
        </div>
      )}

      {searchResults && (
        <Card className="p-4">
          <div className="text-sm font-medium mb-2">Found this app:</div>
          <div 
            className="flex items-center gap-3 p-2 hover:bg-muted rounded-md cursor-pointer"
            onClick={() => handleSelectApp(searchResults)}
          >
            <img 
              src={searchResults.icon} 
              alt={`${searchResults.name} icon`}
              className="w-10 h-10 rounded-lg"
            />
            <div>
              <div className="font-medium">{searchResults.name}</div>
              <div className="text-xs text-muted-foreground">Is this the app you were looking for?</div>
            </div>
          </div>
          <div className="mt-2 flex justify-between">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={resetSearch}
            >
              No, search again
            </Button>
            <Button 
              size="sm" 
              onClick={() => handleSelectApp(searchResults)}
            >
              Yes, add this app
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
