
import { useState, useRef } from 'react';
import { SelectedApp, AppSearchResult } from '@/utils/types';
import { searchAppleStore } from '@/utils/api';

export function useAppSearch() {
  const [searchResults, setSearchResults] = useState<AppSearchResult[]>([]);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const searchApp = async (searchTerm: string) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSearching(true);
    setError(null);
    setSearchResults([]);
    setCurrentResultIndex(0);

    try {
      // Determine if this is likely an app ID search (only digits)
      const isAppIdSearch = /^\d+$/.test(searchTerm);
      console.log(`Searching for ${isAppIdSearch ? "app ID" : "app name"}: ${searchTerm}`);

      const { results, error, status } = await searchAppleStore(searchTerm, controller.signal);

      if (controller.signal.aborted) return;
      
      if (error) {
        if (error === "connection_error") {
          setError(`🚫 Connection failed! Could not reach our app search service. 
          
          This might happen if:
          • The server isn't running (try starting it)
          • Your network connection is down
          • You're running in an environment where localhost:3001 isn't accessible
          
          Try again later or check your server status!`);
        } else if (status && status >= 500) {
          setError(`🔥 Server's having a meltdown (${status})! Our digital hamsters might be on strike. Try again in a bit.`);
        } else if (status && status >= 400) {
          setError(`🤔 Something's fishy with that search (${status}). Maybe try a different app name?`);
        } else if (error.includes("not found") || results.length === 0) {
          if (isAppIdSearch) {
            setError(`😅 No app found with ID "${searchTerm}". Double-check the app ID and try again.`);
          } else {
            setError(`😅 No app found with name "${searchTerm}". Try using the exact name from App Store, or search by app ID. 
            App IDs can be found in the app store URL, like: https://apps.apple.com/gb/app/glimpse-video-storytelling/id969793701.
            In this example, the ID is 969793701. Give that a try!`);
          }
        } else {
          setError(`🤷‍♂️ Well, that didn't work! ${error}. Maybe try again?`);
        }
        return;
      }
      
      if (results && results.length > 0) {
        setSearchResults(results);
        console.log(`Found ${results.length} results:`, results);
      } else {
        if (isAppIdSearch) {
          setError(`😕 No app found with ID "${searchTerm}". Double-check the app ID and try again.`);
        } else {
          setError(`😕 No app found with name "${searchTerm}". Try using the exact name from App Store, or search by app ID.
          App IDs can be found in the app store URL, like: https://apps.apple.com/gb/app/glimpse-video-storytelling/id969793701.
          In this example, the ID is 969793701. Give that a try!`);
        }
      }
    } catch (err) {
      console.error("Search error:", err);
      setError("🛑 Error connecting to search service. Is your internet connection ok? Try again in a moment.");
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
      setCurrentResultIndex(0);
    }
  };

  const previousResult = () => {
    if (currentResultIndex > 0) {
      setCurrentResultIndex(prevIndex => prevIndex - 1);
    } else {
      setCurrentResultIndex(searchResults.length - 1);
    }
  };

  const getCurrentResult = (): AppSearchResult | null => {
    return searchResults.length > 0 ? searchResults[currentResultIndex] : null;
  };

  return {
    searchResults,
    currentResult: getCurrentResult(),
    currentResultIndex,
    isSearching,
    error,
    searchApp,
    resetSearch,
    nextResult,
    previousResult,
    hasMoreResults: searchResults.length > 1
  };
}
