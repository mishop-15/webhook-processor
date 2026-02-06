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
  const [event, setevent] = useState<WebhookEvent[]>([]);
  const [loading , setLoading] = useState(true);

  const fetchevent = async() => {
    try {
      const res = await fetch("http://localhost:3000/events");
      if(!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setevent(data);
      setLoading(false);
    }
    catch(error){
      console.error("error fetching event: ", error);
    }
  }
  useEffect(()=> {
    fetchevent();
    const interval = setInterval(fetchevent, 2000);
    return () => clearInterval(interval);
  })
  return (
    <main className="min-h-screen bg-gray-800 text-white p-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-blue-400">
             Webhook Processor
          </h1>
          <span className="bg-green-900 text-green-300 px-3 py-1 rounded-full text-sm font-mono animate-pulse">
            Live Status: Active
          </span>
        </div>

        <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden border border-gray-700">
          <table className="w-full text-left">
            <thead className="bg-gray-700 text-gray-300 uppercase text-xs font-semibold tracking-wider">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Event Type</th>
                <th className="p-4">Repository</th>
                <th className="p-4">Sender</th>
                <th className="p-4">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400">
                    Connecting to Backend...
                  </td>
                </tr>
              ) : event.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    No event yet. Send a webhook!
                  </td>
                </tr>
              ) : (
                event.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-750 transition-colors">
                    <td className="p-4 font-mono text-gray-500">#{event.id}</td>
                    <td className="p-4">
                      <span className="bg-blue-900 text-blue-200 px-2 py-1 rounded text-xs font-bold uppercase">
                        {event.event_type}
                      </span>
                    </td>
                    <td className="p-4 font-semibold">{event.repo_name}</td>
                    <td className="p-4 text-gray-300">{event.sender}</td>
                    <td className="p-4 text-sm text-gray-400">
                      {new Date(event.created_at).toLocaleString()}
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