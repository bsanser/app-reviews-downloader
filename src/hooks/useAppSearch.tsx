
import { useState } from 'react';
import { SelectedApp, AppSearchResult } from '@/utils/types';
import { searchAppleStore } from '@/utils/api';

export function useAppSearch() {
  const [searchResults, setSearchResults] = useState<AppSearchResult[]>([]);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchApp = async (searchTerm: string) => {
    setIsSearching(true);
    setError(null);
    setSearchResults([]);
    setCurrentResultIndex(0);
    
    try {
      const results = await searchAppleStore(searchTerm);
      if (results && results.length > 0) {
        setSearchResults(results);
      } else {
        setError(`No app found with name "${searchTerm}". Try using the exact name from App Store.`);
      }
    } catch (err) {
      setError("Error searching for app. Please try again.");
      console.error("Search error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const resetSearch = () => {
    setSearchResults([]);
    setCurrentResultIndex(0);
    setError(null);
  };

  const nextResult = () => {
    if (currentResultIndex < searchResults.length - 1) {
      setCurrentResultIndex(prevIndex => prevIndex + 1);
    } else {
      // If we're at the last result, cycle back to the first one
      setCurrentResultIndex(0);
    }
  };

  const getCurrentResult = (): AppSearchResult | null => {
    return searchResults.length > 0 ? searchResults[currentResultIndex] : null;
  };

  return {
    searchResults,
    currentResult: getCurrentResult(),
    isSearching,
    error,
    searchApp,
    resetSearch,
    nextResult,
    hasMoreResults: searchResults.length > 1
  };
}
