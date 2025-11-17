'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { MarketData } from '@/types';
import { formatDate } from '@/lib/utils';

interface RSIChartProps {
  data: MarketData;
}

export default function RSIChart({ data }: RSIChartProps) {
  // データを Recharts 用に変換
  const chartData = data.dates.map((date, index) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return {
      date: formatDate(dateObj),
      rsi5: data.rsi5[index],
      rsi9: data.rsi9[index],
    };
  });

  // カスタムツールチップ
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border rounded shadow-lg">
          <p className="font-medium">{payload[0].payload.date}</p>
          <p className="text-sm text-purple-600">
            RSI5: <span className="font-medium">{payload[0].payload.rsi5?.toFixed(2) || 'N/A'}</span>
          </p>
          <p className="text-sm text-pink-600">
            RSI14: <span className="font-medium">{payload[0].payload.rsi9?.toFixed(2) || 'N/A'}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-48 sm:h-56 md:h-64 bg-white p-3 sm:p-4 rounded-lg shadow">
      <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-4">RSI指標</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12 }}
            ticks={[0, 30, 50, 70, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />

          {/* 基準線 */}
          <ReferenceLine y={50} stroke="#666" strokeDasharray="3 3" label="中立" />
          <ReferenceLine y={30} stroke="#4caf50" strokeDasharray="2 2" label="売られすぎ" />
          <ReferenceLine y={70} stroke="#ef5350" strokeDasharray="2 2" label="買われすぎ" />

          {/* RSIライン */}
          <Line
            type="monotone"
            dataKey="rsi5"
            stroke="#9c27b0"
            strokeWidth={2}
            dot={false}
            name="RSI5期間"
          />
          <Line
            type="monotone"
            dataKey="rsi9"
            stroke="#e91e63"
            strokeWidth={2}
            dot={false}
            name="RSI14期間"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
