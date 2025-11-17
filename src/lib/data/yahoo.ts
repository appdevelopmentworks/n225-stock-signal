/**
 * Yahoo Finance データ取得
 */

export interface OHLCVData {
  dates: Date[];
  open: number[];
  high: number[];
  low: number[];
  close: number[];
  volume: number[];
  symbol?: string;
  longName?: string;
  shortName?: string;
}

/**
 * 日本株の銘柄コードを正規化
 * 4桁の数字のみの場合は .T を追加
 * @param ticker - 銘柄コード
 * @returns 正規化された銘柄コード
 */
function normalizeJapaneseStockTicker(ticker: string): string {
  // 4桁の数字のみ（日本株）の場合、.T を追加
  if (/^\d{4}$/.test(ticker)) {
    console.log(`Japanese stock detected: ${ticker} -> ${ticker}.T`);
    return `${ticker}.T`;
  }
  return ticker;
}

/**
 * Yahoo Financeから実際の市場データを取得
 * @param ticker - ティッカーシンボル（例: ^N225, 7203, 7203.T）
 * @param days - 取得日数
 * @returns OHLCVデータ
 */
export async function fetchYahooFinanceData(
  ticker: string,
  days: number
): Promise<OHLCVData> {
  try {
    // 日本株の銘柄コードを正規化
    const normalizedTicker = normalizeJapaneseStockTicker(ticker);
    // 終了日: 今日
    const endDate = new Date();
    const endTimestamp = Math.floor(endDate.getTime() / 1000);

    // 開始日: days日前
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days - 30); // 余裕を持って取得
    const startTimestamp = Math.floor(startDate.getTime() / 1000);

    console.log(`Fetching ${normalizedTicker} data from ${startDate.toISOString()} to ${endDate.toISOString()}`);

    // Yahoo Finance Chart APIを直接使用
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${normalizedTicker}?period1=${startTimestamp}&period2=${endTimestamp}&interval=1d`;

    console.log('Fetching from URL:', url);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.chart || !data.chart.result || data.chart.result.length === 0) {
      throw new Error(`No data returned for ticker ${ticker}`);
    }

    const result = data.chart.result[0];
    const timestamps = result.timestamp;
    const quote = result.indicators.quote[0];
    const meta = result.meta;

    if (!timestamps || timestamps.length === 0) {
      throw new Error(`No data returned for ticker ${normalizedTicker}`);
    }

    // 銘柄情報を取得
    const symbol = meta?.symbol || normalizedTicker;
    const longName = meta?.longName || meta?.shortName || symbol;
    const shortName = meta?.shortName || symbol;

    console.log(`Stock info: ${symbol} - ${longName}`);

    // データを配列形式に変換
    const dates: Date[] = [];
    const open: number[] = [];
    const high: number[] = [];
    const low: number[] = [];
    const close: number[] = [];
    const volume: number[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      // nullやundefinedをスキップ
      if (
        quote.open[i] != null &&
        quote.high[i] != null &&
        quote.low[i] != null &&
        quote.close[i] != null &&
        quote.volume[i] != null
      ) {
        dates.push(new Date(timestamps[i] * 1000));
        open.push(quote.open[i]);
        high.push(quote.high[i]);
        low.push(quote.low[i]);
        close.push(quote.close[i]);
        volume.push(quote.volume[i]);
      }
    }

    // 最新のdays日分のデータを取得
    const sliceStart = Math.max(0, dates.length - days);
    const finalDates = dates.slice(sliceStart);
    const finalOpen = open.slice(sliceStart);
    const finalHigh = high.slice(sliceStart);
    const finalLow = low.slice(sliceStart);
    const finalClose = close.slice(sliceStart);
    const finalVolume = volume.slice(sliceStart);

    console.log(`Retrieved ${finalDates.length} data points for ${normalizedTicker}`);

    return {
      dates: finalDates,
      open: finalOpen,
      high: finalHigh,
      low: finalLow,
      close: finalClose,
      volume: finalVolume,
      symbol,
      longName,
      shortName,
    };
  } catch (error) {
    console.error('Error fetching Yahoo Finance data:', error);
    const normalizedTicker = normalizeJapaneseStockTicker(ticker);
    throw new Error(
      `Failed to fetch data for ${normalizedTicker}: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
