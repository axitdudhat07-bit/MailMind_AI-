"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, CheckCircle, AlertCircle, Loader } from "lucide-react";

export default function OAuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your Google account...");

  useEffect(() => {
    const handleCallback = async () => {
      // Google implicit flow returns token in the URL hash fragment
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const accessToken = params.get("access_token");
      const error = params.get("error");

      if (error) {
        setStatus("error");
        setMessage(error === "access_denied" ? "You cancelled the sign-in." : `Google error: ${error}`);
        setTimeout(() => router.push("/"), 3000);
        return;
      }

      if (!accessToken) {
        setStatus("error");
        setMessage("No access token received. Please try again.");
        setTimeout(() => router.push("/"), 3000);
        return;
      }

      try {
        setMessage("Fetching your profile...");

        const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!res.ok) throw new Error("Failed to fetch profile from Google.");

        const profile = await res.json();

        // Persist to localStorage — same keys used everywhere in the app
        localStorage.setItem("gmail_access_token", accessToken);
        localStorage.setItem("mailmind_user_email", profile.email);
        localStorage.setItem("mailmind_user_name", profile.name || profile.email.split("@")[0]);
        localStorage.setItem("mailmind_user_picture", profile.picture || "");

        setStatus("success");
        setMessage(`Welcome, ${profile.given_name || profile.name}! Redirecting...`);

        setTimeout(() => router.push("/dashboard"), 1200);
      } catch (err: any) {
        setStatus("error");
        setMessage(err.message || "Authentication failed. Please try again.");
        setTimeout(() => router.push("/"), 3000);
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#080711] flex items-center justify-center p-6">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center gap-8 text-center max-w-sm w-full">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <Sparkles className="w-6 h-6 text-purple-400" />
          </div>
          <span className="text-xl font-bold tracking-wider bg-gradient-to-r from-white via-zinc-200 to-purple-400 bg-clip-text text-transparent">
            MAILMIND AI
          </span>
        </div>

        {/* Status card */}
        <div className="w-full p-8 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm flex flex-col items-center gap-5">
          {status === "loading" && (
            <>
              <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
                <div className="absolute inset-0 rounded-full border-2 border-t-purple-500 animate-spin" />
                <div className="absolute inset-2 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <Loader className="w-5 h-5 text-purple-400 animate-pulse" />
                </div>
              </div>
              <p className="text-sm text-zinc-300 font-medium">{message}</p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-emerald-400" />
              </div>
              <p className="text-sm text-emerald-300 font-semibold">{message}</p>
            </>
          )}

          {status === "error" && (
            <>
              <div className="w-14 h-14 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                <AlertCircle className="w-7 h-7 text-rose-400" />
              </div>
              <p className="text-sm text-rose-300 font-semibold">{message}</p>
              <p className="text-xs text-zinc-500">Redirecting you back...</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
