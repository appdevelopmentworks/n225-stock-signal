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

interface RCIChartProps {
  data: MarketData;
}

export default function RCIChart({ data }: RCIChartProps) {
  // データを Recharts 用に変換
  const chartData = data.dates.map((date, index) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return {
      date: formatDate(dateObj),
      rci5: data.rci5[index],
      rci9: data.rci9[index],
    };
  });

  // カスタムツールチップ
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border rounded shadow-lg">
          <p className="font-medium">{payload[0].payload.date}</p>
          <p className="text-sm text-blue-600">
            RCI5: <span className="font-medium">{payload[0].payload.rci5?.toFixed(2) || 'N/A'}</span>
          </p>
          <p className="text-sm text-green-600">
            RCI9: <span className="font-medium">{payload[0].payload.rci9?.toFixed(2) || 'N/A'}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-48 sm:h-56 md:h-64 bg-white p-3 sm:p-4 rounded-lg shadow">
      <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-4">RCI指標</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[-100, 100]}
            tick={{ fontSize: 12 }}
            ticks={[-100, -80, -50, 0, 50, 80, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />

          {/* 基準線 */}
          <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
          <ReferenceLine y={-80} stroke="#ffa726" strokeDasharray="2 2" label="買いゾーン" />
          <ReferenceLine y={80} stroke="#ef5350" strokeDasharray="2 2" label="売りゾーン" />
          <ReferenceLine y={-90} stroke="#ff5722" strokeDasharray="2 2" />
          <ReferenceLine y={-100} stroke="#d32f2f" strokeDasharray="2 2" />

          {/* RCIライン */}
          <Line
            type="monotone"
            dataKey="rci5"
            stroke="#2196f3"
            strokeWidth={2}
            dot={false}
            name="RCI5期間"
          />
          <Line
            type="monotone"
            dataKey="rci9"
            stroke="#4caf50"
            strokeWidth={2}
            dot={false}
            name="RCI9期間"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
