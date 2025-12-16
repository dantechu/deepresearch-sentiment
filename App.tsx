
import React, { useState } from 'react';
import { Search, Activity, Cpu, AlertTriangle, ArrowRight, ThumbsUp, ThumbsDown, Calendar, TrendingUp, TrendingDown, Minus, CheckCircle2, Loader2 } from 'lucide-react';
import { analyzeTickerSentiment, lookupCompanyName } from './services/geminiService';
import { SentimentReport, AnalysisStatus, HistoryItem } from './types';
import { saveHistory, getHistory } from './services/storageService';
import SentimentChart from './components/SentimentChart';
import SourceList from './components/SourceList';
import ContributionTable from './components/ContributionTable';
import TrendChart from './components/TrendChart';

const App: React.FC = () => {
  const [ticker, setTicker] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [report, setReport] = useState<SentimentReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  // New state for company name preview
  const [previewName, setPreviewName] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const handleTickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTicker(e.target.value);
    setPreviewName(null); // Clear preview when user types
  };

  const handleTickerBlur = async () => {
    if (!ticker.trim()) return;
    if (previewName) return; // Already fetched

    setIsValidating(true);
    try {
        const name = await lookupCompanyName(ticker);
        if (name && !name.toLowerCase().includes("unknown")) {
            setPreviewName(name);
        }
    } catch (e) {
        console.error("Validation failed", e);
    } finally {
        setIsValidating(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;

    if (!process.env.API_KEY) {
        setError("API_KEY is missing from environment variables.");
        return;
    }

    setStatus('searching');
    setError(null);
    setReport(null);
    setFeedback(null);
    setHistory([]); // Reset current view history until loaded

    try {
      // Load previous history immediately for context
      const existingHistory = getHistory(ticker);
      setHistory(existingHistory);

      // Simulate "Thinking" phase for UX since Deep Research takes time
      const result = await analyzeTickerSentiment(ticker);
      setReport(result);
      
      // Save result and update history
      const updatedHistory = saveHistory(result.ticker, result.overallScore);
      setHistory(updatedHistory);

      setStatus('complete');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during deep research.");
      setStatus('error');
    }
  };

  const handleFeedback = (type: 'up' | 'down') => {
    if (!report) return;
    setFeedback(type);
    // Log feedback for model fine-tuning
    console.log(`[Feedback Log] Ticker: ${report.ticker}, Score: ${report.overallScore}, Rating: ${type}, Timestamp: ${new Date().toISOString()}`);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-12">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 sticky top-0 backdrop-blur z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <Cpu className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Multi-Source <span className="text-indigo-500">Sentiment Analysis</span>
            </h1>
          </div>
          <div className="text-xs font-mono text-zinc-500">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Search Section */}
        <div className="max-w-2xl mx-auto mb-12">
          <form onSubmit={handleSearch} className="relative group">
            <input
              type="text"
              value={ticker}
              onChange={handleTickerChange}
              onBlur={handleTickerBlur}
              placeholder="Enter Ticker (e.g., AAPL, NVDA, SPY)"
              className="w-full bg-zinc-900 border border-zinc-700 text-white text-lg rounded-xl pl-12 pr-20 py-4 shadow-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-zinc-600"
              disabled={status === 'searching' || status === 'processing'}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-zinc-500 group-focus-within:text-indigo-500 transition-colors" />
            
            {/* Validation Indicator/Name Preview inside Input */}
            <div className="absolute right-14 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
                {isValidating ? (
                    <Loader2 className="w-4 h-4 text-zinc-500 animate-spin" />
                ) : null}
            </div>

            <button 
                type="submit"
                disabled={status === 'searching' || status === 'processing' || !ticker}
                className="absolute right-2 top-2 bottom-2 bg-zinc-800 hover:bg-indigo-600 text-zinc-300 hover:text-white px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {status === 'searching' ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                    <ArrowRight className="w-5 h-5" />
                )}
            </button>
          </form>

          {/* Company Name Preview Badge */}
          {previewName && (
              <div className="mt-2 ml-1 animate-fade-in flex items-center gap-2 text-emerald-400 text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{ticker.toUpperCase()} - {previewName}</span>
              </div>
          )}

          <div className={`${previewName ? 'mt-2' : 'mt-3'} flex flex-wrap gap-4 justify-center text-xs text-zinc-500`}>
            <span className="flex items-center gap-1"><Activity className="w-3 h-3" /> Real-time Grounding</span>
            <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Multi-Source Analysis</span>
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> 7-Day Lookback</span>
          </div>
          
          <div className="mt-8 text-center p-4 bg-zinc-900/30 border border-zinc-800/50 rounded-lg">
            <p className="text-zinc-400 text-sm max-w-lg mx-auto leading-relaxed">
              <span className="text-zinc-300 font-medium">Methodology:</span> Analysis covers data from the <span className="text-zinc-200 font-medium">last 7 days</span>. 
              The Overall Sentiment Score is a weighted average of polarity across sources, automatically adjusted by a 
              <span className="text-zinc-200 font-medium"> confidence penalty</span> if data volume is low.
            </p>
          </div>
        </div>

        {/* Error State */}
        {status === 'error' && (
          <div className="max-w-2xl mx-auto bg-red-900/20 border border-red-800 text-red-200 p-4 rounded-lg flex items-center gap-3 mb-8">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Loading/Searching State */}
        {status === 'searching' && (
          <div className="max-w-2xl mx-auto text-center py-12">
             <div className="inline-block relative">
                <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
             </div>
             <h3 className="text-xl font-medium text-white mt-6">Conducting Deep Research</h3>
             <p className="text-zinc-400 mt-2 max-w-md mx-auto">
               Scanning StockTwits, Reddit, News, and YouTube for "{ticker}" over the last 7 days. 
               Analyzing sentiment polarity and applying confidence weighting...
             </p>
          </div>
        )}

        {/* Results Dashboard */}
        {report && status === 'complete' && (
          <div className="space-y-6 animate-fade-in">

            {/* Entity Header */}
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 pb-4 border-b border-zinc-800">
                <h2 className="text-4xl font-bold text-white tracking-tight">{report.ticker}</h2>
                <span className="text-xl text-zinc-500 font-light">{report.companyName}</span>
            </div>
            
            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Overall Score Card */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className={`absolute top-0 right-0 p-32 blur-3xl rounded-full opacity-10 ${report.overallScore >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                    <div>
                        <h2 className="text-zinc-400 text-sm font-medium uppercase tracking-wider">Overall Sentiment</h2>
                        <div className="flex items-baseline gap-2 mt-2">
                            <span className={`text-5xl font-bold font-mono ${report.overallScore >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {report.overallScore > 0 ? '+' : ''}{report.overallScore.toFixed(1)}
                            </span>
                            <span className="text-zinc-500 text-sm">/ 100</span>
                        </div>
                    </div>
                    <div className="mt-4">
                         <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-1000 ${report.overallScore >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
                                style={{ width: `${Math.abs(report.overallScore)}%` }}
                            />
                         </div>
                    </div>
                </div>

                {/* Summary Card with Feedback */}
                <div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col">
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-zinc-400 text-sm font-medium uppercase tracking-wider">Executive Summary</h2>
                             <div className="flex items-center gap-1.5 text-xs text-zinc-500 bg-zinc-800/50 px-2 py-1 rounded border border-zinc-800">
                                <Calendar className="w-3 h-3" />
                                <span>Last 7 Days</span>
                             </div>
                        </div>
                        <p className="text-zinc-200 leading-relaxed text-sm">
                            {report.summary}
                        </p>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t border-zinc-800/50 flex items-center justify-between">
                        <span className="text-xs text-zinc-500">Was this analysis helpful?</span>
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => handleFeedback('up')}
                                disabled={feedback !== null}
                                className={`p-1.5 rounded-md transition-all ${
                                    feedback === 'up' 
                                    ? 'bg-emerald-500/20 text-emerald-400' 
                                    : feedback === null 
                                        ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
                                        : 'opacity-50 text-zinc-600 cursor-not-allowed'
                                }`}
                                title="Helpful"
                            >
                                <ThumbsUp className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={() => handleFeedback('down')}
                                disabled={feedback !== null}
                                className={`p-1.5 rounded-md transition-all ${
                                    feedback === 'down' 
                                    ? 'bg-red-500/20 text-red-400' 
                                    : feedback === null 
                                        ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
                                        : 'opacity-50 text-zinc-600 cursor-not-allowed'
                                }`}
                                title="Not helpful"
                            >
                                <ThumbsDown className="w-4 h-4" />
                            </button>
                            {feedback && (
                                <span className="ml-2 text-xs text-zinc-500 animate-fade-in">Thanks for your feedback!</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Historical Trend Chart (Only if history exists) */}
            {history.length > 1 && (
                <div className="animate-fade-in space-y-2">
                    {/* Trend Summary */}
                     <div className="flex items-center gap-2 px-1">
                        <span className="text-zinc-500 text-sm">Recent Trend ({history.length > 5 ? 'Last 5' : 'All'}):</span>
                        {(() => {
                             const recent = history.slice(-5);
                             const start = recent[0].score;
                             const end = recent[recent.length - 1].score;
                             const diff = end - start;
                             
                             if (diff > 5) {
                                return (
                                    <span className="text-emerald-400 text-sm font-medium flex items-center gap-1">
                                        Sentiment trending upwards <TrendingUp className="w-4 h-4" />
                                    </span>
                                );
                             } else if (diff < -5) {
                                return (
                                    <span className="text-red-400 text-sm font-medium flex items-center gap-1">
                                        Sentiment trending downwards <TrendingDown className="w-4 h-4" />
                                    </span>
                                );
                             } else {
                                return (
                                    <span className="text-zinc-400 text-sm font-medium flex items-center gap-1">
                                        Sentiment stable <Minus className="w-4 h-4" />
                                    </span>
                                );
                             }
                        })()}
                     </div>

                    <TrendChart data={history} ticker={report.ticker} />
                </div>
            )}

            {/* Charts & Tables Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <SentimentChart data={report.sources} />
                </div>
                <div className="lg:col-span-2">
                    <ContributionTable data={report.sources} />
                </div>
            </div>

            {/* Source Lists Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {report.sources.map((source) => (
                    <SourceList key={source.source} sourceData={source} />
                ))}
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;
