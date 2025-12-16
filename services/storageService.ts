
import { HistoryItem } from '../types';

const STORAGE_KEY_PREFIX = 'deep_research_history_';

/**
 * Retrieves the sentiment history for a specific ticker from localStorage.
 */
export const getHistory = (ticker: string): HistoryItem[] => {
  if (!ticker) return [];
  try {
    const key = `${STORAGE_KEY_PREFIX}${ticker.toUpperCase()}`;
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : [];
  } catch (e) {
    console.error("Failed to load history", e);
    return [];
  }
};

/**
 * Saves a new sentiment score to the ticker's history in localStorage.
 * Maintains a maximum of 50 entries.
 */
export const saveHistory = (ticker: string, score: number): HistoryItem[] => {
  if (!ticker) return [];
  try {
    const key = `${STORAGE_KEY_PREFIX}${ticker.toUpperCase()}`;
    const currentHistory = getHistory(ticker);
    
    const newItem: HistoryItem = {
      timestamp: new Date().toISOString(),
      score
    };

    // Append new item and limit to last 50 entries
    const updatedHistory = [...currentHistory, newItem].slice(-50);
    
    localStorage.setItem(key, JSON.stringify(updatedHistory));
    return updatedHistory;
  } catch (e) {
    console.error("Failed to save history", e);
    return [];
  }
};
