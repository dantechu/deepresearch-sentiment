
export enum SourceType {
  StockTwits = 'StockTwits',
  Reddit = 'Reddit',
  News = 'News',
  YouTube = 'YouTube'
}

export interface RawSentimentItem {
  source: string;
  title: string;
  snippet: string;
  date: string;
  polarity: number; // -1 to 1
  url?: string;
}

export interface ProcessedSourceData {
  source: SourceType;
  items: RawSentimentItem[];
  rawAverageSentiment: number;
  itemCount: number;
  confidencePenalty: number;
  finalScore: number; // -100 to 100
  contribution: number; // Impact on overall score (e.g., score * weight)
  keyThemes: string; // Summary of themes for this source
}

export interface SentimentReport {
  ticker: string;
  companyName: string;
  timestamp: string;
  sources: ProcessedSourceData[];
  overallScore: number;
  summary: string;
}

export interface HistoryItem {
  timestamp: string;
  score: number;
}

export type AnalysisStatus = 'idle' | 'searching' | 'processing' | 'complete' | 'error';
