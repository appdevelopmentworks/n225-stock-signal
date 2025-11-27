'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { MarketData, Signals } from '@/types';
import { useSettingsStore } from '@/store/settingsStore';
import SettingsPanel from '@/components/Settings/SettingsPanel';

// チャートコンポーネントを動的インポート（SSRを無効化）
const PriceChart = dynamic(() => import('@/components/Chart/PriceChart'), { ssr: false });
const RCIChart = dynamic(() => import('@/components/Chart/RCIChart'), { ssr: false });
const RSIChart = dynamic(() => import('@/components/Chart/RSIChart'), { ssr: false });
const MACDChart = dynamic(() => import('@/components/Chart/MACDChart'), { ssr: false });
const VolumeChart = dynamic(() => import('@/components/Chart/VolumeChart'), { ssr: false });

export default function Home() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [signals, setSignals] = useState<Signals | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ticker, setTicker] = useState('^N225');
  const [tickerInput, setTickerInput] = useState('^N225');

  const settings = useSettingsStore();

  // データ取得
  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        setError(null);

        // 市場データの取得（設定パラメータを含む）
        const params = new URLSearchParams({
          ticker,
          period: settings.displayDays.toString(),
          rsiPeriod1: settings.rsiPeriod1.toString(),
          rsiPeriod2: settings.rsiPeriod2.toString(),
          macdFast: settings.macdFast.toString(),
          macdSlow: settings.macdSlow.toString(),
          macdSignal: settings.macdSignal.toString(),
        });
        const dataResponse = await fetch(`/api/data?${params.toString()}`);
        const dataResult = await dataResponse.json();

        if (!dataResult.success) {
          throw new Error(dataResult.error || 'Failed to fetch market data');
        }

        setMarketData(dataResult.data);

        // シグナルの生成
        const signalsResponse = await fetch('/api/signals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            data: dataResult.data,
            settings: {
              rciThreshold: settings.rciThreshold,
              rciStrongThreshold: settings.rciStrongThreshold,
              rciExtremeThreshold: settings.rciExtremeThreshold,
              ma5RatioThreshold: settings.ma5RatioThreshold,
              zThreshold: settings.zThreshold,
            },
          }),
        });

        const signalsResult = await signalsResponse.json();

        if (!signalsResult.success) {
          throw new Error(signalsResult.error || 'Failed to generate signals');
        }

        setSignals(signalsResult.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Error fetching data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [settings, ticker]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100 mx-auto mb-4"></div>
          <p className="text-xl text-gray-900 dark:text-gray-100">データを読み込み中...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50 dark:bg-gray-900">
        <div className="text-center text-red-600 dark:text-red-400">
          <h1 className="text-2xl font-bold mb-4">エラーが発生しました</h1>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  if (!marketData || !signals) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50 dark:bg-gray-900">
        <p className="text-gray-900 dark:text-gray-100">データがありません</p>
      </main>
    );
  }

  const latestData = marketData.dates.length - 1;
  const latestPrice = marketData.close[latestData];
  const prevPrice = marketData.close[latestData - 1];
  const priceChange = latestPrice - prevPrice;
  const priceChangePercent = (priceChange / prevPrice) * 100;

  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-6 md:p-8 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-7xl">
        {/* ヘッダー */}
        <header className="mb-6 md:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            日経銘柄シグナル分析ツール
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            日経銘柄にフィットしたテクニカル分析
          </p>

          {/* 銘柄入力 */}
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={tickerInput}
              onChange={(e) => setTickerInput(e.target.value)}
              placeholder="銘柄コード (例: ^N225, AAPL, 7203.T)"
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
            />
            <button
              onClick={() => setTicker(tickerInput)}
              className="px-6 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
            >
              表示
            </button>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            現在の銘柄: <span className="font-bold">{ticker}</span>
          </p>
        </header>

        {/* 設定パネル */}
        <div className="mb-6 md:mb-8">
          <SettingsPanel />
        </div>

        {/* 市場情報カード */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
              日経225
            </h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {latestPrice.toFixed(2)}
            </p>
            <p
              className={`text-sm mt-2 ${
                priceChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {priceChange >= 0 ? '+' : ''}
              {priceChange.toFixed(2)} ({priceChangePercent >= 0 ? '+' : ''}
              {priceChangePercent.toFixed(2)}%)
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
              RCI5期間
            </h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {marketData.rci5[latestData]?.toFixed(2) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              買われすぎ/売られすぎ指標
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
              Z値
            </h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {marketData.zScore[latestData]?.toFixed(2) || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              平均からの乖離度
            </p>
          </div>
        </div>

        {/* チャート表示 */}
        <div className="space-y-4 md:space-y-6 mb-6 md:mb-8">
          {/* 銘柄名カード */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
                  {marketData.longName || marketData.shortName || ticker}
                </h2>
                {marketData.longName && marketData.shortName && marketData.longName !== marketData.shortName && (
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {marketData.shortName}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">ティッカー</p>
                <p className="text-sm sm:text-base font-mono font-semibold text-gray-700 dark:text-gray-300">
                  {ticker}
                </p>
              </div>
            </div>
          </div>

          <PriceChart
            data={marketData}
            callSignals={signals.call}
            putSignals={signals.put}
            showMA={true}
            showBollingerBands={true}
            stockName={marketData.longName || marketData.shortName}
          />
          <VolumeChart data={marketData} />
          <RCIChart data={marketData} />
          <RSIChart data={marketData} />
          <MACDChart data={marketData} />
        </div>

        {/* シグナル情報 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
          {/* CALLシグナル */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              CALLシグナル（買い）
            </h3>
            <div className="space-y-2">
              <p className="text-gray-700 dark:text-gray-300">
                検出数: <span className="font-bold">{signals.call.length}</span>
              </p>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                <p>🔥 超強力: {signals.call.filter(s => s.strength === 'EXTREME').length}</p>
                <p>💪 強力: {signals.call.filter(s => s.strength === 'VERY_STRONG').length}</p>
                <p>✅ 通常: {signals.call.filter(s => s.strength === 'STRONG').length}</p>
                <p className="text-gray-400 dark:text-gray-500">⚠️ 検討: {signals.call.filter(s => s.strength === 'MODERATE').length} (チャート非表示)</p>
              </div>
              {signals.call.length > 0 && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded">
                  <p className="font-medium text-green-800 dark:text-green-400">
                    最新シグナル
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    日付: {new Date(signals.call[signals.call.length - 1].date).toLocaleDateString('ja-JP')}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    価格: {signals.call[signals.call.length - 1].price.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    強度: {signals.call[signals.call.length - 1].strength}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    信頼度: {signals.call[signals.call.length - 1].confidence}%
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* PUTシグナル */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              PUTシグナル（売り）
            </h3>
            <div className="space-y-2">
              <p className="text-gray-700 dark:text-gray-300">
                検出数: <span className="font-bold">{signals.put.length}</span>
              </p>
              {signals.put.length > 0 && (
                <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded">
                  <p className="font-medium text-red-800 dark:text-red-400">
                    最新シグナル
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    日付: {new Date(signals.put[signals.put.length - 1].date).toLocaleDateString('ja-JP')}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    価格: {signals.put[signals.put.length - 1].price.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    条件: {signals.put[signals.put.length - 1].condition}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 設定情報 */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            現在の設定
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">プリセット</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{settings.preset}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">RCI閾値</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{settings.rciThreshold}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">MA5乖離率</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{settings.ma5RatioThreshold}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Z値閾値</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{settings.zThreshold}</p>
            </div>
          </div>
        </div>

        {/* フッター */}
        <footer className="mt-8 text-center text-gray-500 dark:text-gray-400 text-sm">
          <p>⚠️ このツールは教育および研究目的で提供されています</p>
          <p className="mt-1">投資助言を目的としたものではありません</p>
        </footer>
      </div>
    </main>
  );
}
