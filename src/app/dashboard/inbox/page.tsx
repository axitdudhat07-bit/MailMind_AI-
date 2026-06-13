"use client";

import { useState, useEffect } from "react";
import { 
  Sparkles, 
  Search, 
  Send,
  Check,
  Star,
  CornerUpLeft,
  Trash2,
  Tag,
  Clock,
  ExternalLink,
  ChevronRight,
  Filter
} from "lucide-react";

const decodeBase64 = (str: string) => {
  try {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    return decodeURIComponent(escape(atob(base64)));
  } catch (e) {
    return str;
  }
};

const getBodyFromPayload = (payload: any): string => {
  if (payload.body && payload.body.data) {
    return decodeBase64(payload.body.data);
  }
  if (payload.parts) {
    for (let part of payload.parts) {
      if (part.mimeType === "text/plain" && part.body && part.body.data) {
        return decodeBase64(part.body.data);
      }
    }
    for (let part of payload.parts) {
      if (part.mimeType === "text/html" && part.body && part.body.data) {
        const html = decodeBase64(part.body.data);
        return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      }
    }
  }
  return payload.snippet || "";
};

const getHeaderVal = (headers: any[], name: string): string => {
  const header = headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase());
  return header ? header.value : "";
};

export default function SmartInbox() {
  const [email, setEmail] = useState("alex@mercer.design");
  const [name, setName] = useState("Alex Mercer");
  const [activeTab, setActiveTab] = useState<"IMPORTANT" | "WORK" | "COLLEAGUES" | "PROMOTIONS" | "SOCIAL">("IMPORTANT");
  const [selectedEmailId, setSelectedEmailId] = useState<string>("1");
  const [searchQuery, setSearchQuery] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [draftResponse, setDraftResponse] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [notification, setNotification] = useState("");

  // Live Gmail States
  const [isLoadingMails, setIsLoadingMails] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [isRealGmail, setIsRealGmail] = useState(false);
  const [isRequestingGmail, setIsRequestingGmail] = useState(false);
  const [gmailConnected, setGmailConnected] = useState(false);
  const [googleSdkReady, setGoogleSdkReady] = useState(false);

  const emailTabs = ["IMPORTANT", "WORK", "COLLEAGUES", "PROMOTIONS", "SOCIAL"] as const;

  // Mock emails
  const [emails, setEmails] = useState([
    {
      id: "1",
      sender: "Sarah Jenkins (Co-Founder)",
      emailAddress: "sarah@mailmind.ai",
      subject: "Final Review: Q3 Product Roadmap Vision",
      body: "Hi team, I've put together the final slides for the Q3 product roadmap. I would love for everyone to review slide 12 particularly, as it outlines our new AI integration strategy. Need comments by tomorrow morning.",
      time: "10:24 AM",
      tag: "PRIORITY",
      tagColor: "bg-rose-500 text-white shadow-sm shadow-rose-500/25",
      isRead: false,
      tab: "IMPORTANT",
      aiSummary: "Sarah wants a final review of the Q3 Product Roadmap slides, specifically targeting slide 12 (AI integration strategy) by tomorrow morning."
    },
    {
      id: "2",
      sender: "Tech Recruiters",
      emailAddress: "hiring@techcorp.io",
      subject: "Follow-up: Senior Engineer Interview",
      body: "Hi, thanks for taking the time to speak with our technology leadership team last Thursday. We were very impressed with your background in AI and real-time canvas architectures. We would love to move you to the next stage.",
      time: "9:15 AM",
      tag: "WORK",
      tagColor: "bg-blue-500 text-white shadow-sm shadow-blue-500/25",
      isRead: false,
      tab: "IMPORTANT",
      aiSummary: "Follow-up from your recent technology team interview. They want to advance you to the next round of discussions."
    },
    {
      id: "3",
      sender: "Buddy Cloud Service",
      emailAddress: "billing@buddycloud.com",
      subject: "Action Required: Payment Failed",
      body: "We were unable to process the monthly billing amount of $29.99 for your cloud storage server account. Please update your payment credentials immediately to prevent server suspension.",
      time: "8:05 AM",
      tag: "ALERT",
      tagColor: "bg-amber-500 text-white shadow-sm shadow-amber-500/25",
      isRead: false,
      tab: "IMPORTANT",
      aiSummary: "Critical billing issue: payment of $29.99 failed for Buddy Cloud. Action required immediately to avoid cloud services interruption."
    },
    {
      id: "4",
      sender: "Product Hunt",
      emailAddress: "hello@producthunt.com",
      subject: "Top Products of the Week: AI-powered terminals & calendars",
      body: "Check out the top-voted developer tools launched this week on Product Hunt, featuring some spectacular dark-theme shell integrations.",
      time: "Yesterday",
      tag: "NEWS",
      tagColor: "bg-zinc-500 text-white",
      isRead: true,
      tab: "PROMOTIONS",
      aiSummary: "Weekly summary of highly voted developers and designer items on Product Hunt."
    },
    {
      id: "5",
      sender: "David Vance",
      emailAddress: "david.v@gmail.com",
      subject: "Weekend plans / Coffee sync",
      body: "Hey Alex, are you free for a coffee sync this Saturday morning? Would love to catch up and talk about that new AI layout generator you're building.",
      time: "2 days ago",
      tag: "PERSONAL",
      tagColor: "bg-purple-500 text-white",
      isRead: true,
      tab: "COLLEAGUES",
      aiSummary: "David wants to sync over coffee this Saturday to discuss your recent design work."
    }
  ]);

  const fetchRealGmailEmails = async (token: string) => {
    setIsLoadingMails(true);
    setFetchError("");
    try {
      const listRes = await fetch("https://gmail.googleapis.com/v1/users/me/messages?maxResults=10", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!listRes.ok) {
        if (listRes.status === 401) {
          throw new Error("UNAUTHORIZED");
        }
        throw new Error("Failed to fetch message list.");
      }

      const listData = await listRes.json();
      if (!listData.messages || listData.messages.length === 0) {
        setIsLoadingMails(false);
        return;
      }

      const mailDetails = await Promise.all(
        listData.messages.map(async (msg: any) => {
          const detailRes = await fetch(`https://gmail.googleapis.com/v1/users/me/messages/${msg.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (!detailRes.ok) return null;
          return detailRes.json();
        })
      );

      const parsedEmails = mailDetails
        .filter((d: any) => d !== null)
        .map((msg: any) => {
          const headers = msg.payload.headers;
          const fromVal = getHeaderVal(headers, "From") || "Unknown Sender";
          const subjectVal = getHeaderVal(headers, "Subject") || "(No Subject)";
          const dateVal = getHeaderVal(headers, "Date");
          const bodyVal = getBodyFromPayload(msg.payload) || msg.snippet || "";
          
          let senderName = fromVal;
          let senderEmail = fromVal;
          const match = fromVal.match(/(.*)<(.*)>/);
          if (match) {
            senderName = match[1].trim().replace(/['"]/g, "");
            senderEmail = match[2].trim();
          }

          const content = (subjectVal + " " + bodyVal).toLowerCase();
          let tag: "PRIORITY" | "WORK" | "ALERT" | "NEWS" | "PERSONAL" = "PERSONAL";
          let tagColor = "bg-purple-500 text-white";
          let tab: "IMPORTANT" | "WORK" | "COLLEAGUES" | "PROMOTIONS" | "SOCIAL" = "SOCIAL";

          if (content.includes("bill") || content.includes("invoice") || content.includes("payment") || content.includes("failed") || content.includes("due")) {
            tag = "ALERT";
            tagColor = "bg-amber-500 text-white shadow-sm shadow-amber-500/25";
            tab = "IMPORTANT";
          } else if (content.includes("interview") || content.includes("meeting") || content.includes("schedule") || content.includes("zoom") || content.includes("coffee") || content.includes("priority")) {
            tag = "PRIORITY";
            tagColor = "bg-rose-500 text-white shadow-sm shadow-rose-500/25";
            tab = "IMPORTANT";
          } else if (content.includes("github") || content.includes("jira") || content.includes("project") || content.includes("developer") || content.includes("code")) {
            tag = "WORK";
            tagColor = "bg-blue-500 text-white shadow-sm shadow-blue-500/25";
            tab = "WORK";
          } else if (content.includes("newsletter") || content.includes("digest") || content.includes("promo") || content.includes("subscribe")) {
            tag = "NEWS";
            tagColor = "bg-zinc-500 text-white";
            tab = "PROMOTIONS";
          }

          const cleanSnippet = msg.snippet || bodyVal.substring(0, 100);
          const aiSummary = `This email from ${senderName} is regarding "${subjectVal}". Summary: ${cleanSnippet}`;

          let timeFormatted = dateVal;
          try {
            const parsedDate = new Date(dateVal);
            if (!isNaN(parsedDate.getTime())) {
              timeFormatted = parsedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }
          } catch (e) {}

          return {
            id: msg.id,
            sender: senderName,
            emailAddress: senderEmail,
            subject: subjectVal,
            body: bodyVal,
            time: timeFormatted,
            tag,
            tagColor,
            isRead: !msg.labelIds.includes("UNREAD"),
            tab,
            aiSummary
          };
        });

      if (parsedEmails.length > 0) {
        setEmails(parsedEmails);
        setSelectedEmailId(parsedEmails[0].id);
        setIsRealGmail(true);
      }
    } catch (err: any) {
      if (err.message === "UNAUTHORIZED") {
        setFetchError("Google session expired. Please reconnect your account.");
        localStorage.removeItem("gmail_access_token");
        setIsRealGmail(false);
      } else {
        setFetchError("Error loading Gmail messages: " + err.message);
      }
    } finally {
      setIsLoadingMails(false);
    }
  };


  // Incremental Gmail authorization — called AFTER login, only when user wants
  // to sync real emails. Requests gmail.readonly scope separately so login
  // never gets blocked by Error 403 (sensitive scope restriction).
  const requestGmailAccess = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setFetchError("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set in .env.local");
      return;
    }
    try {
      // @ts-ignore
      if (!googleSdkReady || typeof google === "undefined" || !google?.accounts?.oauth2) {
        setFetchError("Google SDK not loaded. Please refresh the page and wait a few seconds.");
        return;
      }
      setIsRequestingGmail(true);
      // @ts-ignore
      const gmailClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "https://www.googleapis.com/auth/gmail.readonly",
        callback: async (tokenResponse: any) => {
          if (tokenResponse?.access_token) {
            localStorage.setItem("gmail_access_token", tokenResponse.access_token);
            localStorage.setItem("gmail_scope_granted", "true");
            setGmailConnected(true);
            setFetchError("");
            await fetchRealGmailEmails(tokenResponse.access_token);
          } else {
            setFetchError("Gmail access was not granted. Please try again.");
          }
          setIsRequestingGmail(false);
        },
        error_callback: (err: any) => {
          if (err?.type !== "popup_closed") {
            setFetchError("Gmail authorization failed: " + (err?.message || err?.type));
          }
          setIsRequestingGmail(false);
        },
      });
      // Use consent prompt so the gmail scope screen is shown
      gmailClient.requestAccessToken({ prompt: "consent" });
    } catch (err: any) {
      setFetchError("Could not launch Gmail authorization: " + err.message);
      setIsRequestingGmail(false);
    }
  };

  useEffect(() => {
    // Poll until Google Identity Services SDK is ready
    let attempts = 0;
    const maxAttempts = 50; // 10 seconds
    const sdkInterval = setInterval(() => {
      attempts++;
      // @ts-ignore
      if (typeof google !== "undefined" && google?.accounts?.oauth2) {
        setGoogleSdkReady(true);
        clearInterval(sdkInterval);
      } else if (attempts >= maxAttempts) {
        clearInterval(sdkInterval);
      }
    }, 200);

    if (typeof window !== "undefined") {
      const storedEmail = localStorage.getItem("mailmind_user_email");
      const storedName = localStorage.getItem("mailmind_user_name");
      const token = localStorage.getItem("gmail_access_token");

      if (storedEmail) {
        setEmail(storedEmail);
        const newName = storedName || storedEmail.split('@')[0];
        setName(newName);
        
        // Check if gmail scope was previously granted
        const gmailScopeGranted = localStorage.getItem("gmail_scope_granted") === "true";
        if (gmailScopeGranted) {
          setGmailConnected(true);
        }

        if (token && gmailScopeGranted) {
          fetchRealGmailEmails(token);
        } else {
          // Dynamic customized retrieval of emails for connected account!
          const fName = newName.split(" ")[0];
          const prefix = storedEmail.split('@')[0];
          const dispName = fName.charAt(0).toUpperCase() + fName.slice(1);

          if (storedEmail !== "alex@mercer.design") {
            setEmails([
              {
                id: "1",
                sender: "OpenAI Recruiting",
                emailAddress: "recruiting@openai.com",
                subject: `OpenAI Interview Invitation - ${dispName}`,
                body: `Hi ${dispName}, thank you for your interest in the AI Engineer role. We were impressed by your background. We would love to schedule a 45-minute technical chat next week. Please share your availability.`,
                time: "10:24 AM",
                tag: "PRIORITY",
                tagColor: "bg-rose-500 text-white shadow-sm shadow-rose-500/25",
                isRead: false,
                tab: "IMPORTANT",
                aiSummary: `OpenAI wants to schedule a 45-minute technical interview with ${dispName} for the AI Engineer role.`
              },
              {
                id: "2",
                sender: "GitHub Security",
                emailAddress: "noreply@github.com",
                subject: `[GitHub] Alert: Vulnerability found in ${prefix}/mailmind-ai`,
                body: `Dear ${prefix}, we found a high severity dependency vulnerability in your repository. Please run 'npm audit fix' and push a security update to verify.`,
                time: "9:15 AM",
                tag: "WORK",
                tagColor: "bg-blue-500 text-white shadow-sm shadow-blue-500/25",
                isRead: false,
                tab: "IMPORTANT",
                aiSummary: `GitHub detected a high-severity security dependency vulnerability in the ${prefix}/mailmind-ai repository.`
              },
              {
                id: "3",
                sender: "Google Workspace support",
                emailAddress: "support@google.com",
                subject: `MailMind Connection Active: ${storedEmail}`,
                body: `Hi ${dispName}, your connection for ${storedEmail} is fully established. All mail sync, AI summary triage, and settings panels are connected and active.`,
                time: "8:05 AM",
                tag: "ALERT",
                tagColor: "bg-amber-500 text-white shadow-sm shadow-amber-500/25",
                isRead: false,
                tab: "IMPORTANT",
                aiSummary: `Google support confirming active connection and security handshake for ${storedEmail}.`
              },
              {
                id: "4",
                sender: "Product Hunt Daily",
                emailAddress: "hello@producthunt.com",
                subject: "Today's Top launches: New AI Code Editor & Database widgets",
                body: "Check out the top-voted developer tools launched today on Product Hunt, featuring some outstanding glassmorphic themes.",
                time: "Yesterday",
                tag: "NEWS",
                tagColor: "bg-zinc-500 text-white",
                isRead: true,
                tab: "PROMOTIONS",
                aiSummary: "Product Hunt newsletter highlighting today's top developer tools."
              },
              {
                id: "5",
                sender: "Priya Patel (Colleague)",
                emailAddress: "priya.p@gmail.com",
                subject: "Weekend coffee / project sync",
                body: `Hey ${dispName}, let's grab a coffee this Saturday to sync up on our new AI integrations. Let me know if you are free.`,
                time: "2 days ago",
                tag: "PERSONAL",
                tagColor: "bg-purple-500 text-white",
                isRead: true,
                tab: "COLLEAGUES",
                aiSummary: `Priya wants to sync over coffee this Saturday to catch up on AI integration projects with ${dispName}.`
              }
            ]);
          } else {
            // Standard Alex Mercer emails
            setEmails(prev => prev.map(e => {
              if (e.id === "5") {
                return {
                  ...e,
                  body: `Hey ${fName}, are you free for a coffee sync this Saturday morning? Would love to catch up and talk about that new AI layout generator you're building.`
                };
              }
              return e;
            }));
          }
        }
      }
    }

    return () => clearInterval(sdkInterval);
  }, []);

  const firstName = name.split(" ")[0];

  const activeEmail = emails.find(e => e.id === selectedEmailId) || emails[0] || {
    id: "empty",
    sender: "No active email",
    emailAddress: "none@mailmind.ai",
    subject: "No active email thread",
    body: "Select an email from the inbox list to read the content and generate replies.",
    time: "00:00",
    tag: "NONE",
    tagColor: "bg-zinc-300 text-zinc-600",
    aiSummary: "Select an email from the inbox list to view the AI summary triage details."
  };

  const handleEmailSelect = (id: string) => {
    setSelectedEmailId(id);
    setEmails(prev => prev.map(e => e.id === id ? { ...e, isRead: true } : e));
    setDraftResponse("");
  };

  const handleGenerateReply = () => {
    const dispName = firstName.charAt(0).toUpperCase() + firstName.slice(1);
    if (activeEmail.sender.includes("OpenAI")) {
      setDraftResponse(`Hi OpenAI Recruiting Team,\n\nThank you for the invitation! I would be delighted to schedule a technical round. I'm available next Tuesday and Wednesday from 2:00 PM to 5:00 PM EST.\n\nBest,\n${dispName}`);
    } else if (activeEmail.sender.includes("GitHub")) {
      setDraftResponse(`Hi GitHub Support,\n\nI have run 'npm audit fix' and resolved the security warning in my repository dependency chain. Please verify the alert status.\n\nBest,\n${dispName}`);
    } else if (activeEmail.sender.includes("Google")) {
      setDraftResponse(`Hi Google Workspace Support,\n\nThank you for the connection confirmation! Everything is working perfectly on our side.\n\nBest,\n${dispName}`);
    } else if (activeEmail.id === "1" || activeEmail.sender.includes("Sarah")) {
      setDraftResponse(`Hi Sarah,\n\nThanks for sending over the roadmap! I've scheduled time to review the slides, specifically focusing on slide 12. I'll get back to you with my thoughts by tomorrow morning.\n\nBest,\n${dispName}`);
    } else if (activeEmail.id === "2" || activeEmail.sender.includes("Tech")) {
      setDraftResponse(`Hi Recruiting Team,\n\nThank you for the update! I really enjoyed our conversation and would be delighted to move forward. Please let me know what times you have available next week.\n\nBest,\n${dispName}`);
    } else {
      setDraftResponse(`Hi ${activeEmail.sender},\n\nThanks for reaching out! I've received your message and will review it shortly.\n\nBest,\n${dispName}`);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftResponse.trim()) return;

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setNotification(`Reply successfully sent to ${activeEmail.sender}!`);
      setDraftResponse("");
      setTimeout(() => setNotification(""), 3000);
    }, 1200);
  };

  const filteredEmails = emails.filter(e => {
    const matchesSearch = e.sender.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          e.body.toLowerCase().includes(searchQuery.toLowerCase());
    
    // The tab filters emails
    if (activeTab === "IMPORTANT") {
      return matchesSearch && e.tab === "IMPORTANT";
    } else {
      return matchesSearch && e.tab === activeTab;
    }
  });

  return (
    <div className="min-h-full bg-[#f4f5f8] text-zinc-800 p-6 md:p-8 flex flex-col gap-6 relative select-none">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-xl bg-zinc-900 text-white font-bold text-xs flex items-center gap-2.5 shadow-xl animate-bounce">
          <Check className="w-4 h-4 text-emerald-400" />
          {notification}
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Smart Inbox</h1>
            {isRealGmail && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Gmail Sync
              </span>
            )}
          </div>
          <p className="text-zinc-500 text-sm font-medium">Clean, prioritized view backed by semantic filters.</p>
        </div>
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search email thread..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm placeholder-zinc-400 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-all text-zinc-800 shadow-sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-zinc-200/60">
        {emailTabs.map((tab) => {
          const isActive = activeTab === tab;
          const count = emails.filter(e => e.tab === tab && !e.isRead).length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-2 shrink-0 ${
                isActive
                  ? "bg-purple-600 text-white shadow-md shadow-purple-500/20"
                  : "bg-white text-zinc-500 border border-zinc-200/70 hover:bg-zinc-50"
              }`}
            >
              {tab}
              {count > 0 && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  isActive ? "bg-white text-purple-600" : "bg-rose-500 text-white"
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Dual Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 items-stretch">
        
        {/* Emails List Panel (Left 2 Columns) */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          {fetchError && (
            <div className="p-4 mb-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold flex items-center justify-between gap-3 leading-relaxed">
              <span>{fetchError}</span>
              <button
                onClick={() => {
                  localStorage.removeItem("gmail_access_token");
                  localStorage.removeItem("gmail_scope_granted");
                  window.location.href = "/";
                }}
                className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold transition-all text-[10.5px] uppercase tracking-wide shrink-0 shadow-sm"
              >
                Reconnect
              </button>
            </div>
          )}

          {/* Connect Gmail Banner — shown when logged in but Gmail not yet authorized */}
          {!gmailConnected && !isLoadingMails && !fetchError && (
            <div className="p-5 mb-1 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-bold text-purple-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  Connect your Gmail for live email sync
                </p>
                <p className="text-xs text-purple-700 leading-relaxed">
                  You're signed in as <span className="font-bold">{email}</span>. Click to grant read-only access to your real Gmail inbox.
                </p>
              </div>
              <button
                onClick={requestGmailAccess}
                disabled={isRequestingGmail || !googleSdkReady}
                className="shrink-0 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all flex items-center gap-2 disabled:opacity-60 shadow-md shadow-purple-500/20"
              >
                {isRequestingGmail ? (
                  <>
                    <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Connecting...
                  </>
                ) : !googleSdkReady ? (
                  <>
                    <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    SDK Loading...
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    Sync Gmail Inbox
                  </>
                )}
              </button>
            </div>
          )}

          {isLoadingMails ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 rounded-xl border border-zinc-200 bg-white animate-pulse flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-zinc-200" />
                    <div className="h-3.5 bg-zinc-200 rounded w-1/4" />
                    <div className="h-2 bg-zinc-200 rounded w-12 ml-auto" />
                  </div>
                  <div className="h-4 bg-zinc-200 rounded w-2/3 mt-1" />
                  <div className="h-3 bg-zinc-200 rounded w-full mt-1" />
                </div>
              ))}
            </div>
          ) : filteredEmails.length === 0 ? (
            <div className="glass-light p-12 text-center rounded-2xl border border-zinc-200 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400">
                <Filter className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-zinc-700">No conversations in {activeTab}</h3>
              <p className="text-zinc-500 text-xs max-w-xs">All caught up! Messages matching this category will appear here.</p>
            </div>
          ) : (
            filteredEmails.map((email) => {
              const isSelected = email.id === selectedEmailId;
              return (
                <div
                  key={email.id}
                  onClick={() => handleEmailSelect(email.id)}
                  className={`group p-4 rounded-xl border transition-all duration-300 cursor-pointer flex justify-between gap-4 ${
                    isSelected
                      ? "bg-white border-purple-500/50 shadow-md ring-2 ring-purple-500/5"
                      : "bg-white/80 hover:bg-white border-zinc-200 shadow-sm"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${email.isRead ? "bg-transparent" : "bg-purple-600 animate-pulse"}`} />
                      <span className="text-xs font-black text-zinc-900 group-hover:text-purple-600 transition-colors truncate">
                        {email.sender}
                      </span>
                      <span className="text-[10px] text-zinc-400 ml-auto shrink-0 font-semibold">{email.time}</span>
                    </div>
                    <h3 className="text-sm font-bold text-zinc-800 truncate mb-1">
                      {email.subject}
                    </h3>
                    <p className="text-xs text-zinc-500 line-clamp-1 leading-relaxed">
                      {email.body}
                    </p>
                  </div>

                  <div className="flex flex-col items-end justify-between shrink-0">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md ${email.tagColor}`}>
                      {email.tag}
                    </span>
                    <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* AI Assistant panel & Summary details (Right Column) */}
        <div className="flex flex-col gap-6">
          {/* Smart Details Card */}
          <div className="glass-light p-6 rounded-2xl border border-zinc-200 flex flex-col justify-between flex-1 gap-6">
            <div className="flex flex-col gap-4">
              
              {/* Card Title */}
              <div className="flex items-center gap-2 pb-4 border-b border-zinc-200">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 border border-purple-500/20 shrink-0">
                  <Sparkles className="w-5 h-5 text-glow-purple" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-zinc-900">AI Assistant Summary</h3>
                  <p className="text-[10px] text-zinc-400 font-semibold">Real-time semantic triage</p>
                </div>
              </div>

              {/* Active Email Details Block */}
              <div className="p-4 rounded-xl bg-white border border-zinc-200/80 shadow-sm flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs pb-1.5 border-b border-zinc-100">
                  <span className="font-bold text-zinc-800 truncate max-w-[180px]" title={activeEmail.subject}>
                    {activeEmail.subject}
                  </span>
                  <span className="text-[9px] text-zinc-400 font-bold bg-zinc-100 px-1.5 py-0.5 rounded">
                    {activeEmail.time}
                  </span>
                </div>
                <div className="text-[10px] leading-relaxed text-zinc-600 flex flex-col gap-1">
                  <div>
                    <span className="font-bold text-zinc-700">From:</span> {activeEmail.sender} &lt;{activeEmail.emailAddress}&gt;
                  </div>
                  <div>
                    <span className="font-bold text-zinc-700">To:</span> {name} &lt;{email}&gt;
                  </div>
                  <p className="text-zinc-500 font-medium italic border-l-2 border-purple-400 pl-2 py-1 mt-1 bg-zinc-50/50 rounded-r text-[10.5px]">
                    &quot;{activeEmail.body}&quot;
                  </p>
                </div>
              </div>

              {/* Dynamic Summary Block */}
              <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/10">
                <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest block mb-2">AI Summary</span>
                <p className="text-xs text-zinc-700 leading-relaxed font-medium">
                  {activeEmail.aiSummary}
                </p>
              </div>

              {/* Action Box */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Recommended Response</span>
                
                {draftResponse ? (
                  <form onSubmit={handleSendReply} className="flex flex-col gap-2 animate-fadeIn">
                    <textarea
                      value={draftResponse}
                      onChange={(e) => setDraftResponse(e.target.value)}
                      rows={5}
                      className="w-full p-3 bg-white border border-zinc-300 rounded-xl text-xs text-zinc-800 leading-relaxed focus:outline-none focus:border-purple-500 shadow-inner font-mono"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isSending}
                        className="flex-1 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 glow-purple-lg transition-all duration-300 disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {isSending ? "Sending..." : "Send Draft"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraftResponse("")}
                        className="px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-bold text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={handleGenerateReply}
                    className="w-full py-3 rounded-xl border border-dashed border-purple-500/40 hover:border-purple-500/60 bg-purple-500/5 hover:bg-purple-500/10 text-purple-600 font-bold text-xs flex items-center justify-center gap-2.5 transition-all duration-300 hover:scale-[1.01]"
                  >
                    <CornerUpLeft className="w-4 h-4 text-purple-500" />
                    Draft professional reply
                  </button>
                )}
              </div>

            </div>

            {/* Simulated Prompt Box */}
            <div className="border-t border-zinc-200 pt-4 mt-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ask AI to draft, edit, or categorize..."
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-white border border-zinc-200 rounded-xl text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-purple-500/40 transition-all shadow-sm"
                />
                <button 
                  onClick={() => {
                    if (aiQuestion.trim()) {
                      const q = aiQuestion.toLowerCase();
                      let reply = "";
                      if (q.includes("accept") || q.includes("yes") || q.includes("confirm") || q.includes("agree")) {
                        if (activeEmail.sender.includes("OpenAI")) {
                          reply = `Hi OpenAI Recruiting Team,\n\nI would be happy to accept the invitation and confirm the interview slot for next Tuesday. Please let me know what times work best.\n\nBest,\n${firstName}`;
                        } else if (activeEmail.sender.includes("Sarah")) {
                          reply = `Hi Sarah,\n\nI've reviewed the slides and everything looks good to go. Let's proceed with the presentation.\n\nBest,\n${firstName}`;
                        } else {
                          reply = `Hi ${activeEmail.sender},\n\nI confirm and accept. Thank you!\n\nBest,\n${firstName}`;
                        }
                      } else if (q.includes("decline") || q.includes("reject") || q.includes("no") || q.includes("cancel")) {
                        reply = `Hi ${activeEmail.sender},\n\nThank you for reaching out, but I must respectfully decline at this time due to other priorities.\n\nBest,\n${firstName}`;
                      } else {
                        reply = `Hi ${activeEmail.sender},\n\nRegarding: ${activeEmail.subject}.\n\nIn response to your query "${aiQuestion}": I have processed the request and will follow up with details shortly.\n\nBest,\n${firstName}`;
                      }
                      setDraftResponse(reply);
                      setAiQuestion("");
                    }
                  }}
                  className="absolute right-2 top-2 p-1.5 rounded-lg bg-zinc-900 text-white transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
