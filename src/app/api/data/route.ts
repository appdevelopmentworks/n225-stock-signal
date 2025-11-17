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

    const days = parseInt(period, 10);

    // 実際のYahoo Financeデータを取得（エラー時はモックにフォールバック）
    let ohlcv;
    try {
      if (useMock) {
        console.log('Using mock data (requested by parameter)');
        ohlcv = generateMockOHLCV(days);
      } else {
        console.log(`Fetching real data for ${ticker}...`);
        ohlcv = await fetchYahooFinanceData(ticker, days);
      }
    } catch (error) {
      console.error('Failed to fetch real data, falling back to mock:', error);
      ohlcv = generateMockOHLCV(days);
    }

    // テクニカル指標の計算
    const rci5 = calculateRCI(ohlcv.close, 5);
    const rci9 = calculateRCI(ohlcv.close, 9);

    const rsiValues = calculateMultipleRSI(ohlcv.close, [5, 9]);
    const rsi5 = rsiValues.rsi5;
    const rsi9 = rsiValues.rsi9;

    const maValues = calculateMultipleMA(ohlcv.close, [5, 20, 60, 200]);
    const ma5 = maValues.ma5;
    const ma20 = maValues.ma20;
    const ma60 = maValues.ma60;
    const ma200 = maValues.ma200;

    const bollingerBands = calculateBollingerBands(ohlcv.close, 20, 2);
    const upperBand = bollingerBands.upper;
    const middleBand = bollingerBands.middle;
    const lowerBand = bollingerBands.lower;

    const macd = calculateMACD(ohlcv.close, 12, 26, 9);

    const zScore = calculateZScore(ohlcv.close, 20);
    const ma5Ratio = calculateMA5Ratio(ohlcv.close, ma5);

    const marketData: MarketData = {
      dates: ohlcv.dates,
      open: ohlcv.open,
      high: ohlcv.high,
      low: ohlcv.low,
      close: ohlcv.close,
      volume: ohlcv.volume,
      rci5,
      rci9,
      rsi5,
      rsi9,
      ma5,
      ma20,
      ma60,
      ma200,
      upperBand,
      middleBand,
      lowerBand,
      macd: macd.macd,
      macdSignal: macd.signal,
      macdHistogram: macd.histogram,
      zScore,
      ma5Ratio,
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
