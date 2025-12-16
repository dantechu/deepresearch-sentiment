import React, { useState } from 'react';
import { ProcessedSourceData, RawSentimentItem } from '../types';
import { ExternalLink, MessageSquare, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface Props {
  sourceData: ProcessedSourceData;
}

const SourceList: React.FC<Props> = ({ sourceData }) => {
  const [expanded, setExpanded] = useState(false);

  const getSentimentColor = (polarity: number) => {
    if (polarity > 0.3) return 'text-emerald-400';
    if (polarity < -0.3) return 'text-red-400';
    return 'text-zinc-400';
  };

  const getSentimentIcon = (polarity: number) => {
    if (polarity > 0.1) return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    if (polarity < -0.1) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <div className="w-4 h-4 rounded-full border-2 border-zinc-600" />;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/80 sticky top-0 backdrop-blur-sm z-10">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            {sourceData.source}
          </h3>
          <span className={`text-xl font-mono font-bold ${sourceData.finalScore >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
            {sourceData.finalScore.toFixed(1)}
          </span>
        </div>
        
        <div className="flex gap-4 text-xs text-zinc-400">
            <div className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                <span>{sourceData.itemCount} items</span>
            </div>
            {sourceData.confidencePenalty < 1 && (
                <div className="flex items-center gap-1 text-amber-500" title={`Penalty applied due to low volume (${sourceData.itemCount} < 40)`}>
                    <AlertCircle className="w-3 h-3" />
                    <span>Penalty: {(sourceData.confidencePenalty * 100).toFixed(0)}%</span>
                </div>
            )}
        </div>
      </div>

      {/* List */}
      <div className="overflow-y-auto flex-1 p-2 space-y-2 max-h-[400px]">
        {sourceData.items.length === 0 ? (
          <div className="text-center p-8 text-zinc-500 text-sm">
            No recent data found for this source.
          </div>
        ) : (
          sourceData.items.map((item, idx) => (
            <div key={idx} className="bg-zinc-950/50 p-3 rounded border border-zinc-800 hover:border-zinc-700 transition-colors">
              <div className="flex justify-between items-start gap-2">
                <h4 className="text-sm text-zinc-200 font-medium line-clamp-2 leading-snug">
                  {item.title}
                </h4>
                <div className="shrink-0 pt-1" title={`Polarity: ${item.polarity}`}>
                  {getSentimentIcon(item.polarity)}
                </div>
              </div>
              
              <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                {item.snippet}
              </p>
              
              <div className="flex justify-between items-center mt-3 pt-2 border-t border-zinc-800/50">
                <span className={`text-[10px] font-mono ${getSentimentColor(item.polarity)}`}>
                  Pol: {item.polarity.toFixed(2)}
                </span>
                <div className="flex items-center gap-3">
                    <span className="text-[10px] text-zinc-600">{item.date}</span>
                    {item.url && (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-zinc-600 hover:text-indigo-400 transition-colors">
                            <ExternalLink className="w-3 h-3" />
                        </a>
                    )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SourceList;
