import React from 'react';
import { Tone, ToneBreakdown } from '../types';

// Declare Recharts on window to fix TypeScript error for CDN-loaded library.
declare global {
  interface Window {
    Recharts: any;
  }
}

interface ToneChartProps {
  data: ToneBreakdown;
  // FIX: Accept theme as a prop.
  theme: string;
}

const ToneChart: React.FC<ToneChartProps> = ({ data, theme }) => {
  // Access Recharts from the window object inside the component render function.
  // This prevents an error if the script hasn't loaded when the module is first evaluated.
  if (!window.Recharts) {
    return <div className="flex items-center justify-center h-full text-sm text-gray-500">Loading Chart...</div>;
  }
  const { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } = window.Recharts;

  const chartData = Object.entries(data).map(([name, value]) => ({
    name,
    percentage: value,
  }));

  const COLORS: { [key in Tone]: string } = {
    [Tone.Formal]: '#60a5fa', // blue-400
    [Tone.Casual]: '#4ade80', // green-400
    [Tone.Polite]: '#818cf8', // indigo-400
    [Tone.Rude]: '#f87171', // red-400
    [Tone.PassiveAggressive]: '#facc15', // yellow-400
  };

  // FIX: Use the theme prop to determine colors, making the component reactive to theme changes.
  const isDarkMode = theme === 'dark';
  const tickColor = isDarkMode ? '#94a3b8' : '#6b7280'; // slate-400 or gray-500

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <XAxis type="number" domain={[0, 100]} hide />
        <YAxis
          type="category"
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fill: tickColor, fontSize: 14 }}
        />
        <Tooltip
          cursor={{ fill: 'transparent' }}
          contentStyle={{
            background: isDarkMode ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.8)',
            border: `1px solid ${isDarkMode ? '#475569' : '#e5e7eb'}`,
            borderRadius: '0.5rem',
            color: isDarkMode ? '#e2e8f0' : '#374151'
          }}
          formatter={(value: number) => [`${value}%`, 'Percentage']}
        />
        <Bar dataKey="percentage" barSize={20} radius={[0, 10, 10, 0]}>
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[entry.name as Tone]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ToneChart;