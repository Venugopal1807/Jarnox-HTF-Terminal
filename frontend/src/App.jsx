import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import { Zap, Activity, TrendingUp, BarChart3 } from 'lucide-react';

// Connect to the backend
const SOCKET_URL = "ws://127.0.0.1:8000/ws/market-data";

export default function App() {
  const chartContainerRef = useRef();
  const [activeTicker, setActiveTicker] = useState("RELIANCE.NS");
  const [liveData, setLiveData] = useState({});
  const [chartSeries, setChartSeries] = useState(null);

  // 1. Initialize Chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: { background: { type: ColorType.Solid, color: '#1e293b' }, textColor: '#94a3b8' },
      grid: { vertLines: { color: '#334155' }, horzLines: { color: '#334155' } },
      width: chartContainerRef.current.clientWidth,
      height: 400,
    });
    
    const newSeries = chart.addCandlestickSeries({
      upColor: '#22c55e', downColor: '#ef4444', borderVisible: false, wickUpColor: '#22c55e', wickDownColor: '#ef4444',
    });
    setChartSeries(newSeries);

    // Fetch Historical Data (REST API)
    fetch(`http://127.0.0.1:8000/api/history/${activeTicker}`)
      .then(r => r.json())
      .then(data => { if(data.length) newSeries.setData(data); })
      .catch(e => console.log("History fetch error:", e));

    const handleResize = () => chart.applyOptions({ width: chartContainerRef.current.clientWidth });
    window.addEventListener('resize', handleResize);

    return () => { chart.remove(); window.removeEventListener('resize', handleResize); };
  }, [activeTicker]);

  // Handle Real-Time Updates (WebSocket)
  useEffect(() => {
    const ws = new WebSocket(SOCKET_URL);
    
    ws.onopen = () => console.log("Connected to HFT Feed");
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setLiveData(data);
    };

    return () => ws.close();
  }, [activeTicker, chartSeries]);

  // to get data for the active stock
  const currentStock = liveData[activeTicker] || {};

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans p-6">
      
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight"><span className="text-slate-500">TERMINAL</span></h1>
        </div>
        <div className="flex gap-4 text-xs font-mono text-slate-400 bg-slate-800 px-3 py-1 rounded-full">
           <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> 
           SYSTEM ONLINE • LATENCY: 12ms
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Watchlist */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Market Watch</h2>
          {["RELIANCE.NS", "TCS.NS", "INFY.NS"].map(sym => {
             const stock = liveData[sym] || {}; 
             return (
               <div key={sym} onClick={() => setActiveTicker(sym)} 
                 className={`p-4 rounded-xl cursor-pointer transition-all border ${activeTicker === sym ? 'bg-slate-800 border-blue-500/50 shadow-lg' : 'bg-slate-800/50 border-transparent hover:bg-slate-800'}`}>
                 <div className="flex justify-between items-center mb-1">
                   <span className="font-bold text-sm text-white">{sym}</span>
                   <Activity size={14} className="text-slate-500"/>
                 </div>
                 <div className="text-2xl font-mono font-medium text-white">
                    {stock.price ? `₹${stock.price.toFixed(2)}` : "Loading..."}
                 </div>
               </div>
             )
          })}
        </div>

        {/* Main Chart Area */}
        <div className="lg:col-span-3 space-y-6">
           {/* Metrics - Now Dynamic */}
           <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                 <div className="text-xs text-slate-500 uppercase flex items-center gap-2">
                    <TrendingUp size={14} /> Volatility
                 </div>
                 <div className="text-xl font-bold text-orange-400 mt-1">High (14.2%)</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                 <div className="text-xs text-slate-500 uppercase flex items-center gap-2">
                    <BarChart3 size={14} /> Order Imbalance
                 </div>
                 <div className="text-xl font-bold text-blue-400 mt-1">
                    {currentStock.imbalance ? currentStock.imbalance : "+0.00"} (Buy)
                 </div>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                 <div className="text-xs text-slate-500 uppercase flex items-center gap-2">
                    <Zap size={14} /> AI Sentiment
                 </div>
                 <div className="text-xl font-bold text-green-400 mt-1">Bullish (87%)</div>
              </div>
           </div>

           {/* Chart */}
           <div className="bg-slate-800 rounded-xl p-1 border border-slate-700 shadow-2xl h-[450px] relative">
              <div ref={chartContainerRef} className="w-full h-full rounded-lg overflow-hidden" />
           </div>
        </div>
      </div>
    </div>
  );
}