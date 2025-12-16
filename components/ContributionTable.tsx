import React from 'react';
import { ProcessedSourceData } from '../types';

interface Props {
  data: ProcessedSourceData[];
}

const ContributionTable: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/50">
        <h3 className="text-zinc-200 font-semibold text-sm uppercase tracking-wider">Per-Source Contribution Analysis</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-zinc-950/50 text-zinc-400 text-xs uppercase font-medium">
            <tr>
              <th className="px-6 py-4">Source</th>
              <th className="px-6 py-4 text-center">Items Retrieved</th>
              <th className="px-6 py-4 text-center">Confidence Penalty</th>
              <th className="px-6 py-4 text-right">Source Score</th>
              <th className="px-6 py-4 text-right">Contribution (25%)</th>
              <th className="px-6 py-4 w-1/3">Key Themes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {data.map((source) => (
              <tr key={source.source} className="hover:bg-zinc-800/20 transition-colors">
                <td className="px-6 py-4 font-medium text-zinc-200">{source.source}</td>
                <td className="px-6 py-4 text-center text-zinc-400 font-mono">{source.itemCount}</td>
                <td className="px-6 py-4 text-center vertical-align-middle">
                  {source.confidencePenalty < 1 ? (
                    <div className="flex flex-col items-center gap-1">
                      <span className="inline-flex items-center gap-1 text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded text-xs font-mono border border-amber-500/20">
                        {source.confidencePenalty.toFixed(2)}x
                      </span>
                      <span className="text-[10px] text-amber-500/70 font-medium whitespace-nowrap">
                         Low item count
                      </span>
                    </div>
                  ) : (
                    <span className="text-zinc-600 font-mono text-xs">1.00x</span>
                  )}
                </td>
                <td className={`px-6 py-4 text-right font-mono font-medium ${source.finalScore >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                   {source.finalScore > 0 ? '+' : ''}{source.finalScore.toFixed(0)}
                </td>
                <td className={`px-6 py-4 text-right font-mono font-bold text-base ${source.contribution >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  {source.contribution > 0 ? '+' : ''}{source.contribution.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-zinc-400 italic text-xs leading-relaxed">
                  {source.keyThemes}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-zinc-900/50 border-t border-zinc-800 font-medium">
             <tr>
                <td colSpan={4} className="px-6 py-3 text-right text-zinc-400 text-xs uppercase">Total Score</td>
                <td className="px-6 py-3 text-right font-mono text-white">
                    {(data.reduce((acc, curr) => acc + curr.contribution, 0)).toFixed(2)}
                </td>
                <td></td>
             </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default ContributionTable;