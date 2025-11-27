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
  ReferenceDot,
} from 'recharts';
import type { MarketData, CALLSignal, PUTSignal } from '@/types';
import { formatDate, formatPrice, getChartColors } from '@/lib/utils';
import { useSettingsStore } from '@/store/settingsStore';

interface PriceChartProps {
  data: MarketData;
  callSignals?: CALLSignal[];
  putSignals?: PUTSignal[];
  showMA?: boolean;
  showBollingerBands?: boolean;
  stockName?: string;
}

export default function PriceChart({
  data,
  callSignals = [],
  putSignals = [],
  showMA = true,
  showBollingerBands = true,
  stockName,
}: PriceChartProps) {
  const isDarkMode = useSettingsStore((state) => state.isDarkMode);
  // データを Recharts 用に変換
  const chartData = data.dates.map((date, index) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return {
      date: formatDate(dateObj),
      timestamp: dateObj.getTime(),
      close: data.close[index],
      high: data.high[index],
      low: data.low[index],
      ma5: data.ma5[index],
      ma20: data.ma20[index],
      ma60: data.ma60[index],
      upperBand: data.upperBand[index],
      middleBand: data.middleBand[index],
      lowerBand: data.lowerBand[index],
    };
  });

  // CALLシグナルのマーカーデータ（MODERATEレベルは除外して表示）
  const callMarkers = callSignals
    .filter((signal) => signal.strength !== 'MODERATE')
    .map((signal) => {
      const dateObj = typeof signal.date === 'string' ? new Date(signal.date) : signal.date;
      return {
        date: formatDate(dateObj),
        timestamp: dateObj.getTime(),
        price: signal.price,
        strength: signal.strength,
      };
    });

  // PUTシグナルのマーカーデータ
  const putMarkers = putSignals.map((signal) => {
    const dateObj = typeof signal.date === 'string' ? new Date(signal.date) : signal.date;
    return {
      date: formatDate(dateObj),
      timestamp: dateObj.getTime(),
      price: signal.price,
    };
  });

  // カスタムツールチップ
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-4 border rounded shadow-lg ${isDarkMode ? 'bg-gray-800 border-gray-700 text-gray-100' : 'bg-white border-gray-200 text-gray-900'}`}>
          <p className="font-medium">{payload[0].payload.date}</p>
          <p className="text-sm">
            終値: <span className="font-medium">{formatPrice(payload[0].payload.close)}</span>
          </p>
          <p className="text-sm">
            高値: <span className="font-medium">{formatPrice(payload[0].payload.high)}</span>
          </p>
          <p className="text-sm">
            安値: <span className="font-medium">{formatPrice(payload[0].payload.low)}</span>
          </p>
          {showMA && (
            <>
              {!isNaN(payload[0].payload.ma5) && (
                <p className={`text-sm ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                  MA5: {formatPrice(payload[0].payload.ma5)}
                </p>
              )}
              {!isNaN(payload[0].payload.ma20) && (
                <p className={`text-sm ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                  MA20: {formatPrice(payload[0].payload.ma20)}
                </p>
              )}
            </>
          )}
        </div>
      );
    }
    return null;
  };

  const colors = getChartColors(isDarkMode);

  return (
    <div className="w-full h-64 sm:h-80 md:h-96 bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">価格チャート</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: colors.axis }}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={['auto', 'auto']}
            tick={{ fontSize: 12, fill: colors.axis }}
            tickFormatter={(value) => formatPrice(value)}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />

          {/* ボリンジャーバンド */}
          {showBollingerBands && (
            <>
              <Line
                type="monotone"
                dataKey="upperBand"
                stroke="#ff9800"
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name="上限バンド"
              />
              <Line
                type="monotone"
                dataKey="middleBand"
                stroke="#9e9e9e"
                strokeWidth={1}
                strokeDasharray="3 3"
                dot={false}
                name="中央バンド"
              />
              <Line
                type="monotone"
                dataKey="lowerBand"
                stroke="#ff9800"
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name="下限バンド"
              />
            </>
          )}

          {/* 移動平均線 */}
          {showMA && (
            <>
              <Line
                type="monotone"
                dataKey="ma5"
                stroke="#2196f3"
                strokeWidth={2}
                dot={false}
                name="MA5"
              />
              <Line
                type="monotone"
                dataKey="ma20"
                stroke="#4caf50"
                strokeWidth={2}
                dot={false}
                name="MA20"
              />
              <Line
                type="monotone"
                dataKey="ma60"
                stroke="#ff5722"
                strokeWidth={2}
                dot={false}
                name="MA60"
              />
            </>
          )}

          {/* 終値ライン */}
          <Line
            type="monotone"
            dataKey="close"
            stroke="#1976d2"
            strokeWidth={3}
            dot={false}
            name="終値"
          />

          {/* CALLシグナルマーカー */}
          {callMarkers.map((marker, index) => (
            <ReferenceDot
              key={`call-${index}`}
              x={marker.date}
              y={marker.price}
              r={8}
              fill="#4caf50"
              stroke="#fff"
              strokeWidth={2}
            />
          ))}

          {/* PUTシグナルマーカー */}
          {putMarkers.map((marker, index) => (
            <ReferenceDot
              key={`put-${index}`}
              x={marker.date}
              y={marker.price}
              r={8}
              fill="#f44336"
              stroke="#fff"
              strokeWidth={2}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
