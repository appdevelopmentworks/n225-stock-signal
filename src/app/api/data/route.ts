/**
 * データ取得API
 * Yahoo Finance APIからOHLCVデータを取得
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  calculateRCI,
  calculateMultipleRSI,
  calculateMultipleMA,
  calculateMA5Ratio,
  calculateBollingerBands,
  calculateMACD,
  calculateZScore,
} from '@/lib/indicators';
import { fetchYahooFinanceData } from '@/lib/data/yahoo';
import { generateMockOHLCV } from '@/lib/data/mock';
import type { MarketData, APIResponse } from '@/types';

export const dynamic = 'force-dynamic';

/**
 * GET /api/data
 * 市場データとテクニカル指標を取得
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const ticker = searchParams.get('ticker') || '^N225';
    const period = searchParams.get('period') || '180';
    const useMock = searchParams.get('mock') === 'true';

    // 設定パラメータを取得
    const rsiPeriod1 = parseInt(searchParams.get('rsiPeriod1') || '5', 10);
    const rsiPeriod2 = parseInt(searchParams.get('rsiPeriod2') || '14', 10);
    const macdFast = parseInt(searchParams.get('macdFast') || '12', 10);
    const macdSlow = parseInt(searchParams.get('macdSlow') || '26', 10);
    const macdSignal = parseInt(searchParams.get('macdSignal') || '9', 10);

    const displayDays = parseInt(period, 10);

    // インジケータ計算に必要な追加データ期間を計算
    // 最大の期間を考慮: MA200、MACD(slow+signal)、RSI、RCI、Bollinger等
    const maxPeriod = Math.max(200, macdSlow + macdSignal, rsiPeriod2, 60, 20);
    const fetchDays = displayDays + maxPeriod;

    // 実際のYahoo Financeデータを取得（エラー時はモックにフォールバック）
    // インジケータ計算用に追加データを含めて取得
    let ohlcv;
    try {
      if (useMock) {
        console.log('Using mock data (requested by parameter)');
        ohlcv = generateMockOHLCV(fetchDays);
      } else {
        console.log(`Fetching real data for ${ticker} (${fetchDays} days)...`);
        ohlcv = await fetchYahooFinanceData(ticker, fetchDays);
      }
    } catch (error) {
      console.error('Failed to fetch real data, falling back to mock:', error);
      ohlcv = generateMockOHLCV(fetchDays);
    }

    // テクニカル指標の計算（設定パラメータを使用）
    const rci5 = calculateRCI(ohlcv.close, 5);
    const rci9 = calculateRCI(ohlcv.close, 9);

    const rsiValues = calculateMultipleRSI(ohlcv.close, [rsiPeriod1, rsiPeriod2]);
    const rsi5 = rsiValues[`rsi${rsiPeriod1}`];
    const rsi9 = rsiValues[`rsi${rsiPeriod2}`];

    const maValues = calculateMultipleMA(ohlcv.close, [5, 20, 60, 200]);
    const ma5 = maValues.ma5;
    const ma20 = maValues.ma20;
    const ma60 = maValues.ma60;
    const ma200 = maValues.ma200;

    const bollingerBands = calculateBollingerBands(ohlcv.close, 20, 2);
    const upperBand = bollingerBands.upper;
    const middleBand = bollingerBands.middle;
    const lowerBand = bollingerBands.lower;

    const macd = calculateMACD(ohlcv.close, macdFast, macdSlow, macdSignal);

    const zScore = calculateZScore(ohlcv.close, 20);
    const ma5Ratio = calculateMA5Ratio(ohlcv.close, ma5);

    // 表示期間分のみにトリミング（最新のdisplayDays分を取得）
    const startIndex = Math.max(0, ohlcv.dates.length - displayDays);

    const trimData = (arr: any[]) => arr.slice(startIndex);

    const marketData: MarketData = {
      dates: trimData(ohlcv.dates),
      open: trimData(ohlcv.open),
      high: trimData(ohlcv.high),
      low: trimData(ohlcv.low),
      close: trimData(ohlcv.close),
      volume: trimData(ohlcv.volume),
      longName: ohlcv.longName,
      shortName: ohlcv.shortName,
      rci5: trimData(rci5),
      rci9: trimData(rci9),
      rsi5: trimData(rsi5),
      rsi9: trimData(rsi9),
      ma5: trimData(ma5),
      ma20: trimData(ma20),
      ma60: trimData(ma60),
      ma200: trimData(ma200),
      upperBand: trimData(upperBand),
      middleBand: trimData(middleBand),
      lowerBand: trimData(lowerBand),
      macd: trimData(macd.macd),
      macdSignal: trimData(macd.signal),
      macdHistogram: trimData(macd.histogram),
      zScore: trimData(zScore),
      ma5Ratio: trimData(ma5Ratio),
    };

    const response: APIResponse<MarketData> = {
      success: true,
      data: marketData,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching market data:', error);

    const response: APIResponse<MarketData> = {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };

    return NextResponse.json(response, { status: 500 });
  }
}
