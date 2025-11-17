'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { MarketData } from '@/types';
import { formatDate } from '@/lib/utils';

interface VolumeChartProps {
  data: MarketData;
}

export default function VolumeChart({ data }: VolumeChartProps) {
  // データを Recharts 用に変換
  const chartData = data.dates.map((date, index) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return {
      date: formatDate(dateObj),
      volume: data.volume[index],
      // 陽線/陰線で色分け
      isUp: index === 0 ? true : data.close[index] >= data.close[index - 1],
    };
  });

  // カスタムツールチップ
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border rounded shadow-lg">
          <p className="font-medium">{payload[0].payload.date}</p>
          <p className="text-sm">
            出来高:{' '}
            <span className="font-medium">
              {(payload[0].payload.volume / 1000000).toFixed(2)}M
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-40 sm:h-44 md:h-48 bg-white p-3 sm:p-4 rounded-lg shadow">
      <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-4">出来高</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="volume"
            fill="#82ca9d"
            opacity={0.7}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
