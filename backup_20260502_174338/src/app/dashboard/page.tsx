/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Finalized Folder Structure v2.0
 * =============================================================================
 *
 * FILE PATH: src/app/dashboard/page.tsx
 * VERSION: A2.0
 * CREATED: 2026-05-02
 * LAST UPDATED: 2026-05-02
 *
 * OBJECTIVE: Main interactive dashboard with charts and AI Report generator.
 * =============================================================================
 */

'use client';

import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell 
} from 'recharts';
import { Plane, AlertTriangle, TrendingUp, FileText, Download } from 'lucide-react';

interface Accident {
  "ICAO Region": string;
  Year: number;
  Event: string;
  Fatalities: number;
  Cause: string;
  "Safety Change Introduced": string;
  "Passenger Movement (1975)": number;
  "Passenger Movement (2025)": number;
  Trend: string;
  Sources: string;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const [data, setData] = useState<Accident[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiReport, setAiReport] = useState<string>('');

  // Sample data for immediate demo
  useEffect(() => {
    const sampleData: Accident[] = [
      {
        "ICAO Region": "EUR", Year: 1977, Event: "Tenerife Airport Disaster", Fatalities: 583,
        Cause: "Runway incursion, miscommunication", "Safety Change Introduced": "ICAO standardized phraseology; CRM training",
        "Passenger Movement (1975)": 250000000, "Passenger Movement (2025)": 1200000000,
        Trend: "steady growth", Sources: ""
      },
      {
        "ICAO Region": "NAM", Year: 2001, Event: "9/11 Attacks", Fatalities: 2996,
        Cause: "Terrorist hijacking", "Safety Change Introduced": "Reinforced cockpit doors & TSA creation",
        "Passenger Movement (1975)": 400000000, "Passenger Movement (2025)": 1200000000,
        Trend: "growth with security reforms", Sources: ""
      },
      {
        "ICAO Region": "APAC", Year: 2014, Event: "Malaysia Airlines MH370", Fatalities: 239,
        Cause: "Unknown", "Safety Change Introduced": "Global aircraft tracking (GADSS)",
        "Passenger Movement (1975)": 200000000, "Passenger Movement (2025)": 2500000000,
        Trend: "fastest growth globally", Sources: ""
      },
      {
        "ICAO Region": "EUR", Year: 1988, Event: "Pan Am Flight 103", Fatalities: 270,
        Cause: "Terrorist bombing", "Safety Change Introduced": "Improved cargo screening",
        "Passenger Movement (1975)": 250000000, "Passenger Movement (2025)": 1200000000,
        Trend: "steady growth", Sources: ""
      }
    ];
    setData(sampleData);
  }, []);

  const filteredData = data.filter(item => 
    selectedRegion === 'All' || item["ICAO Region"] === selectedRegion
  );

  const fatalitiesByYear = filteredData
    .map(item => ({ year: item.Year, fatalities: item.Fatalities, event: item.Event }))
    .sort((a, b) => a.year - b.year);

  const regionFatalities = Object.entries(
    filteredData.reduce((acc, item) => {
      acc[item["ICAO Region"]] = (acc[item["ICAO Region"]] || 0) + item.Fatalities;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const generateAIReport = async () => {
    setIsGenerating(true);
    await new Promise(r => setTimeout(r, 600));

    const report = `Aviation Safety AI Report\nGenerated: ${new Date().toLocaleDateString()}\nRegion: ${selectedRegion}\n\nThe industry has achieved remarkable safety improvements despite massive growth. Continue investing in AI, training, and global standards.`;

    setAiReport(report);
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Plane className="w-10 h-10 text-sky-400" />
            <h1 className="text-4xl font-bold">Aviation Safety Dashboard</h1>
          </div>
          <button
            onClick={generateAIReport}
            disabled={isGenerating}
            className="flex items-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 px-6 py-3 rounded-2xl font-medium hover:brightness-110 transition disabled:opacity-70"
          >
            <FileText className="w-5 h-5" />
            {isGenerating ? 'Generating Report...' : 'Generate AI Report'}
          </button>
        </div>

        {/* Filter */}
        <div className="bg-zinc-900 p-6 rounded-2xl mb-8 flex gap-6 items-center">
          <label className="text-sm text-zinc-400">ICAO Region</label>
          <select 
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-xl px-5 py-3 text-white"
          >
            <option value="All">All Regions</option>
            {[...new Set(data.map(d => d["ICAO Region"]))].map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-zinc-900 p-8 rounded-3xl">
            <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-500" /> Fatalities Over Time
            </h2>
            <ResponsiveContainer width="100%" height={380}>
              <LineChart data={fatalitiesByYear}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="year" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip />
                <Line type="monotone" dataKey="fatalities" stroke="#ef4444" strokeWidth={4} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-zinc-900 p-8 rounded-3xl">
            <h2 className="text-2xl font-semibold mb-6">Fatalities by Region</h2>
            <ResponsiveContainer width="100%" height={380}>
              <PieChart>
                <Pie data={regionFatalities} cx="50%" cy="50%" outerRadius={140} dataKey="value">
                  {regionFatalities.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Report Modal */}
        {aiReport && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-6">
            <div className="bg-zinc-900 rounded-3xl max-w-2xl w-full max-h-[80vh] overflow-auto">
              <div className="p-8 border-b border-zinc-700 flex justify-between items-center">
                <h3 className="text-2xl font-semibold">AI Safety Report</h3>
                <button onClick={() => setAiReport('')} className="text-4xl text-zinc-400 hover:text-white leading-none">×</button>
              </div>
              <pre className="p-10 text-sm text-zinc-300 whitespace-pre-wrap font-mono leading-relaxed">
                {aiReport}
              </pre>
              <div className="p-6 border-t border-zinc-700 flex justify-end gap-4">
                <button onClick={() => setAiReport('')} className="px-6 py-3 text-zinc-400 hover:text-white">Close</button>
                <button
                  onClick={() => {
                    const blob = new Blob([aiReport], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `aviation-safety-report-${new Date().toISOString().slice(0,10)}.txt`;
                    a.click();
                  }}
                  className="flex items-center gap-2 bg-emerald-600 px-6 py-3 rounded-xl hover:bg-emerald-700"
                >
                  <Download className="w-5 h-5" /> Download
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}