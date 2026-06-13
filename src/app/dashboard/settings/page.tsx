"use client";

import { useState, useEffect } from "react";
import { 
  Sparkles, 
  Shield, 
  Bell, 
  Database, 
  Sliders, 
  Check, 
  RefreshCw,
  Mail,
  Lock
} from "lucide-react";

export default function SettingsPage() {
  const [email, setEmail] = useState("alex@mercer.design");
  const [name, setName] = useState("Alex Mercer");
  const [aiTriage, setAiTriage] = useState(true);
  const [autoDrafts, setAutoDrafts] = useState(true);
  const [vipFlagging, setVipFlagging] = useState(true);
  const [syncFreq, setSyncFreq] = useState("15");
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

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

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      if (typeof window !== "undefined") {
        localStorage.setItem("mailmind_user_email", email.trim());
        localStorage.setItem("mailmind_user_name", name.trim());
      }
      setIsSaving(false);
      setToastMessage("Settings updated successfully!");
      setTimeout(() => {
        setToastMessage("");
        window.location.reload();
      }, 1000);
    }, 1000);
  };

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-4xl mx-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-xl bg-zinc-900 text-white font-bold text-xs flex items-center gap-2.5 shadow-xl animate-bounce">
          <Check className="w-4 h-4 text-purple-400 text-glow-purple" />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
            Workspace Settings
          </h1>
          <p className="text-zinc-400 text-sm font-medium">
            Configure your AI pipelines, sync frequencies, and security preferences.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-6">

        {/* Connected Email Section */}
        <div className="rounded-2xl p-6 glass-dark border border-white/5 flex flex-col gap-6">
          <div className="flex items-center gap-2.5 border-b border-white/5 pb-4">
            <Mail className="w-5 h-5 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Connected Email Account</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                Connected Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 transition-all"
                placeholder="alex@mercer.design"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                Account Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 transition-all"
                placeholder="Alex Mercer"
              />
            </div>
          </div>
        </div>
        
        {/* AI & Automation Settings */}
        <div className="rounded-2xl p-6 glass-dark border border-white/5 flex flex-col gap-6">
          <div className="flex items-center gap-2.5 border-b border-white/5 pb-4">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h3 className="text-sm font-bold text-white">AI & Automation Engine</h3>
          </div>

          <div className="flex flex-col gap-5">
            {/* Toggle 1 */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <label className="text-xs font-bold text-white block mb-0.5">Enable AI Smart Triage</label>
                <span className="text-[10px] text-zinc-500 font-semibold">Automatically analyze and sort emails into category groups.</span>
              </div>
              <button
                onClick={() => setAiTriage(!aiTriage)}
                className={`w-11 h-6 rounded-full relative transition-colors duration-300 shrink-0 ${
                  aiTriage ? "bg-purple-600" : "bg-zinc-800 border border-white/10"
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform duration-300 ${
                  aiTriage ? "right-1" : "left-1"
                }`} />
              </button>
            </div>

            {/* Toggle 2 */}
            <div className="flex items-center justify-between gap-4 border-t border-white/5 pt-4">
              <div>
                <label className="text-xs font-bold text-white block mb-0.5">Autonomous Reply Drafting</label>
                <span className="text-[10px] text-zinc-500 font-semibold">Instantly prepare professional response suggestions for high-priority emails.</span>
              </div>
              <button
                onClick={() => setAutoDrafts(!autoDrafts)}
                className={`w-11 h-6 rounded-full relative transition-colors duration-300 shrink-0 ${
                  autoDrafts ? "bg-purple-600" : "bg-zinc-800 border border-white/10"
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform duration-300 ${
                  autoDrafts ? "right-1" : "left-1"
                }`} />
              </button>
            </div>

            {/* Toggle 3 */}
            <div className="flex items-center justify-between gap-4 border-t border-white/5 pt-4">
              <div>
                <label className="text-xs font-bold text-white block mb-0.5">VIP Contact High Priority Flagging</label>
                <span className="text-[10px] text-zinc-500 font-semibold">Flag communication logs with most-contacted accounts immediately.</span>
              </div>
              <button
                onClick={() => setVipFlagging(!vipFlagging)}
                className={`w-11 h-6 rounded-full relative transition-colors duration-300 shrink-0 ${
                  vipFlagging ? "bg-purple-600" : "bg-zinc-800 border border-white/10"
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform duration-300 ${
                  vipFlagging ? "right-1" : "left-1"
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* Sync Settings */}
        <div className="rounded-2xl p-6 glass-dark border border-white/5 flex flex-col gap-6">
          <div className="flex items-center gap-2.5 border-b border-white/5 pb-4">
            <RefreshCw className="w-5 h-5 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Synchronization Frequency</h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <label className="text-xs font-bold text-white block mb-0.5">Email Sync Interval</label>
              <span className="text-[10px] text-zinc-500 font-semibold">How frequently MailMind syncs context markers with Gmail.</span>
            </div>
            <select
              value={syncFreq}
              onChange={(e) => setSyncFreq(e.target.value)}
              className="bg-black/40 border border-white/10 text-xs rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 max-w-[200px]"
            >
              <option value="5">Every 5 minutes</option>
              <option value="15">Every 15 minutes</option>
              <option value="60">Every 1 hour</option>
              <option value="manual">Manual Sync Only</option>
            </select>
          </div>
        </div>

        {/* Save Settings Trigger */}
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs glow-purple-lg transition-all duration-300 hover:scale-[1.02] active:scale-98 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Workspace Settings"}
          </button>
        </div>

      </div>
    </div>
  );
}
