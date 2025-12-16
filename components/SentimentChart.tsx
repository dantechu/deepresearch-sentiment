import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';
import { ProcessedSourceData } from '../types';

interface Props {
  data: ProcessedSourceData[];
}

const SentimentChart: React.FC<Props> = ({ data }) => {
  const chartData = data.map(d => ({
    name: d.source,
    score: parseFloat(d.finalScore.toFixed(2)),
    raw: parseFloat((d.rawAverageSentiment * 100).toFixed(2)),
    count: d.itemCount
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-900 border border-zinc-700 p-3 rounded shadow-xl text-xs">
          <p className="font-bold text-zinc-100 mb-2">{label}</p>
          <p className="text-zinc-400">Final Score: <span className="text-white font-mono">{payload[0].value}</span></p>
          <p className="text-zinc-400">Item Count: <span className="text-white font-mono">{payload[0].payload.count}</span></p>
          <p className="text-zinc-500 text-[10px] mt-1 italic">
            (Impacted by confidence penalty if count &lt; 40)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-64 bg-zinc-900/50 rounded-lg p-4 border border-zinc-800">
      <h3 className="text-sm font-semibold text-zinc-400 mb-4">Sentiment Score by Source</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
          <XAxis type="number" domain={[-100, 100]} stroke="#71717a" fontSize={12} />
          <YAxis dataKey="name" type="category" stroke="#71717a" fontSize={12} width={80} />
          <Tooltip content={<CustomTooltip />} cursor={{fill: '#27272a'}} />
          <ReferenceLine x={0} stroke="#52525b" />
          <Bar dataKey="score" radius={[0, 4, 4, 0]}>
             {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.score >= 0 ? '#10b981' : '#ef4444'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SentimentChart;
