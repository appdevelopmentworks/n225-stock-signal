import pandas as pd
import numpy as np
import yfinance as yf
import datetime
import ta
import plotly.graph_objects as go
from plotly.validators.scatter.marker import SymbolValidator

def hma(series, window):
    """Hull Moving Average (HMA) を計算する関数"""
    half_window = window // 2
    sqrt_window = int(np.sqrt(window))

    wma1 = series.rolling(half_window).apply(lambda x: np.average(x, weights=np.arange(1, half_window + 1)), raw=True)
    wma2 = series.rolling(window).apply(lambda x: np.average(x, weights=np.arange(1, window + 1)), raw=True)
    delta_wma = 2 * wma1 - wma2

    hma_series = delta_wma.rolling(sqrt_window).apply(lambda x: np.average(x, weights=np.arange(1, sqrt_window + 1)), raw=True)
    return hma_series

def rci(series: pd.Series, length: int = 9, tie_method: str = "first") -> pd.Series:
    """
    Rank Correlation Index (RCI)
    series: 価格の Series（例: df['Close']）
    length: 期間
    tie_method: 同値のランク付け方法（'first' が一般的）
    戻り値: RCI の Series（[-100, 100]）
    """
    series = pd.Series(series).astype(float)

    def _rci(window: pd.Series) -> float:
        n = len(window)
        ranks = window.rank(method=tie_method)
        i = np.arange(1, n + 1, dtype=float)
        d = i - ranks.values
        return (1.0 - 6.0 * np.sum(d * d) / (n * (n * n - 1.0))) * 100.0

    return series.rolling(length, min_periods=length).apply(_rci, raw=False).rename(f"RCI_{length}")


code = "^N225"
#code = "GLD"

name = yf.Ticker(code).info["shortName"]

df = yf.download(code)
df.columns = [col[0] for col in df.columns]

#BBand
span = 20

#移動平均
df["MA5"] = df["Close"].rolling(window=5).mean()
df["MA20"] = df["Close"].rolling(window=20).mean()
df["MA60"] = df["Close"].rolling(window=60).mean()
df["MA200"] = df["Close"].rolling(window=200).mean()
df["MABB"] = df["Close"].rolling(window=span).mean()

#ボリンジャーバンド
df["std"] = df["Close"].rolling(window=span).std()
df["-2σ"] = df["MABB"] - 2*df["std"]
df["+2σ"] = df["MABB"] + 2*df["std"]
#Z値
df["siguma"] = (df["Close"] - df["MABB"]) / df["std"]
#HMA
df["HMA"] = hma(df["Close"], 5)
#RSI
df['RSI5'] = ta.momentum.RSIIndicator(df['Close'], window=5).rsi()
df['RSI9'] = ta.momentum.RSIIndicator(df['Close'], window=9).rsi()
#RCI
df['rci5'] = rci(df['Close'], length=5)
df['rci9'] = rci(df['Close'], length=9)

#乖離率
df['MA5_ratio'] = (df["Close"] - df['MA5']) / df['MA5'] * 100
#HMA乖離率
df["HighHMA-Ratio"] = (df["High"] - df["HMA"]) / df["HMA"] * 100
df["CloseHMA-Ratio"] = (df["Close"] - df["HMA"]) / df["HMA"] * 100


hma = df["HMA"]
lowband = df["-2σ"]
Uperband = df["+2σ"]
z = df["siguma"]
 
overbandL = lowband < df["Close"]
overbandLshift = overbandL.shift(1)


overbandL = lowband < df["Close"]
overbandLshift = overbandL.shift(1)
#前日の終値が-２σの外にあって今日は中にある、またはＺ値が-３σ以下
tmpbuysig = (overbandL != overbandLshift) & (overbandL==True) | (z < -3) 
#売り条件

ma5 = df["MA5"]
overbandU = Uperband <= df["High"]
overbandUshift = overbandU.shift(1)
#前日の終値が-２σの外にあって今日は中にある、またはＺ値が+３σ以上
tmpsellsig = (overbandU != overbandUshift) & (overbandU==True) & (df['MA5_ratio'] > 0.15) | (z > 3) 
dc = [m if d == True else np.nan for d, m in zip(tmpsellsig, df["High"])]
df["SELLP"] = dc

#買い条件
rci5 = df['rci5']

tmpbuysig = rci5 <= -89
gc = [m if d == True else np.nan for d, m in zip(tmpbuysig, df["Low"])]
df["BUYP"] = gc





#トランプ１期目からのデータ2017-2021（2016-）
start = datetime.datetime.strptime("2025-01-01", '%Y-%m-%d')
end = datetime.datetime.strptime("2026-01-01", '%Y-%m-%d')

rdf = df[(df.index > start) & (df.index < end)]




#インデックスを文字列型に（休日の抜けを無くす）
rdf.index = pd.to_datetime(rdf.index).strftime('%m-%d-%Y')
#dfに対して再検索


layout = {
    "height":800,
    "title":{"text": "{}".format(name), "x": 0.5},
    "xaxis":{"title": "日付", "rangeslider":{"visible":False}},
    "yaxis":{"title": "価格（円）", "side": "left", "tickformat": ","},
    "plot_bgcolor":"light blue"
}

data = [
    go.Candlestick(x=rdf.index, open=rdf['Open'], high=rdf['High'], low=rdf['Low'], close=rdf['Close'],
                   increasing_line_color="red",
                   increasing_line_width=1.0,
                   increasing_fillcolor="red",
                   decreasing_line_color="blue",
                   decreasing_line_width=1.0,
                   decreasing_fillcolor="blue"
                   ),
    #移動平均
    # go.Scatter(x=rdf.index, y=rdf['HMA'], name="HMA",
    #            line={"color": "royalblue", "width":1.2}),
    go.Scatter(x=rdf.index, y=rdf['MA5'], name="MA5",
               line={"color": "mediumpurple", "width":1.2}),
    go.Scatter(x=rdf.index, y=rdf['MA20'], name="MA20",
               line={"color": "pink", "width":1.2}),    
    # go.Scatter(x=rdf.index, y=rdf['MA60'], name="MA60",
    #            line={"color": "lightseagreen", "width":1.2}),
    go.Scatter(x=rdf.index, y=rdf['MA200'], name="MA200",
               line={"color": "darkred", "width":1.0}),
    #ゴールデンクロス・デッドクロス
    go.Scatter(x=rdf.index, y=rdf['BUYP'], name="CALL Buy",
               mode="markers", opacity=0.8,
               marker={"size": 15, "color": "green"}),
    go.Scatter(x=rdf.index, y=rdf['SELLP'], name="PUT Buy",
               mode="markers", opacity=0.8,
               marker={"size": 15, "color": "red", "symbol": "x"}),
    #ボリンジャーバンド
    go.Scatter(x=rdf.index, y=rdf['+2σ'], name="",
               line={"color":"lavender", "width":0}),
    go.Scatter(x=rdf.index, y=rdf['-2σ'], name="BB",
               line={"color":"lavender", "width":0},
               fill="tonexty", fillcolor="rgba(170,170,170,.2)")

]

fig = go.Figure(data = data, layout = go.Layout(layout))

fig.show()