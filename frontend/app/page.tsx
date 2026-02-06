"use client";

import { useEffect, useState } from "react";

interface WebhookEvent {
  id: number;
  repo_name: string;
  sender: string;
  event_type: string;
  created_at: string;
}

export default function Home(){
  const [event, setEvent] = useState<WebhookEvent[]>([]);
  const [loading , setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const simulateEvent = (type: string) => {
    const newEvent: WebhookEvent = {
      id: Date.now(),
      event_type: type,
      repo_name: type === "STAR" ? "webhook-platform" : "frontend-dashboard",
      sender: type === "STAR" ? "happy_user_99" : "mishop-15",
      created_at: new Date().toISOString(),
    };
    setEvent((prev) => [newEvent, ...prev].slice(0, 10));
  };


  const fetchevent = async() => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(()=> controller.abort(), 800);
      const res = await fetch("http://localhost:3000/events", { signal: controller.signal});
      clearTimeout(timeoutId);
      if(!res.ok) throw new Error("backend unavailable");
      const data = await res.json();
      setEvent(data);
      setLoading(false);
      setIsDemoMode(false);
    }
    catch(error){
      if(!isDemoMode){
        setIsDemoMode(true);
        setLoading(false);
      }
    }
  }
  useEffect(()=> {
    fetchevent();
    const interval = setInterval(fetchevent, 2000);
    return () => clearInterval(interval);
  }, []);
  return (
    <main className="min-h-screen bg-gray-900 text-white p-10 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-6">
          <h1 className="text-3xl font-bold text-blue-400 tracking-tight">
            Webhook Processor
          </h1>
          
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono border ${
            isDemoMode 
              ? "bg-yellow-900/30 border-yellow-700 text-yellow-400" 
              : "bg-green-900/30 border-green-700 text-green-400"
          }`}>
            <span className={`w-2 h-2 rounded-full ${isDemoMode ? "bg-yellow-500" : "bg-green-500 animate-pulse"}`}></span>
            {isDemoMode ? "DEMO MODE (OFFLINE)" : "LIVE CONNECTION"}
          </div>
        </div>
        {isDemoMode && (
          <div className="mb-8 p-6 bg-gray-800/50 rounded-xl border border-yellow-900/50">
            <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">
              Simulation Controls
            </h3>
            <div className="flex gap-4 flex-wrap">
              <button 
                onClick={() => simulateEvent("STAR")}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-900/40 hover:bg-yellow-800/60 border border-yellow-700/50 text-yellow-200 rounded-lg transition-all active:scale-95"
              >
                <span></span> Simulate Star
              </button>
              
              <button 
                onClick={() => simulateEvent("PUSH")}
                className="flex items-center gap-2 px-4 py-2 bg-blue-900/40 hover:bg-blue-800/60 border border-blue-700/50 text-blue-200 rounded-lg transition-all active:scale-95"
              >
                <span></span> Simulate Push
              </button>

              <button 
                onClick={() => simulateEvent("PR_OPEN")}
                className="flex items-center gap-2 px-4 py-2 bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/50 text-purple-200 rounded-lg transition-all active:scale-95"
              >
                <span></span> Simulate PR
              </button>
            </div>
            <p className="mt-3 text-xs text-gray-500">
              * Backend is unreachable. Use these buttons to demonstrate UI functionality.
            </p>
          </div>
        )}

        <div className="bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-900/50 text-gray-400 uppercase text-xs font-semibold tracking-wider">
              <tr>
                <th className="p-5 border-b border-gray-700">Event ID</th>
                <th className="p-5 border-b border-gray-700">Type</th>
                <th className="p-5 border-b border-gray-700">Repository</th>
                <th className="p-5 border-b border-gray-700">Sender</th>
                <th className="p-5 border-b border-gray-700">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-500 animate-pulse">
                    Connecting to backend...
                  </td>
                </tr>
              ) : event.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-500">
                    {isDemoMode ? "Use controls above to generate events." : "Waiting for live GitHub events..."}
                  </td>
                </tr>
              ) : (
                event.map((event) => (
                  <tr key={event.id} className="group hover:bg-gray-700/30 transition-all duration-200">
                    <td className="p-5 font-mono text-gray-500 text-sm">
                      #{event.id.toString().slice(-4)}
                    </td>
                    <td className="p-5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${
                        event.event_type === 'PUSH' ? 'bg-blue-900/50 text-blue-200 border border-blue-800' :
                        event.event_type === 'STAR' ? 'bg-yellow-900/50 text-yellow-200 border border-yellow-800' :
                        'bg-purple-900/50 text-purple-200 border border-purple-800'
                      }`}>
                        {event.event_type}
                      </span>
                    </td>
                    <td className="p-5 font-medium text-gray-200">{event.repo_name}</td>
                    <td className="p-5 text-gray-400">{event.sender}</td>
                    <td className="p-5 text-sm text-gray-500 font-mono">
                      {new Date(event.created_at).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}