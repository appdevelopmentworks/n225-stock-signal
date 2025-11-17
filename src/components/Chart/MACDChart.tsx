'use client';

import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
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

interface MACDChartProps {
  data: MarketData;
}

export default function MACDChart({ data }: MACDChartProps) {
  // データを Recharts 用に変換
  const chartData = data.dates.map((date, index) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return {
      date: formatDate(dateObj),
      macd: data.macd[index],
      signal: data.macdSignal[index],
      histogram: data.macdHistogram[index],
    };
  });

  // カスタムツールチップ
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border rounded shadow-lg">
          <p className="font-medium">{payload[0].payload.date}</p>
          <p className="text-sm text-blue-600">
            MACD: <span className="font-medium">{payload[0].payload.macd?.toFixed(2) || 'N/A'}</span>
          </p>
          <p className="text-sm text-orange-600">
            シグナル: <span className="font-medium">{payload[0].payload.signal?.toFixed(2) || 'N/A'}</span>
          </p>
          <p className="text-sm text-gray-600">
            ヒストグラム: <span className="font-medium">{payload[0].payload.histogram?.toFixed(2) || 'N/A'}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-48 sm:h-56 md:h-64 bg-white p-3 sm:p-4 rounded-lg shadow">
      <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-4">MACD指標</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />

          {/* ゼロライン */}
          <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />

          {/* ヒストグラム */}
          <Bar
            dataKey="histogram"
            fill="#90caf9"
            opacity={0.6}
            name="ヒストグラム"
          />

          {/* MACDライン */}
          <Line
            type="monotone"
            dataKey="macd"
            stroke="#2196f3"
            strokeWidth={2}
            dot={false}
            name="MACD"
          />

          {/* シグナルライン */}
          <Line
            type="monotone"
            dataKey="signal"
            stroke="#ff9800"
            strokeWidth={2}
            dot={false}
            name="シグナル"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
