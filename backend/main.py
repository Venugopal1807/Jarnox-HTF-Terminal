import asyncio
import json
import random
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
import pandas as pd
import numpy as np

app = FastAPI(title="Jarnox HFT Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket Manager 
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

# Data Calculation & REST APIs

@app.get("/companies")
def get_companies():
    return ["RELIANCE.NS", "TCS.NS", "INFY.NS"]

@app.get("/summary/{symbol}")
def get_summary(symbol: str):
    
    try:
        stock = yf.Ticker(symbol)
        # Fetch 1 year of data for 52-week calculations
        df = stock.history(period="1y")
        
        if df.empty:
            raise HTTPException(status_code=404, detail="Data not found")
            
        # Transformations & Metrics
        current_price = df['Close'].iloc[-1]
        high_52 = df['High'].max()
        low_52 = df['Low'].min()
        avg_close = df['Close'].mean()
        
        # 7-day Moving Average
        ma_7 = df['Close'].rolling(window=7).mean().iloc[-1]
        
        # Daily Return
        prev_close = df['Close'].iloc[-2]
        daily_return = ((current_price - prev_close) / prev_close) * 100

        sentiment = "Bullish" if current_price > ma_7 else "Bearish"

        return {
            "symbol": symbol,
            "current_price": round(current_price, 2),
            "52_week_high": round(high_52, 2),
            "52_week_low": round(low_52, 2),
            "avg_close_1y": round(avg_close, 2),
            "ma_7_day": round(ma_7, 2),
            "daily_return_pct": round(daily_return, 2),
            "ai_sentiment": sentiment
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history/{symbol}")
def get_history(symbol: str):
    try:
        stock = yf.Ticker(symbol)
        df = stock.history(period="1mo", interval="15m")
        if df.empty: return []
        
        chart_data = []
        for index, row in df.iterrows():
            chart_data.append({
                "time": int(index.timestamp()),
                "open": row['Open'], "high": row['High'],
                "low": row['Low'], "close": row['Close']
            })
        return chart_data
    except Exception as e:
        print(f"Error fetching {symbol}: {e}")
        return []

# Async / HFT Feature 
async def market_data_simulator():
    tickers = ["RELIANCE.NS", "TCS.NS", "INFY.NS"]
    prices = {t: 2400.0 for t in tickers} 
    
    while True:
        data_packet = {}
        for ticker in tickers:
            change = random.uniform(-2.0, 2.0)
            prices[ticker] += change
            
            data_packet[ticker] = {
                "price": round(prices[ticker], 2),
                "volume": random.randint(100, 500),
                "imbalance": round(random.uniform(-0.5, 0.5), 2) # Creativity Metric
            }
        
        await manager.broadcast(json.dumps(data_packet))
        await asyncio.sleep(0.5)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(market_data_simulator())

@app.websocket("/ws/market-data")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)