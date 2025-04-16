
import { useState } from 'react';
import { SelectedApp } from '@/utils/types';
import { searchAppleStore } from '@/utils/api';

export function useAppSearch() {
  const [searchResults, setSearchResults] = useState<SelectedApp | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchApp = async (searchTerm: string) => {
    setIsSearching(true);
    setError(null);
    setSearchResults(null);
    
    try {
      const result = await searchAppleStore(searchTerm);
      if (result) {
        setSearchResults(result);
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
    setSearchResults(null);
    setError(null);
  };

  return {
    searchResults,
    isSearching,
    error,
    searchApp,
    resetSearch
  };
}
