"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Sparkles, 
  Mail, 
  ArrowRight, 
  Shield, 
  Check, 
  Activity, 
  Sliders, 
  MessageSquare,
  Zap,
  Star
} from "lucide-react";

const fetchGoogleProfile = async (accessToken: string) => {
  const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    throw new Error("Invalid or expired Google Access Token");
  }
  return res.json();
};

export default function Home() {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annually">("monthly");
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  
  // Login states
  const [errorMsg, setErrorMsg] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [googleSdkReady, setGoogleSdkReady] = useState(false);

  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [connectedName, setConnectedName] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const email = localStorage.getItem("mailmind_user_email");
      const name = localStorage.getItem("mailmind_user_name");
      if (email) {
        setConnectedEmail(email);
        setConnectedName(name || email.split('@')[0]);
      }
    }
  }, []);

  // Poll until Google Identity Services SDK is ready
  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 50; // 10 seconds max
    const interval = setInterval(() => {
      attempts++;
      // @ts-ignore
      if (typeof google !== "undefined" && google?.accounts?.oauth2) {
        setGoogleSdkReady(true);
        clearInterval(interval);
      } else if (attempts >= maxAttempts) {
        clearInterval(interval);
      }
    }, 200);
    return () => clearInterval(interval);
  }, []);

  const handleGetStarted = (e: React.MouseEvent) => {
    if (connectedEmail) {
      return;
    }
    e.preventDefault();
    setIsLoginModalOpen(true);
  };

  const handleGoogleSignIn = () => {
    setErrorMsg("");

    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setErrorMsg("Google Client ID is not configured. Please add NEXT_PUBLIC_GOOGLE_CLIENT_ID to your .env.local file.");
      return;
    }

    try {
      // @ts-ignore
      if (!googleSdkReady || typeof google === "undefined" || !google?.accounts?.oauth2) {
        // Try to wait a bit longer before giving up
        setErrorMsg("Google SDK is still loading — please wait 2 seconds and try again.");
        // Auto-retry after 2s
        setTimeout(() => {
          setErrorMsg("");
          // @ts-ignore
          if (typeof google !== "undefined" && google?.accounts?.oauth2) {
            setGoogleSdkReady(true);
          }
        }, 2000);
        return;
      }

      setIsConnecting(true);

      // LOGIN SCOPE: Only request basic profile + email.
      // These are non-sensitive and work on ALL Google apps — no verification,
      // no test-user setup, no Error 403. gmail.readonly is requested separately
      // inside the inbox via incremental authorization ONLY when needed.
      // @ts-ignore
      const tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "openid profile email",
        callback: async (tokenResponse: any) => {
          if (!tokenResponse?.access_token) {
            setErrorMsg("Sign-in was cancelled or failed. Please try again.");
            setIsConnecting(false);
            return;
          }
          try {
            const profile = await fetchGoogleProfile(tokenResponse.access_token);
            // Store the profile token — this is a profile-only token.
            // A separate gmail token will be requested in the inbox.
            localStorage.setItem("gmail_access_token", tokenResponse.access_token);
            localStorage.setItem("mailmind_user_email", profile.email);
            localStorage.setItem("mailmind_user_name", profile.name || profile.email.split("@")[0]);
            localStorage.setItem("mailmind_user_picture", profile.picture || "");
            setConnectedEmail(profile.email);
            setConnectedName(profile.name || profile.email.split("@")[0]);
            setIsLoginModalOpen(false);
            router.push("/dashboard");
          } catch (err: any) {
            setErrorMsg("Signed in but could not fetch your profile. Please try again.");
          } finally {
            setIsConnecting(false);
          }
        },
        error_callback: (err: any) => {
          if (err?.type !== "popup_closed") {
            setErrorMsg("Google sign-in failed: " + (err?.message || err?.type || "Unknown error"));
          }
          setIsConnecting(false);
        },
      });

      tokenClient.requestAccessToken({ prompt: "select_account" });
    } catch (err: any) {
      setErrorMsg("Could not launch Google sign-in: " + err.message);
      setIsConnecting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080711] text-zinc-100 overflow-x-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[450px] h-[450px] bg-indigo-900/15 rounded-full blur-[100px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 glass-dark border-b border-white/5 px-6 py-4 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 group-hover:border-purple-500/50 group-hover:scale-105 transition-all duration-300">
              <Sparkles className="w-6 h-6 text-purple-400 text-glow-purple" />
              <div className="absolute inset-0 rounded-xl bg-purple-500/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
            <span className="text-xl font-bold tracking-wider bg-gradient-to-r from-white via-zinc-200 to-purple-400 bg-clip-text text-transparent">
              MAILMIND AI
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <Link href="#features" className="hover:text-purple-400 transition-colors">Features</Link>
            <Link href="#preview" className="hover:text-purple-400 transition-colors">Live Preview</Link>
            <Link href="#pricing" className="hover:text-purple-400 transition-colors">Pricing</Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              onClick={handleGetStarted}
              className="px-5 py-2 text-sm font-medium rounded-full bg-purple-600 hover:bg-purple-500 text-white transition-all-300 glow-purple-lg hover:scale-[1.03] active:scale-[0.98]"
            >
              {connectedEmail ? "DASHBOARD" : "GET STARTED"}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 max-w-7xl mx-auto text-center z-10">
        {/* Top Capsule Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-dark border border-purple-500/20 text-xs font-semibold uppercase tracking-widest text-purple-300 mb-8 animate-float">
          <Zap className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
          Futuristic Productivity
        </div>

        {/* Heading */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight max-w-5xl mx-auto mb-6">
          Your AI-Powered{" "}
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent text-glow-purple">
            Smart Gmail Workspace
          </span>
        </h1>

        {/* Subheading */}
        <p className="text-lg md:text-xl text-zinc-400 max-w-3xl mx-auto mb-10 leading-relaxed">
          Transform the mundane task of email management into an elevated, high-performance experience.
          Intelligent, visionary, and hyper-efficient.
        </p>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <Link 
            href="/dashboard" 
            onClick={handleGetStarted}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center justify-center gap-3 transition-all duration-300 glow-purple-lg hover:scale-105 active:scale-95"
          >
            {connectedEmail ? "DASHBOARD" : "GET STARTED"}
            <ArrowRight className="w-5 h-5" />
          </Link>
          
          <Link 
            href="/dashboard"
            onClick={handleGetStarted}
            className="w-full sm:w-auto px-8 py-4 rounded-xl glass-dark hover:bg-white/5 border border-white/10 text-white font-semibold flex items-center justify-center gap-3 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <Mail className="w-5 h-5 text-purple-400" />
            {connectedEmail ? `CONNECTED: ${connectedEmail}` : "CONNECT GMAIL"}
          </Link>
        </div>

        {/* Interactive Dashboard Mockup Preview */}
        <div id="preview" className="relative max-w-5xl mx-auto rounded-2xl p-2 glass-dark border border-white/10 shadow-2xl overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 via-transparent to-blue-500/5 pointer-events-none" />
          {/* Glowing background light on hover */}
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-3/4 h-[350px] bg-purple-500/10 rounded-full blur-[100px] group-hover:bg-purple-500/15 transition-all duration-700 pointer-events-none" />
          
          {/* Simulated Browser Bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-black/40 rounded-t-xl border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/70" />
              <div className="w-3 h-3 rounded-full bg-amber-500/70" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
            </div>
            <div className="px-4 py-0.5 rounded bg-white/5 text-xs text-zinc-500 max-w-md truncate">
              mailmind.ai/dashboard
            </div>
            <div className="w-12 h-2" />
          </div>

          {/* Dummy Mockup Contents */}
          <div className="bg-[#0f0c1e]/90 p-6 md:p-8 text-left grid grid-cols-1 md:grid-cols-4 gap-6 select-none">
            {/* Sidebar Mock */}
            <div className="hidden md:flex flex-col gap-6 border-r border-white/5 pr-6">
              <div className="flex items-center gap-2 px-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <span className="text-sm font-bold tracking-wider text-white">MAILMIND AI</span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="px-3 py-2 rounded-lg bg-purple-500/15 border border-purple-500/20 text-purple-300 text-xs font-semibold">Dashboard</div>
                <div className="px-3 py-2 rounded-lg text-zinc-400 text-xs font-medium hover:bg-white/5">Inbox</div>
                <div className="px-3 py-2 rounded-lg text-zinc-400 text-xs font-medium hover:bg-white/5">Important</div>
                <div className="px-3 py-2 rounded-lg text-zinc-400 text-xs font-medium hover:bg-white/5">Analytics</div>
              </div>
            </div>

            {/* Dashboard Content Mock */}
            <div className="md:col-span-3 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Welcome back, Alex.</h3>
                  <p className="text-xs text-zinc-400">AI has triaged 1,024 emails since your last login.</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/40" />
              </div>

              {/* Mini Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Total Emails</div>
                  <div className="text-lg font-bold text-purple-300">2,405</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Unread</div>
                  <div className="text-lg font-bold text-rose-400">42</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Spam Blocked</div>
                  <div className="text-lg font-bold text-emerald-400">1,024</div>
                </div>
              </div>

              {/* Chart Mock */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 h-36 flex flex-col justify-between">
                <div className="text-xs font-semibold text-zinc-300">Daily Email Activity</div>
                <div className="w-full h-20 flex items-end justify-between gap-1 mt-2">
                  {[40, 25, 60, 45, 80, 55, 95, 70, 85, 65, 110, 80].map((val, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center group/bar">
                      <div 
                        style={{ height: `${(val / 120) * 100}%` }}
                        className="w-full bg-gradient-to-t from-purple-600 to-indigo-400 rounded-t opacity-80 group-hover/bar:opacity-100 transition-opacity" 
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 relative z-10 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center mb-16">
          <span className="px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-bold uppercase tracking-wider text-purple-300">
            Intelligent Automation
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold mt-6 max-w-3xl mx-auto">
            Features designed for power users who require speed without sacrificing aesthetics.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: AI SMART TRIAGE */}
          <div className="group relative rounded-2xl p-8 glass-dark hover:border-purple-500/30 transition-all duration-300 flex flex-col justify-between">
            <div className="absolute inset-0 rounded-2xl bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div>
              <div className="p-3 rounded-xl bg-purple-500/10 w-fit mb-6 border border-purple-500/20 text-purple-300 group-hover:scale-110 transition-transform duration-300">
                <Sliders className="w-6 h-6" />
              </div>
              <h3 className="text-xs font-bold text-purple-400 tracking-widest uppercase mb-2">AI Smart Triage</h3>
              <h4 className="text-xl font-bold text-white mb-4">Categorize at the speed of thought.</h4>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Automatically triage newsletters, priorities, and updates using advanced semantic understanding. Keep the clutter out.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-white/5 flex gap-2">
              <span className="px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-bold">PRIORITY</span>
              <span className="px-2.5 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-bold">NEWSLETTER</span>
              <span className="px-2.5 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-bold">WORK</span>
            </div>
          </div>

          {/* Card 2: Sender Management */}
          <div className="group relative rounded-2xl p-8 glass-dark hover:border-blue-500/30 transition-all duration-300 flex flex-col justify-between">
            <div className="absolute inset-0 rounded-2xl bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div>
              <div className="p-3 rounded-xl bg-blue-500/10 w-fit mb-6 border border-blue-500/20 text-blue-300 group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xs font-bold text-blue-400 tracking-widest uppercase mb-2">Sender Management</h3>
              <h4 className="text-xl font-bold text-white mb-4">Unsubscribe with a single keystroke.</h4>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Bulk actions, instant unsubscribes, and sophisticated relationship tracking. Block persistent domains and monitor sender behavior in real time.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-white/5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Spam Filter Rate</span>
                <span className="text-emerald-400 font-bold">99.8% Perfect</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-full w-[99.8%] rounded-full" />
              </div>
            </div>
          </div>

          {/* Card 3: DEEP ANALYTICS */}
          <div className="group relative rounded-2xl p-8 glass-dark hover:border-pink-500/30 transition-all duration-300 flex flex-col justify-between">
            <div className="absolute inset-0 rounded-2xl bg-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div>
              <div className="p-3 rounded-xl bg-pink-500/10 w-fit mb-6 border border-pink-500/20 text-pink-300 group-hover:scale-110 transition-transform duration-300">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xs font-bold text-pink-400 tracking-widest uppercase mb-2">Deep Analytics</h3>
              <h4 className="text-xl font-bold text-white mb-4">Understand your communication flow.</h4>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Visualize your email habits with high-fidelity interactive charts. Beautiful glowing lines and responsive bars fade into the glass surface.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between text-xs">
              <span className="text-zinc-500">Productivity Score</span>
              <span className="text-glow-purple text-purple-400 font-bold">92/100 (+4%)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6 relative z-10 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4">Clear, transparent pricing</h2>
          <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
            Choose the plan that matches your workflow. Toggle annual billing to save 20%.
          </p>

          {/* Billing Cycle Switch */}
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10 mt-8">
            <button 
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all duration-300 ${
                billingCycle === "monthly" 
                  ? "bg-purple-600 text-white" 
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              MONTHLY
            </button>
            <button 
              onClick={() => setBillingCycle("annually")}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all duration-300 ${
                billingCycle === "annually" 
                  ? "bg-purple-600 text-white" 
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              ANNUALLY (Save 20%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Starter Plan */}
          <div className="group relative rounded-2xl p-8 glass-dark hover:border-white/20 transition-all duration-300 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Starter</h3>
              <p className="text-zinc-400 text-sm mb-6">Essential tools for individual users.</p>
              
              <div className="flex items-baseline gap-2 mb-8">
                <span className="text-4xl font-extrabold text-white">$0</span>
                <span className="text-zinc-500 text-sm">/ month</span>
              </div>

              <ul className="flex flex-col gap-4 text-sm text-zinc-300 mb-8">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Basic Smart Inbox
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  AI Triage & Categorization
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Standard Support
                </li>
              </ul>
            </div>

            <Link 
              href="/dashboard"
              onClick={handleGetStarted}
              className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 hover:border-white/20 text-center font-bold text-sm transition-all duration-300 mt-auto block"
            >
              {connectedEmail ? "Go to Dashboard" : "Get Started"}
            </Link>
          </div>

          {/* Pro Plan (MOST POPULAR) */}
          <div className="group relative rounded-2xl p-8 bg-gradient-to-b from-[#181135] to-[#0e0a24] border-2 border-purple-500 glow-purple-lg transition-all duration-300 flex flex-col justify-between scale-100 md:scale-[1.03] z-20">
            {/* Most Popular Ribbon */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-[10px] font-bold tracking-widest text-white uppercase shadow-md flex items-center gap-1.5">
              <Star className="w-3 h-3 fill-white" />
              Most Popular
            </div>

            <div>
              <h3 className="text-xl font-bold text-white mb-2">Pro</h3>
              <p className="text-zinc-400 text-sm mb-6">For power users who need extreme speed.</p>
              
              <div className="flex items-baseline gap-2 mb-8">
                <span className="text-4xl font-extrabold text-white">
                  {billingCycle === "monthly" ? "$15" : "$12"}
                </span>
                <span className="text-zinc-500 text-sm">/ month</span>
              </div>

              <ul className="flex flex-col gap-4 text-sm text-zinc-300 mb-8">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Advanced AI Smart Inbox
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Unlimited AI Summaries
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Deep Analytics Dashboard
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Priority 24/7 Support
                </li>
              </ul>
            </div>

            <Link 
              href="/dashboard"
              onClick={handleGetStarted}
              className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-center font-bold text-sm transition-all duration-300 glow-purple-lg hover:scale-105 active:scale-95 block"
            >
              {connectedEmail ? "Go to Dashboard" : "Upgrade to Pro"}
            </Link>
          </div>

          {/* Enterprise Plan */}
          <div className="group relative rounded-2xl p-8 glass-dark hover:border-white/20 transition-all duration-300 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Enterprise</h3>
              <p className="text-zinc-400 text-sm mb-6">Custom solutions for large organizations.</p>
              
              <div className="flex items-baseline gap-2 mb-8">
                <span className="text-4xl font-extrabold text-white">
                  {billingCycle === "monthly" ? "$49" : "$39"}
                </span>
                <span className="text-zinc-500 text-sm">/ month</span>
              </div>

              <ul className="flex flex-col gap-4 text-sm text-zinc-300 mb-8">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Everything in Pro
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Custom Fine-Tuned AI Models
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Admin Controls & SSO Integration
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  Dedicated Account Manager
                </li>
              </ul>
            </div>

            <Link 
              href="/dashboard"
              onClick={handleGetStarted}
              className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 hover:border-white/20 text-center font-bold text-sm transition-all duration-300 mt-auto block"
            >
              {connectedEmail ? "Go to Dashboard" : "Contact Sales"}
            </Link>
          </div>
        </div>
      </section>

      {/* Elegant Footer */}
      <footer className="border-t border-white/5 py-12 px-6 bg-black/40 text-center text-sm text-zinc-500 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="font-bold text-zinc-400">MAILMIND AI</span>
          </div>
          <p>© 2026 MailMind AI. Crafted for maximum digital performance.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-zinc-300 transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-zinc-300 transition-colors">Terms</Link>
            <Link href="#" className="hover:text-zinc-300 transition-colors">Contact</Link>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md transition-opacity duration-300">
          <div className="relative w-full max-w-md p-8 rounded-2xl glass-dark border border-white/10 shadow-2xl overflow-hidden animate-fadeIn">
            {/* Glow backgrounds */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-[50px] pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-[50px] pointer-events-none" />
            
            {/* Close button */}
            <button 
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Brand Header */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-4">
                <Sparkles className="w-7 h-7 text-purple-400 text-glow-purple" />
              </div>
              <h2 className="text-2xl font-bold text-white tracking-wide">Sign in to MailMind AI</h2>
              <p className="text-sm text-zinc-400 mt-2 max-w-xs leading-relaxed">
                Connect your Gmail account with one click to get started.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 mb-5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-300 text-xs font-semibold leading-relaxed">
                {errorMsg}
              </div>
            )}

            {/* Single Google Sign-In Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isConnecting || !googleSdkReady}
              className="w-full py-4 rounded-2xl bg-white hover:bg-zinc-100 text-zinc-900 font-bold text-sm transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:opacity-60 hover:scale-[1.01] active:scale-[0.99]"
            >
              {isConnecting || !googleSdkReady ? (
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              )}
              {isConnecting ? "Redirecting to Google..." : !googleSdkReady ? "Loading Google SDK..." : "Continue with Google"}
            </button>

            <p className="text-center text-[11px] text-zinc-500 mt-4 leading-relaxed">
              By signing in, you allow MailMind AI to read your Gmail inbox to power the smart triage and AI analysis features.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
