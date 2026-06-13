"use client";

import { useState, useEffect } from "react";
import { 
  Mail, 
  Inbox, 
  AlertCircle, 
  ShieldCheck, 
  TrendingUp, 
  ArrowUpRight, 
  Sparkles,
  CheckCircle2,
  Trash2,
  Send,
  Calendar,
  Layers,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

export default function DashboardHome() {
  const [email, setEmail] = useState("alex@mercer.design");
  const [name, setName] = useState("Alex Mercer");
  const [spamBlockedCount, setSpamBlockedCount] = useState(1024);
  const [unreadCount, setUnreadCount] = useState(42);
  const [insights, setInsights] = useState([
    {
      id: "meetings",
      icon: Calendar,
      title: "3 Urgent Meetings detected",
      description: "Sarah Jenkins and Client A are requesting calendar synchronization before tomorrow morning.",
      actionText: "Schedule in Calendar",
      color: "text-purple-400 border-purple-500/20 bg-purple-500/5",
      badge: "Calendar Sync"
    },
    {
      id: "newsletters",
      icon: Trash2,
      title: "Clean up Newsletters",
      description: "Unsubscribe from 8 inactive commercial newsletter senders to keep your inbox organized.",
      actionText: "Archive & Unsubscribe",
      color: "text-amber-400 border-amber-500/20 bg-amber-500/5",
      badge: "Tidy Up"
    }
  ]);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiReplies, setAiReplies] = useState<Array<{ q: string; a: string }>>([]);
  const [activeChartFilter, setActiveChartFilter] = useState<"7d" | "30d">("7d");
  const [isLoading, setIsLoading] = useState(false);
  const [isRealGmail, setIsRealGmail] = useState(false);
  const firstName = name.split(" ")[0];

  const fetchDashboardStats = async (token: string) => {
    setIsLoading(true);
    try {
      const listRes = await fetch("https://gmail.googleapis.com/v1/users/me/messages?q=is:unread&maxResults=10", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (listRes.ok) {
        const listData = await listRes.json();
        const count = listData.messages ? listData.messages.length : 0;
        setUnreadCount(count);

        if (listData.messages && listData.messages.length > 0) {
          const details = await Promise.all(
            listData.messages.slice(0, 2).map(async (msg: any) => {
              const res = await fetch(`https://gmail.googleapis.com/v1/users/me/messages/${msg.id}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              return res.ok ? res.json() : null;
            })
          );

          const parsedInsights = details
            .filter(d => d !== null)
            .map((msg: any, idx: number) => {
              const headers = msg.payload.headers;
              const subject = headers.find((h: any) => h.name.toLowerCase() === "subject")?.value || "(No Subject)";
              const from = headers.find((h: any) => h.name.toLowerCase() === "from")?.value || "";
              let senderName = from;
              const match = from.match(/(.*)<(.*)>/);
              if (match) {
                senderName = match[1].trim().replace(/['"]/g, "");
              }

              return {
                id: `gmail-${msg.id}`,
                icon: idx === 0 ? Calendar : Layers,
                title: `${subject.substring(0, 26)}...`,
                description: `New email received from ${senderName}. Open to triage.`,
                actionText: "Open in Inbox",
                color: idx === 0 ? "text-purple-400 border-purple-500/20 bg-purple-500/5" : "text-rose-400 border-rose-500/20 bg-rose-500/5",
                badge: "Live Alert"
              };
            });

          if (parsedInsights.length > 0) {
            setInsights(parsedInsights);
          }
        }
      }
      setIsRealGmail(true);
    } catch (e) {
      setIsRealGmail(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedEmail = localStorage.getItem("mailmind_user_email");
      const storedName = localStorage.getItem("mailmind_user_name");
      const token = localStorage.getItem("gmail_access_token");

      if (storedEmail) {
        setEmail(storedEmail);
        const newName = storedName || storedEmail.split('@')[0];
        setName(newName);
        
        if (token) {
          fetchDashboardStats(token);
        } else if (storedEmail !== "alex@mercer.design") {
          setSpamBlockedCount(512);
          setUnreadCount(3);
          
          const fName = newName.split(" ")[0];
          const dispName = fName.charAt(0).toUpperCase() + fName.slice(1);
          
          setInsights([
            {
              id: "meetings",
              icon: Calendar,
              title: "OpenAI Interview Requested",
              description: `OpenAI wants to schedule a 45-minute technical chat next week with ${dispName}.`,
              actionText: "Accept Interview",
              color: "text-purple-400 border-purple-500/20 bg-purple-500/5",
              badge: "Interview Invite"
            },
            {
              id: "security",
              icon: Trash2,
              title: "GitHub Dependency vulnerability",
              description: "High severity security vulnerability found in repository dependency chain.",
              actionText: "Fix Vulnerability",
              color: "text-rose-400 border-rose-500/20 bg-rose-500/5",
              badge: "Security Alert"
            }
          ]);
        }
      }
    }
  }, []);

  // Chart data
  const chartData7d = [
    { day: "Mon", count: 85 },
    { day: "Tue", count: 120 },
    { day: "Wed", count: 95 },
    { day: "Thu", count: 145 },
    { day: "Fri", count: 110 },
    { day: "Sat", count: 50 },
    { day: "Sun", count: 65 }
  ];

  const chartData30d = [
    { day: "W1", count: 420 },
    { day: "W2", count: 680 },
    { day: "W3", count: 590 },
    { day: "W4", count: 718 }
  ];

  const activeChartData = activeChartFilter === "7d" ? chartData7d : chartData30d;

  const handleActionClick = (id: string) => {
    if (id === "newsletters") {
      setSpamBlockedCount(prev => prev + 8);
    } else if (id === "meetings") {
      setUnreadCount(prev => Math.max(0, prev - 3));
    }
    setInsights(prev => prev.filter(insight => insight.id !== id));
  };

  const handleSendAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;

    const prefix = email.split('@')[0];
    const dispName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

    let response = `I've analyzed your communications for ${email}. It looks like you've received several messages regarding Q3 product pipelines. Would you like me to draft a consolidated response?`;
    
    if (email !== "alex@mercer.design") {
      response = `Hi ${dispName}! I have scanned your connected account ${email}. You have pending interview invitations from OpenAI and security alerts from GitHub. Would you like me to draft a reply or show the details?`;
    }

    if (aiQuestion.toLowerCase().includes("schedule") || aiQuestion.toLowerCase().includes("meeting") || aiQuestion.toLowerCase().includes("interview")) {
      if (email !== "alex@mercer.design") {
        response = `I detected an interview scheduling request from OpenAI for ${dispName}. They want to schedule a 45-minute technical chat. I can draft a reply with your availability.`;
      } else {
        response = `I detected three scheduling requests for ${firstName}. Sarah Jenkins is available tomorrow at 10 AM. I have reserved a tentative slot on your calendar.`;
      }
    } else if (aiQuestion.toLowerCase().includes("inbox") || aiQuestion.toLowerCase().includes("unread") || aiQuestion.toLowerCase().includes("mail") || aiQuestion.toLowerCase().includes("github")) {
      if (email !== "alex@mercer.design") {
        response = `You have 3 unread messages in your important category for ${email}. The most critical is a high-severity security alert from GitHub on repository dependencies.`;
      } else {
        response = `You currently have 42 unread messages under ${email}, with 8 flagged as high priority. Most of these are from the Engineering roadmap team.`;
      }
    } else if (aiQuestion.toLowerCase().includes("hello") || aiQuestion.toLowerCase().includes("hi")) {
      response = `Hello ${dispName}! How can I help you manage your inbox for ${email} today?`;
    }

    setAiReplies(prev => [...prev, { q: aiQuestion, a: response }]);
    setAiQuestion("");
  };

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl mx-auto">
      {/* Welcome Title Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
            Welcome back, {firstName}.
          </h1>
          <p className="text-zinc-400 text-sm">
            MailMind AI has processed <span className="text-purple-300 font-bold">1,024</span> emails since your last login.
          </p>
        </div>
        <Link
          href="/dashboard/inbox"
          className="w-fit px-5 py-2.5 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-2 glow-purple-lg transition-all duration-300 hover:scale-[1.03] active:scale-95"
        >
          View Smart Inbox
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Emails Card */}
        <div className="group relative rounded-2xl p-6 glass-dark border border-white/5 hover:border-white/10 transition-all duration-300 flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/15">
              <Mail className="w-5 h-5" />
            </div>
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <TrendingUp className="w-3 h-3" />
              +12%
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Total Emails</p>
            <h2 className="text-3xl font-black text-white">2,405</h2>
            <p className="text-[10px] text-zinc-500 mt-2">Active sync with Gmail</p>
          </div>
        </div>

        {/* Unread Emails Card */}
        <div className="group relative rounded-2xl p-6 glass-dark border border-white/5 hover:border-white/10 transition-all duration-300 flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/15">
              <Inbox className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30 text-[10px] font-bold text-rose-300">
              Needs Review
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Unread Emails</p>
            <h2 className="text-3xl font-black text-rose-400 text-glow-purple">{unreadCount}</h2>
            <p className="text-[10px] text-zinc-500 mt-2">Summarized inside inbox</p>
          </div>
        </div>

        {/* Important Emails Card */}
        <div className="group relative rounded-2xl p-6 glass-dark border border-white/5 hover:border-white/10 transition-all duration-300 flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/15">
              <AlertCircle className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/30 text-[10px] font-bold text-blue-300">
              High Priority
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Important</p>
            <h2 className="text-3xl font-black text-blue-400 text-glow-blue">8</h2>
            <p className="text-[10px] text-zinc-500 mt-2">Flagged by AI Models</p>
          </div>
        </div>

        {/* Spam Blocked Card */}
        <div className="group relative rounded-2xl p-6 glass-dark border border-white/5 hover:border-white/10 transition-all duration-300 flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/15">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <TrendingUp className="w-3 h-3" />
              +24%
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Spam Blocked</p>
            <h2 className="text-3xl font-black text-emerald-400">{spamBlockedCount}</h2>
            <p className="text-[10px] text-zinc-500 mt-2">Protected domain filters</p>
          </div>
        </div>
      </section>

      {/* Main Content Layout (Grid split between charts/insights and AI Assistant) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 columns - Activity Chart & Insights */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Chart Widget */}
          <div className="rounded-2xl p-6 glass-dark border border-white/5 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Daily Email Activity</h3>
                <p className="text-xs text-zinc-400">Incoming messages over time</p>
              </div>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/40 border border-white/5">
                <button 
                  onClick={() => setActiveChartFilter("7d")}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all duration-300 ${
                    activeChartFilter === "7d" 
                      ? "bg-purple-600 text-white" 
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  7 Days
                </button>
                <button 
                  onClick={() => setActiveChartFilter("30d")}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all duration-300 ${
                    activeChartFilter === "30d" 
                      ? "bg-purple-600 text-white" 
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  30 Days
                </button>
              </div>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="w-full h-56 relative pt-4">
              <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                <defs>
                  {/* Glowing linear gradient for line fill */}
                  <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c084fc" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#080711" stopOpacity="0" />
                  </linearGradient>
                  {/* Glowing line border gradient */}
                  <linearGradient id="chartLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#f472b6" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="150" x2="500" y2="150" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

                {/* SVG Line Fill */}
                <path
                  d={
                    activeChartFilter === "7d"
                      ? "M 10 150 L 80 110 L 160 130 L 240 80 L 320 110 L 400 170 L 480 150 L 480 200 L 10 200 Z"
                      : "M 10 160 L 160 110 L 320 130 L 480 90 L 480 200 L 10 200 Z"
                  }
                  fill="url(#chartGlow)"
                  className="transition-all duration-500 ease-in-out"
                />

                {/* SVG Stroke Line */}
                <path
                  d={
                    activeChartFilter === "7d"
                      ? "M 10 150 L 80 110 L 160 130 L 240 80 L 320 110 L 400 170 L 480 150"
                      : "M 10 160 L 160 110 L 320 130 L 480 90"
                  }
                  fill="none"
                  stroke="url(#chartLine)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-in-out"
                />

                {/* Interaction Circles */}
                {activeChartFilter === "7d" ? (
                  <>
                    <circle cx="10" cy="150" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
                    <circle cx="80" cy="110" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
                    <circle cx="160" cy="130" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
                    <circle cx="240" cy="80" r="5" className="fill-purple-300 stroke-purple-500 stroke-2 hover:r-7 cursor-pointer" />
                    <circle cx="320" cy="110" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
                    <circle cx="400" cy="170" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
                    <circle cx="480" cy="150" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 hover:r-6 cursor-pointer" />
                  </>
                ) : (
                  <>
                    <circle cx="10" cy="160" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 cursor-pointer" />
                    <circle cx="160" cy="110" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 cursor-pointer" />
                    <circle cx="320" cy="130" r="4" className="fill-purple-400 stroke-[#080711] stroke-2 cursor-pointer" />
                    <circle cx="480" cy="90" r="5" className="fill-purple-300 stroke-purple-500 stroke-2 cursor-pointer" />
                  </>
                )}
              </svg>

              {/* Chart Labels */}
              <div className="flex justify-between items-center mt-2 px-1 text-[10px] text-zinc-500 font-bold">
                {activeChartFilter === "7d" ? (
                  <>
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </>
                ) : (
                  <>
                    <span>Week 1</span>
                    <span>Week 2</span>
                    <span>Week 3</span>
                    <span>Week 4</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* AI Insights Card Section */}
          <div className="rounded-2xl p-6 glass-dark border border-white/5 flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-5 h-5 text-purple-400 text-glow-purple" />
                <h3 className="text-lg font-bold text-white">AI Action Insights</h3>
              </div>
              <p className="text-xs text-zinc-400">Intelligent priority actions based on semantics</p>
            </div>

            <div className="flex flex-col gap-4">
              {insights.length === 0 ? (
                <div className="flex items-center gap-3 p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 text-emerald-300 text-xs font-semibold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Your workspace is perfectly tidy! No critical items require attention.
                </div>
              ) : (
                insights.map((insight) => {
                  const Icon = insight.icon;
                  return (
                    <div 
                      key={insight.id}
                      className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border transition-all duration-300 ${insight.color}`}
                    >
                      <div className="flex gap-3">
                        <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 w-fit h-fit shrink-0">
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-white">{insight.title}</span>
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 font-bold uppercase">
                              {insight.badge}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 leading-relaxed max-w-lg">{insight.description}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleActionClick(insight.id)}
                        className="px-4 py-2 text-[10px] font-bold rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all duration-300 self-end md:self-center"
                      >
                        {insight.actionText}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right column - AI Assistant panel */}
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl p-6 glass-dark border border-white/5 flex flex-col gap-6 h-full justify-between">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <div className="relative p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <Sparkles className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">AI Assistant</h3>
                    <p className="text-[10px] text-zinc-500">Continuous context learning</p>
                  </div>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold uppercase animate-pulse">
                  Online
                </span>
              </div>

              {/* Assistant Message Bubble */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-zinc-300 leading-relaxed">
                Draft professional replies, summarize long threads, and get insights on your email communication habits in seconds.
              </div>

              {/* Chat replies */}
              <div className="flex flex-col gap-4 overflow-y-auto max-h-[160px] pr-2">
                {aiReplies.map((reply, index) => (
                  <div key={index} className="flex flex-col gap-2">
                    <div className="text-[10px] font-bold text-purple-300 text-right">You: &quot;{reply.q}&quot;</div>
                    <div className="p-3 rounded-lg bg-purple-600/10 border border-purple-500/20 text-[11px] text-zinc-300 leading-relaxed">
                      {reply.a}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated Chat Box */}
            <form onSubmit={handleSendAi} className="relative mt-4">
              <input
                type="text"
                placeholder="Ask AI about your communication flow..."
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 pr-10 transition-all"
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
