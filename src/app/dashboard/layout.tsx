"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Sparkles, 
  LayoutDashboard, 
  Inbox, 
  AlertCircle, 
  BarChart3, 
  Settings, 
  LogOut,
  Menu,
  X,
  User,
  Bell
} from "lucide-react";
import { useState, useEffect } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [email, setEmail] = useState("alex@mercer.design");
  const [name, setName] = useState("Alex Mercer");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedEmail = localStorage.getItem("mailmind_user_email");
      const storedName = localStorage.getItem("mailmind_user_name");
      if (storedEmail) {
        setEmail(storedEmail);
        setName(storedName || storedEmail.split('@')[0]);
      }
    }
  }, []);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("mailmind_user_email");
      localStorage.removeItem("mailmind_user_name");
    }
  };

  const getInitials = (userName: string) => {
    const parts = userName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0] ? parts[0].substring(0, 2).toUpperCase() : "MX";
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Inbox", href: "/dashboard/inbox", icon: Inbox },
    { name: "Important", href: "/dashboard/inbox?filter=important", icon: AlertCircle },
    { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#080711] text-zinc-100 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[150px] pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 glass-dark border-r border-white/5 shrink-0 z-20">
        {/* Brand Header */}
        <div className="p-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 group-hover:border-purple-500/50 transition-all duration-300">
              <Sparkles className="w-5 h-5 text-purple-400 text-glow-purple animate-pulse" />
            </div>
            <span className="font-extrabold tracking-widest text-sm text-white">MAILMIND AI</span>
          </Link>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-purple-600/20 border border-purple-500/30 text-purple-300 text-glow-purple shadow-sm glow-purple-lg"
                    : "text-zinc-400 border border-transparent hover:text-zinc-200 hover:bg-white/5"
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${isActive ? "text-purple-400" : "text-zinc-500"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Panel (User Profile / Logout) */}
        <div className="p-4 border-t border-white/5 flex flex-col gap-2 bg-black/20">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all duration-300 cursor-pointer">
            <div className="w-9 h-9 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 font-bold text-sm">
              {getInitials(name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{name}</p>
              <p className="text-[10px] text-zinc-500 truncate">{email}</p>
            </div>
          </div>
          <Link
            href="/"
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-300"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Link>
        </div>
      </aside>

      {/* Mobile Header Menu Panel Toggle */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <header className="md:hidden flex items-center justify-between px-6 py-4 glass-dark border-b border-white/5 z-30">
          <Link href="/" className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-purple-400 text-glow-purple" />
            <span className="font-extrabold tracking-widest text-xs text-white">MAILMIND AI</span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-zinc-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-[65px] bg-[#080711]/95 backdrop-blur-lg z-50 p-6 flex flex-col gap-6">
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                      isActive
                        ? "bg-purple-600/20 border border-purple-500/30 text-purple-300"
                        : "text-zinc-400 border border-transparent hover:text-zinc-200 hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-5 h-5 text-purple-400" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-auto pt-6 border-t border-white/5 flex flex-col gap-3">
              <div className="flex items-center gap-3 py-2">
                <div className="w-9 h-9 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 font-bold text-sm">
                  {getInitials(name)}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{name}</p>
                  <p className="text-[10px] text-zinc-500">{email}</p>
                </div>
              </div>
              <Link
                href="/"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Link>
            </div>
          </div>
        )}

        {/* Desktop Header panel */}
        <header className="hidden md:flex items-center justify-between px-8 py-5 border-b border-white/5 glass-dark z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-300 font-bold uppercase tracking-wider animate-pulse">
              System Stable
            </span>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-400 hover:text-white transition-all duration-300">
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-500 shadow-md animate-pulse" />
            </button>
            
            <div className="flex items-center gap-3 pl-4 border-l border-white/5">
              <span className="text-xs font-semibold text-zinc-400">{name}</span>
              <div className="w-8 h-8 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center font-bold text-xs text-purple-200">
                {getInitials(name)}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto z-10">
          {children}
        </main>
      </div>
    </div>
  );
}
