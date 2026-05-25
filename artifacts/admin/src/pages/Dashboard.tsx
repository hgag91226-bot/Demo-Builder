import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { authHeaders, clearToken, isLoggedIn } from "@/lib/auth";

const BASE_URL = `${import.meta.env.BASE_URL.replace(/\/$/, "")}`.replace(
  /\/admin\/?$/,
  "",
);

const STEPS = [
  { key: "APP_OPENED", label: "Opened", icon: "📱" },
  { key: "PHONE_PAGE", label: "Phone Page", icon: "📄" },
  { key: "PHONE_ENTERED", label: "Phone Entered", icon: "✏️" },
  { key: "OTP_PAGE", label: "OTP Page", icon: "🔐" },
  { key: "OTP_ENTERED", label: "OTP Entered", icon: "🔢" },
  { key: "VERIFIED", label: "Verified ✓", icon: "✅" },
];

const STEP_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  APP_OPENED:    { bg: "bg-blue-100",   text: "text-blue-700",   dot: "bg-blue-400" },
  PHONE_PAGE:    { bg: "bg-yellow-100", text: "text-yellow-700", dot: "bg-yellow-400" },
  PHONE_ENTERED: { bg: "bg-orange-100", text: "text-orange-700", dot: "bg-orange-400" },
  OTP_PAGE:      { bg: "bg-emerald-100",text: "text-emerald-700",dot: "bg-emerald-400" },
  OTP_ENTERED:   { bg: "bg-green-100",  text: "text-green-700",  dot: "bg-green-500" },
  VERIFIED:      { bg: "bg-green-200",  text: "text-green-800",  dot: "bg-green-600" },
};

