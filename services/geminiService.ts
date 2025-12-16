
import { GoogleGenAI } from "@google/genai";
import { RawSentimentItem, SentimentReport, SourceType, ProcessedSourceData } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TARGET_SAMPLE_SIZE = 50;
const MIN_THRESHOLD = 40;

/**
 * Calculates the confidence penalty based on user's logic:
 * If < 40 items: Penalty = items / 50.
 * If >= 40 items: Penalty = 1.0 (No penalty).
 */
const calculateConfidencePenalty = (count: number): number => {
  if (count >= MIN_THRESHOLD) return 1.0;
  return count / TARGET_SAMPLE_SIZE;
};

/**
 * Quick lookup for company name based on ticker.
 */
export const lookupCompanyName = async (ticker: string): Promise<string> => {
  try {
    const prompt = `What is the official company name for the stock ticker "${ticker}"? Return ONLY the name (e.g., "Apple Inc." or "Nvidia Corporation"). If the ticker is invalid or unknown, return "Unknown".`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const text = response.text ? response.text.trim() : "";
    return text === "Unknown" ? "" : text;
  } catch (error) {
    console.error("Name lookup failed:", error);
    return "";
  }
};

/**
 * Core function to perform Deep Research via Gemini
 */
export const analyzeTickerSentiment = async (ticker: string): Promise<SentimentReport> => {
  
  // 1. Construct the Prompt with explicit JSON instructions
  // We request 'source_themes' to populate the Contribution Table's "Key Themes" column.
  const prompt = `
    Deep Research on sentiment for ${ticker} in the last 7 days.
    
    Goal: Retrieve and summarize recent items from:
    1. StockTwits posts (sentiment and discussion streams for ${ticker})
    2. Reddit threads/posts (r/stocks, r/wallstreetbets, etc.)
    3. News articles (major financial outlets)
    4. YouTube videos (transcripts/summaries)

    Aim for balance and diversity (bullish/bearish).
    Try to find up to ${TARGET_SAMPLE_SIZE} items per source if possible, but prioritize quality and recentness.
    
    For each item, analyze the sentiment polarity (-1.0 to +1.0).

    CRITICAL OUTPUT INSTRUCTION:
    You must output the result strictly as a VALID JSON object. Do not include markdown formatting or code blocks.
    
    The JSON must follow this structure:
    {
      "company_name": "Full legal name of the company (e.g. Apple Inc. for AAPL)",
      "summary": "A high-level executive summary of the sentiment found across all sources.",
      "source_themes": {
        "StockTwits": "Brief phrase (max 10 words) summarizing key themes on StockTwits",
        "Reddit": "Brief phrase (max 10 words) summarizing key themes on Reddit",
        "News": "Brief phrase (max 10 words) summarizing key themes in News",
        "YouTube": "Brief phrase (max 10 words) summarizing key themes on YouTube"
      },
      "items": [
        {
          "source": "StockTwits" | "Reddit" | "News" | "YouTube",
          "title": "Title or main text",
          "snippet": "Relevant excerpt",
          "date": "Relative or absolute date",
          "polarity": number (-1.0 to 1.0),
          "url": "Source URL if available"
        }
      ]
    }
  `;

  try {
    // 2. Call Gemini with Google Search Grounding
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are a specialized financial sentiment analyst using Deep Research capabilities. You are objective, thorough, and precise with sentiment scoring. You always return raw JSON.",
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No data received from Gemini.");

    // 3. Robust JSON Parsing
    let cleanedText = resultText.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/^```json/, '').replace(/```$/, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```/, '').replace(/```$/, '');
    }
    
    // Define temporary interface for the raw JSON response
    interface RawGeminiResponse {
        company_name?: string;
        summary: string;
        source_themes?: Record<string, string>;
        items: RawSentimentItem[];
    }

    let rawData: RawGeminiResponse;
    try {
        rawData = JSON.parse(cleanedText);
    } catch (e) {
        console.error("JSON Parse Error. Raw text:", resultText);
        throw new Error("Failed to parse analysis results. The model did not return valid JSON.");
    }
    
    // 4. Post-Processing & Calculation
    const sourceGroups: Record<string, RawSentimentItem[]> = {
      [SourceType.StockTwits]: [],
      [SourceType.Reddit]: [],
      [SourceType.News]: [],
      [SourceType.YouTube]: [],
    };

    // Group items
    if (rawData.items && Array.isArray(rawData.items)) {
        rawData.items.forEach(item => {
        const s = Object.values(SourceType).find(v => item.source.includes(v.split('/')[0])) || SourceType.News;
        if (sourceGroups[s]) {
            sourceGroups[s].push(item);
        }
        });
    }

    const numSources = Object.values(SourceType).length;

    const processedSources: ProcessedSourceData[] = Object.values(SourceType).map(source => {
      let items = sourceGroups[source] || [];
      
      if (items.length > TARGET_SAMPLE_SIZE) {
        items = items.slice(0, TARGET_SAMPLE_SIZE);
      }

      const count = items.length;
      
      // Calculate Average Polarity
      const totalPolarity = items.reduce((sum, item) => sum + item.polarity, 0);
      const rawAverage = count > 0 ? totalPolarity / count : 0;

      // Calculate Confidence Penalty
      const penalty = calculateConfidencePenalty(count);

      // Final Source Score: S_src = average(p_i) * 100 * confidence_penalty
      const finalScore = rawAverage * 100 * penalty;

      // Contribution (Assuming equal weight for 4 sources: 25%)
      const contribution = finalScore / numSources;

      // Key Themes (Safe lookup)
      const themeKey = Object.keys(rawData.source_themes || {}).find(k => k.includes(source.split('/')[0])) || source;
      const keyThemes = rawData.source_themes?.[themeKey] || "Mixed sentiment.";

      return {
        source,
        items,
        itemCount: count,
        rawAverageSentiment: rawAverage,
        confidencePenalty: penalty,
        finalScore,
        contribution,
        keyThemes
      };
    });

    // Calculate Overall Weighted Score
    const overallScore = processedSources.reduce((sum, s) => sum + s.contribution, 0);

    return {
      ticker: ticker.toUpperCase(),
      companyName: rawData.company_name || ticker.toUpperCase(),
      timestamp: new Date().toISOString(),
      summary: rawData.summary || "No summary available.",
      sources: processedSources,
      overallScore
    };

  } catch (error) {
    console.error("Deep Research Failed:", error);
    throw error;
  }
};
