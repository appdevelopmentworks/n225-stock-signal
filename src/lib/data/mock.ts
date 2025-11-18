/**
 * モックデータ生成
 * 実際のYahoo Finance APIが利用できるまでの開発用
 */

/**
 * ランダムなOHLCVデータを生成
 */
export function generateMockOHLCV(days: number = 180, basePrice: number = 38000) {
  const dates: Date[] = [];
  const open: number[] = [];
  const high: number[] = [];
  const low: number[] = [];
  const close: number[] = [];
  const volume: number[] = [];

  let currentPrice = basePrice;
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    dates.push(date);

    // ランダムウォーク + トレンド
    const trend = Math.sin(i / 30) * 100; // 周期的なトレンド
    const randomChange = (Math.random() - 0.5) * 500;
    currentPrice += randomChange + trend;

    const openPrice = currentPrice;
    const closePrice = openPrice + (Math.random() - 0.5) * 300;
    const highPrice = Math.max(openPrice, closePrice) + Math.random() * 150;
    const lowPrice = Math.min(openPrice, closePrice) - Math.random() * 150;

    open.push(openPrice);
    high.push(highPrice);
    low.push(lowPrice);
    close.push(closePrice);
    volume.push(Math.floor(Math.random() * 1000000000) + 500000000);

    currentPrice = closePrice;
  }

  return {
    dates,
    open,
    high,
    low,
    close,
    volume,
    symbol: '^N225',
    longName: 'Nikkei 225',
    shortName: 'N225',
  };
}