type SessionEvent = { id: number; eventType: string; data: string | null; createdAt: string };
type Session = {
  sessionId: string;
  startedAt: string;
  lastSeenAt: string;
  currentStep: string;
  events: SessionEvent[];
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

function SessionCard({ session }: { session: Session }) {
  const reachedIdx = STEPS.findIndex((s) => s.key === session.currentStep);
  const colors = STEP_COLORS[session.currentStep] ?? STEP_COLORS.APP_OPENED;

  return (
    <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded">
              #{shortId(session.sessionId)}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
              {STEPS.find((s) => s.key === session.currentStep)?.icon}{" "}
              {STEPS.find((s) => s.key === session.currentStep)?.label}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Started {timeAgo(session.startedAt)} · Last seen {timeAgo(session.lastSeenAt)}
          </p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          {session.events.length} events
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-1 mt-2">
        {STEPS.map((step, idx) => {
          const done = idx <= reachedIdx;
          const active = idx === reachedIdx;
          return (
            <div key={step.key} className="flex items-center flex-1">
              <div
                className={`relative flex items-center justify-center w-6 h-6 rounded-full text-xs transition-all flex-shrink-0
                  ${done
                    ? `${STEP_COLORS[step.key]?.dot ?? "bg-gray-300"} text-white`
                    : "bg-muted text-muted-foreground"
                  }
                  ${active ? "ring-2 ring-offset-1 ring-primary" : ""}
                `}
                title={step.label}
              >
                {done ? (idx === reachedIdx ? "●" : "✓") : "○"}
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-0.5 rounded transition-all ${
                    idx < reachedIdx ? (STEP_COLORS[STEPS[idx + 1]?.key ?? ""]?.dot ?? "bg-gray-200") : "bg-muted"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-1 mt-2 flex-wrap">
        {STEPS.map((step, idx) => (
          <span
            key={step.key}
            className={`text-[10px] flex-1 text-center ${
              idx <= reachedIdx ? "text-foreground font-medium" : "text-muted-foreground"
            }`}
          >
            {step.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [liveCount, setLiveCount] = useState(0);
  const [, setLocation] = useLocation();
  const sseRef = useRef<EventSource | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/admin/sessions`, {
        headers: authHeaders(),
      });
      if (res.status === 401) {
        clearToken();
        setLocation("/");
        return;
      }
      const data = (await res.json()) as { sessions: Session[]; total: number };
      setSessions(data.sessions ?? []);
    } catch {}
    setLoading(false);
  }, [setLocation]);

  useEffect(() => {
    if (!isLoggedIn()) {
      setLocation("/");
      return;
    }
    fetchSessions();

    const token = authHeaders().Authorization ?? "";
    const url = `${BASE_URL}/api/admin/stream`;
    const evtSource = new EventSource(`${url}?token=${encodeURIComponent(token.replace("Bearer ", ""))}`);
    sseRef.current = evtSource;

    evtSource.addEventListener("connected", () => setConnected(true));
    evtSource.addEventListener("session_update", () => {
      setLiveCount((n) => n + 1);
      fetchSessions();
    });
    evtSource.addEventListener("session_event", () => {
      setLiveCount((n) => n + 1);
      fetchSessions();
    });
    evtSource.onerror = () => setConnected(false);

    return () => evtSource.close();
  }, [fetchSessions, setLocation]);

  function handleLogout() {
    sseRef.current?.close();
    clearToken();
    setLocation("/");
  }

  const verifiedCount = sessions.filter((s) => s.currentStep === "VERIFIED").length;
  const activeCount = sessions.filter((s) =>
    ["PHONE_PAGE", "PHONE_ENTERED", "OTP_PAGE", "OTP_ENTERED"].includes(s.currentStep)
  ).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
                <path d="M17.498 14.382c-.301-.15-1.767-.867-2.04-.966-.273-.101-.473-.15-.673.15-.197.295-.771.964-.944 1.162-.175.195-.349.21-.646.075-.3-.15-1.263-.465-2.403-1.485-.888-.795-1.484-1.77-1.66-2.07-.174-.3-.019-.465.13-.615.136-.135.301-.345.451-.523.146-.181.194-.301.297-.496.1-.21.049-.375-.025-.524-.075-.15-.672-1.62-.922-2.206-.24-.584-.487-.51-.672-.51-.172-.015-.371-.015-.571-.015-.2 0-.523.074-.797.359-.273.3-1.045 1.02-1.045 2.475s1.07 2.865 1.219 3.075c.149.195 2.105 3.195 5.1 4.485.714.3 1.27.48 1.704.629.714.227 1.365.195 1.88.121.574-.091 1.767-.721 2.016-1.426.255-.705.255-1.29.18-1.425-.074-.135-.27-.21-.57-.345zM20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652c1.746.943 3.71 1.444 5.71 1.447h.006c6.585 0 11.946-5.336 11.949-11.896 0-3.176-1.24-6.165-3.48-8.45zm-8.475 18.302h-.006c-1.775 0-3.513-.477-5.031-1.378l-.361-.214-3.741.975.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884z"/>
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground leading-none">Verification Monitor</h1>
              <p className="text-xs text-muted-foreground">Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 text-xs ${connected ? "text-green-600" : "text-muted-foreground"}`}>
              <div className={`w-2 h-2 rounded-full ${connected ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
              {connected ? "Live" : "Connecting…"}
              {liveCount > 0 && (
                <span className="bg-primary text-primary-foreground text-[10px] rounded-full px-1.5 py-0.5 font-bold">
                  +{liveCount}
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-muted-foreground hover:text-foreground transition px-2 py-1 rounded hover:bg-muted"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-foreground">{sessions.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total Sessions</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-green-600">{verifiedCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Verified</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-orange-500">{activeCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">In Progress</p>
          </div>
        </div>

        {/* Sessions list */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">
            User Sessions
          </h2>
          <button
            onClick={() => fetchSessions()}
            className="text-xs text-primary hover:underline"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">
            Loading sessions…
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">📱</div>
            <p className="text-muted-foreground text-sm">No sessions yet</p>
            <p className="text-muted-foreground text-xs mt-1">
              Open the mobile app to see real-time data here
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {sessions.map((session) => (
              <SessionCard key={session.sessionId} session={session} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
