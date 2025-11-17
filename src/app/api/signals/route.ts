/**
 * シグナル生成API
 * 市場データからCALL/PUTシグナルを生成
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateCALLSignals, generatePUTSignals } from '@/lib/signals';
import type { MarketData, Signals, APIResponse } from '@/types';

export const dynamic = 'force-dynamic';

/**
 * POST /api/signals
 * シグナルを生成
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data, settings } = body as {
      data: MarketData;
      settings: {
        rciThreshold: number;
        rciStrongThreshold: number;
        rciExtremeThreshold: number;
        ma5RatioThreshold: number;
        zThreshold: number;
      };
    };

    if (!data || !settings) {
      throw new Error('Missing required parameters');
    }

    // CALLシグナル生成
    const callSignals = generateCALLSignals(data.dates, data.low, data.rci5, {
      basic: settings.rciThreshold,
      strong: settings.rciStrongThreshold,
      extreme: settings.rciExtremeThreshold,
    });

    // PUTシグナル生成
    const putSignals = generatePUTSignals(
      data.dates,
      data.high,
      data.upperBand,
      data.ma5Ratio,
      data.zScore,
      {
        ma5RatioThreshold: settings.ma5RatioThreshold,
        zThreshold: settings.zThreshold,
      }
    );

    const signals: Signals = {
      call: callSignals,
      put: putSignals,
    };

    const response: APIResponse<Signals> = {
      success: true,
      data: signals,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating signals:', error);

    const response: APIResponse<Signals> = {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };

    return NextResponse.json(response, { status: 500 });
  }
}
