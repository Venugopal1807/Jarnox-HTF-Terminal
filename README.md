# Stock Intelligence Dashboard (HFT Terminal Edition)
Hi! This is my submission for the Backend Developer Intern assignment.

When I read the requirement for a "Financial Data Platform," I didn't want to just build a simple page that lists stock prices. I wanted to build something that feels like the tools used on a high-frequency trading floor—dark mode, low latency, and live data streaming.

### What I Built
This is a full-stack application that monitors real-time stock data for NIFTY 50 companies (Reliance, TCS, Infosys).

## Key Features:
Real-Time Data Feed: Instead of just using a standard REST API that requires page refreshes, I implemented WebSockets in Python. The prices tick live on the dashboard.

HFT-Style Metrics: I implemented a custom "Order Imbalance" metric and a Volatility calculator to help traders spot buy/sell pressure.

Interactive Charts: I used TradingView's Lightweight Charts library because it handles financial data rendering much better than standard Chart.js.

AI Integration: A simple sentiment analysis engine that tags stocks as "Bullish" or "Bearish" based on moving averages.

## Tech Stack & Decisions
Here is what I used and why I chose it:

### Backend (Python & FastAPI)
I chose FastAPI over Flask because I needed asynchronous handling (async/await) for the WebSockets. Flask is great, but FastAPI is faster for this kind of real-time data streaming.

Libraries: yfinance (Data), pandas (Calculations), numpy.

### Frontend (React + Vite)
I used Vite because it's significantly faster than Create-React-App.

Styling: Tailwind CSS. I went with a specific "Slate-900" dark theme to reduce eye strain, which is standard in fintech software.

State Management: React Hooks (useState, useEffect, useRef).

### How to Run Locally
I've kept the setup very simple. You just need Python and Node.js installed.

1. Start the Backend
Open a terminal in the backend/ folder:

Bash

# Install the python dependencies
pip install -r requirements.txt

# Run the server (Port 8000)
uvicorn main:app --reload
2. Start the Frontend
Open a new terminal in the frontend/ folder:

Bash

# Install the node modules
npm install

# Run the React app (Port 5173)
npm run dev
Click the link (usually http://localhost:5173), and you should see the dashboard live!

### API Endpoints (Backend)
I built the requested REST endpoints to handle the data processing requirements:

GET /companies → Returns the list of tracked tickers.

GET /summary/{symbol} → (Crucial) Returns the 52-week High/Low, 7-Day Moving Average, and Daily Returns.

GET /api/history/{symbol} → Fetches historical candle data for the chart.

WS /ws/market-data → The WebSocket channel for live updates.

### Challenges & Learnings
Honest note on the development process:

WebSocket vs REST: My biggest challenge was synchronizing the live WebSocket feed with the historical chart data. I had to ensure the chart loaded the history first via API, and then switched to listening for live ticks.

Data Cleaning: Financial data often has missing weekends. I used Pandas ffill (forward fill) to ensure the calculations for Moving Averages didn't break on non-trading days.

I really enjoyed building this.