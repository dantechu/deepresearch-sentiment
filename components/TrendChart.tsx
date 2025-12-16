
import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { HistoryItem } from '../types';
import { TrendingUp } from 'lucide-react';

interface Props {
  data: HistoryItem[];
  ticker: string;
}

const TrendChart: React.FC<Props> = ({ data, ticker }) => {
  if (data.length < 2) return null;

  const gradientOffset = () => {
    const dataMax = Math.max(...data.map((i) => i.score));
    const dataMin = Math.min(...data.map((i) => i.score));

    if (dataMax <= 0) {
      return 0;
    }
    if (dataMin >= 0) {
      return 1;
    }

    return dataMax / (dataMax - dataMin);
  };

  const off = gradientOffset();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dateStr = new Date(label).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
      });
      return (
        <div className="bg-zinc-900 border border-zinc-700 p-2 rounded shadow-xl text-xs">
          <p className="font-mono text-zinc-400 mb-1">{dateStr}</p>
          <p className="text-white font-bold">
            Score: <span className={payload[0].value >= 0 ? 'text-emerald-400' : 'text-red-400'}>
              {payload[0].value.toFixed(1)}
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 relative overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-indigo-500" />
        <h3 className="text-zinc-200 font-semibold text-sm uppercase tracking-wider">
           Historical Sentiment Trend ({ticker})
        </h3>
      </div>
      
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset={off} stopColor="#10b981" stopOpacity={0.3} />
                <stop offset={off} stopColor="#ef4444" stopOpacity={0.3} />
              </linearGradient>
              <linearGradient id="splitStroke" x1="0" y1="0" x2="0" y2="1">
                 <stop offset={off} stopColor="#10b981" stopOpacity={1} />
                 <stop offset={off} stopColor="#ef4444" stopOpacity={1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis 
                dataKey="timestamp" 
                tickFormatter={formatDate} 
                stroke="#71717a" 
                fontSize={10} 
                minTickGap={30}
            />
            <YAxis stroke="#71717a" fontSize={10} domain={[-100, 100]} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#52525b', strokeWidth: 1 }} />
            <ReferenceLine y={0} stroke="#52525b" strokeDasharray="3 3" />
            <Area
              type="monotone"
              dataKey="score"
              stroke="url(#splitStroke)"
              fill="url(#splitColor)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrendChart;
