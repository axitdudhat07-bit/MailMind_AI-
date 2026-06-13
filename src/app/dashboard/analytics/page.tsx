"use client";

import { useState } from "react";
import { 
  Sparkles, 
  TrendingUp, 
  Clock, 
  Activity, 
  ArrowUpRight, 
  Users, 
  Award,
  Zap,
  Filter,
  CheckCircle2
} from "lucide-react";

export default function DeepAnalytics() {
  const [chartFilter, setChartFilter] = useState<"7d" | "30d">("7d");
  const [selectedSender, setSelectedSender] = useState<string | null>(null);

  const mostContacted = [
    { name: "Sarah Jenkins", email: "sarah@mailmind.ai", count: 124, role: "Co-Founder", ratio: "82% response rate" },
    { name: "Design Team", email: "creative@mercer.design", count: 92, role: "Shared Group", ratio: "95% response rate" },
    { name: "Client A", email: "partner@ventures.com", count: 45, role: "External VIP", ratio: "78% response rate" },
    { name: "Marketing Sync", email: "growth@mailmind.ai", count: 40, role: "Internal List", ratio: "64% response rate" }
  ];

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
            Email Performance & Insights
          </h1>
          <p className="text-zinc-400 text-sm">
            Your AI-driven communication health metrics for the past 30 days.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productivity Card */}
        <div className="group relative rounded-2xl p-6 glass-dark border border-white/5 flex items-center justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex-1">
            <span className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/15 w-fit flex items-center justify-center mb-4">
              <Award className="w-5 h-5" />
            </span>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Productivity Score</p>
            <h2 className="text-3xl font-black text-emerald-400">92 /100</h2>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full mt-2">
              <TrendingUp className="w-3 h-3" />
              +4% from last week
            </span>
          </div>

          {/* Custom SVG Radial Meter */}
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-full h-full" viewBox="0 0 36 36">
              <path
                className="stroke-white/5"
                strokeWidth="3.5"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="stroke-emerald-400"
                strokeWidth="3.5"
                strokeDasharray="92, 100"
                strokeLinecap="round"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-zinc-300">
              92%
            </div>
          </div>
        </div>

        {/* Response Speed Card */}
        <div className="group relative rounded-2xl p-6 glass-dark border border-white/5 flex items-center justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex-1">
            <span className="p-2.5 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/15 w-fit flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </span>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Avg Response Time</p>
            <h2 className="text-3xl font-black text-blue-400 text-glow-blue">1.2h</h2>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full mt-2">
              <TrendingUp className="w-3 h-3" />
              18m faster than standard
            </span>
          </div>

          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center rounded-full bg-blue-500/5 border border-blue-500/10 glow-blue-lg animate-pulse-slow">
            <Zap className="w-7 h-7 text-blue-400 text-glow-blue" />
          </div>
        </div>

        {/* Important Rules Triggered */}
        <div className="group relative rounded-2xl p-6 glass-dark border border-white/5 flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          <div>
            <div className="flex justify-between items-center mb-4">
              <p className="text-xs font-bold text-purple-300 uppercase tracking-wider">Semantic Triggers Active</p>
              <Sparkles className="w-4 h-4 text-purple-400 text-glow-purple" />
            </div>
            <ul className="flex flex-col gap-2.5 text-[11px] text-zinc-300">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                <span>Glow negotiations (Suggesting high priority)</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                <span>Peak receiving time: 10:00 AM - 11:30 AM</span>
              </li>
            </ul>
          </div>
          <p className="text-[10px] text-zinc-500 mt-4">2 rules calibrated last 24h</p>
        </div>
      </section>

      {/* Dual Panel Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Line Chart Widget (Left 2 Columns) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="rounded-2xl p-6 glass-dark border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Email Activity by Day</h3>
                <p className="text-xs text-zinc-400">Comparing outgoing and incoming communication flows</p>
              </div>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/40 border border-white/5">
                <button 
                  onClick={() => setChartFilter("7d")}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all duration-300 ${
                    chartFilter === "7d" 
                      ? "bg-purple-600 text-white" 
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  7 Days
                </button>
                <button 
                  onClick={() => setChartFilter("30d")}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all duration-300 ${
                    chartFilter === "30d" 
                      ? "bg-purple-600 text-white" 
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  30 Days
                </button>
              </div>
            </div>

            {/* Custom SVG Line Chart with Two Data Paths (Sent and Received) */}
            <div className="w-full h-64 relative pt-4">
              <svg className="w-full h-full" viewBox="0 0 500 220" preserveAspectRatio="none">
                <defs>
                  {/* Purple/Blue Gradient for Received */}
                  <linearGradient id="gradientRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#080711" stopOpacity="0" />
                  </linearGradient>
                  {/* Pink/Purple Gradient for Sent */}
                  <linearGradient id="gradientSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f472b6" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#080711" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="110" x2="500" y2="110" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="170" x2="500" y2="170" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

                {/* Path 1: Received Emails Fills */}
                <path
                  d="M 10 160 L 80 110 L 160 130 L 240 70 L 320 100 L 400 180 L 480 140 L 480 220 L 10 220 Z"
                  fill="url(#gradientRec)"
                  className="transition-all duration-500"
                />
                {/* Path 2: Sent Emails Fills */}
                <path
                  d="M 10 190 L 80 160 L 160 170 L 240 130 L 320 150 L 400 195 L 480 180 L 480 220 L 10 220 Z"
                  fill="url(#gradientSent)"
                  className="transition-all duration-500"
                />

                {/* Line 1: Received Emails (Blue Glow) */}
                <path
                  d="M 10 160 L 80 110 L 160 130 L 240 70 L 320 100 L 400 180 L 480 140"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
                
                {/* Line 2: Sent Emails (Pink Glow) */}
                <path
                  d="M 10 190 L 80 160 L 160 170 L 240 130 L 320 150 L 400 195 L 480 180"
                  fill="none"
                  stroke="#f472b6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />

                {/* Markers */}
                <circle cx="240" cy="70" r="4.5" className="fill-[#38bdf8] stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
                <circle cx="240" cy="130" r="4.5" className="fill-[#f472b6] stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
              </svg>

              {/* Chart Labels */}
              <div className="flex justify-between items-center mt-2 px-1 text-[10px] text-zinc-500 font-bold">
                <span>Monday</span>
                <span>Tuesday</span>
                <span>Wednesday</span>
                <span>Thursday</span>
                <span>Friday</span>
                <span>Saturday</span>
                <span>Sunday</span>
              </div>
            </div>

            {/* Legend info */}
            <div className="flex gap-4 border-t border-white/5 pt-4 mt-4 text-[10px] font-bold">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-[#38bdf8] shadow" />
                <span className="text-zinc-300">Received (Avg 120/day)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-[#f472b6] shadow" />
                <span className="text-zinc-300">Sent (Avg 65/day)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Most Contacted VIP Senders (Right Column) */}
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl p-6 glass-dark border border-white/5 flex flex-col gap-6 h-full justify-between">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <Users className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Most Contacted</h3>
                    <p className="text-[10px] text-zinc-500 font-semibold">Active VIP connection tracking</p>
                  </div>
                </div>
              </div>

              {/* Contact list rows */}
              <div className="flex flex-col gap-3">
                {mostContacted.map((sender) => {
                  const isSelected = selectedSender === sender.name;
                  return (
                    <div
                      key={sender.name}
                      onClick={() => setSelectedSender(isSelected ? null : sender.name)}
                      className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer flex justify-between items-center ${
                        isSelected 
                          ? "bg-purple-600/15 border-purple-500/50 shadow-md glow-purple-lg"
                          : "bg-white/5 hover:bg-white/10 border-white/5"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-bold text-white">{sender.name}</span>
                          <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400 font-bold uppercase">
                            {sender.role}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-500 font-medium">{sender.email}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-black text-purple-400 text-glow-purple block">{sender.count}</span>
                        <span className="text-[8px] text-zinc-500 block font-semibold">{sender.ratio}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI analysis based on VIP selection */}
            <div className="border-t border-white/5 pt-4 mt-6">
              <div className="p-3.5 rounded-xl bg-purple-500/5 border border-purple-500/10 text-[10px] text-zinc-400 leading-relaxed flex gap-2.5">
                <Sparkles className="w-5 h-5 text-purple-400 shrink-0" />
                <span>
                  {selectedSender 
                    ? `AI Recommendation: You communicate with ${selectedSender} daily. Auto-generating high-priority drafts for them can save you an average of 42 minutes per week.`
                    : "Tip: Select a VIP sender from the list to view customized AI communication insights and suggestions."
                  }
                </span>
              </div>
            </div>

          </div>
        </div>

      </section>
    </div>
  );
}
