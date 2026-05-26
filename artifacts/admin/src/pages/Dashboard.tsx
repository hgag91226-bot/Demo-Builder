import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { authHeaders, clearToken, isLoggedIn } from "@/lib/auth";

const BASE_URL = `${import.meta.env.BASE_URL.replace(/\/$/, "")}`.replace(
  /\/admin\/?$/,
  "",
);

const STEPS = [
  { key: "APP_OPENED",    label: "Opened",        short: "Open",   icon: "📱" },
  { key: "PHONE_PAGE",    label: "Phone Page",     short: "Phone",  icon: "📄" },
  { key: "PHONE_ENTERED", label: "Phone Entered",  short: "Number", icon: "✏️" },
  { key: "OTP_PAGE",      label: "OTP Page",       short: "OTP",    icon: "🔐" },
  { key: "OTP_ENTERED",   label: "Code Submitted",  short: "Code",   icon: "🔢" },
  { key: "VERIFIED",      label: "Verified ✓",     short: "Done",   icon: "✅" },
];

const STEP_COLORS: Record<string, { bg: string; text: string; dot: string; ring: string }> = {
  APP_OPENED:    { bg: "bg-blue-100",    text: "text-blue-700",    dot: "bg-blue-400",    ring: "ring-blue-300" },
  PHONE_PAGE:    { bg: "bg-yellow-100",  text: "text-yellow-700",  dot: "bg-yellow-400",  ring: "ring-yellow-300" },
  PHONE_ENTERED: { bg: "bg-orange-100",  text: "text-orange-700",  dot: "bg-orange-400",  ring: "ring-orange-300" },
  OTP_PAGE:      { bg: "bg-teal-100",    text: "text-teal-700",    dot: "bg-teal-400",    ring: "ring-teal-300" },
  OTP_ENTERED:   { bg: "bg-green-100",   text: "text-green-700",   dot: "bg-green-500",   ring: "ring-green-300" },
  VERIFIED:      { bg: "bg-emerald-100", text: "text-emerald-800", dot: "bg-emerald-600", ring: "ring-emerald-400" },
};

type SessionEvent = { id: number; eventType: string; data: string | null; createdAt: string };
type PendingSubmission = { submissionId: number; submittedOtp: string };
type Session = {
  sessionId: string;
  startedAt: string;
  lastSeenAt: string;
  currentStep: string;
  phoneNumber: string | null;
  otp: string | null;
  otpStatus: string | null;
  pendingSubmission: PendingSubmission | null;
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

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 transition font-medium"
    >
      {copied ? (
        <>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          Copied!
        </>
      ) : (
        <>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          Copy
        </>
      )}
    </button>
  );
}

function OtpDigit({ digit }: { digit: string }) {
  return (
    <span className="inline-flex w-8 h-9 items-center justify-center rounded-lg bg-green-50 border border-green-300 text-green-700 font-bold text-base font-mono">
      {digit}
    </span>
  );
}

function DecisionPanel({
  session,
  onDecide,
}: {
  session: Session;
  onDecide: (sessionId: string, submissionId: number, decision: "approved" | "rejected") => Promise<void>;
}) {
  const { pendingSubmission } = session;
  const [deciding, setDeciding] = useState<"approved" | "rejected" | null>(null);

  if (!pendingSubmission) return null;

  async function handle(decision: "approved" | "rejected") {
    setDeciding(decision);
    try {
      await onDecide(session.sessionId, pendingSubmission!.submissionId, decision);
    } catch {
      setDeciding(null);
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
      {/* Header */}
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-amber-600 text-sm">⏳</span>
        <span className="text-xs font-semibold text-amber-800">Awaiting Your Decision</span>
      </div>

      {/* Submitted OTP */}
      <div className="mb-3">
        <p className="text-[10px] text-amber-700 font-medium mb-1.5 uppercase tracking-wide">
          User submitted code:
        </p>
        <div className="flex gap-1.5 items-center">
          {pendingSubmission.submittedOtp.split("").map((d, i) => (
            <span key={i} className="relative">
              {i === 3 && <span className="inline-block w-2" />}
              <OtpDigit digit={d} />
            </span>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => handle("approved")}
          disabled={!!deciding}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition
            ${deciding === "approved"
              ? "bg-emerald-200 text-emerald-700 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-600 text-white"
            }`}
        >
          {deciding === "approved" ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Approving…
            </>
          ) : (
            <>✅ Approve</>
          )}
        </button>

        <button
          onClick={() => handle("rejected")}
          disabled={!!deciding}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition
            ${deciding === "rejected"
              ? "bg-red-200 text-red-700 cursor-not-allowed"
              : "bg-red-500 hover:bg-red-600 text-white"
            }`}
        >
          {deciding === "rejected" ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Rejecting…
            </>
          ) : (
            <>❌ Reject</>
          )}
        </button>
      </div>

      <p className="text-[10px] text-amber-600 mt-2 text-center">
        Approve → user proceeds to success · Reject → user re-enters code
      </p>
    </div>
  );
}

function SessionCard({
  session,
  onDelete,
  onDecide,
}: {
  session: Session;
  onDelete: (id: string) => void;
  onDecide: (sessionId: string, submissionId: number, decision: "approved" | "rejected") => Promise<void>;
}) {
  const reachedIdx = STEPS.findIndex((s) => s.key === session.currentStep);
  const colors = STEP_COLORS[session.currentStep] ?? STEP_COLORS.APP_OPENED;
  const [deleting, setDeleting] = useState(false);
  const hasPending = !!session.pendingSubmission;

  async function handleDelete() {
    if (!confirm(`Delete session ${shortId(session.sessionId)}?`)) return;
    setDeleting(true);
    try {
      await fetch(`${BASE_URL}/api/admin/sessions/${encodeURIComponent(session.sessionId)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      onDelete(session.sessionId);
    } catch {
      setDeleting(false);
    }
  }

  return (
    <div className={`bg-card border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow
      ${hasPending ? "border-amber-300 ring-2 ring-amber-200" : "border-card-border"}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded">
              #{shortId(session.sessionId)}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
              {STEPS.find((s) => s.key === session.currentStep)?.icon}{" "}
              {STEPS.find((s) => s.key === session.currentStep)?.label}
            </span>
            {hasPending && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 animate-pulse">
                ⏳ Pending
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Started {timeAgo(session.startedAt)} · Last seen {timeAgo(session.lastSeenAt)}
          </p>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="ml-2 flex-shrink-0 text-xs text-destructive hover:bg-destructive/10 px-2 py-1 rounded transition disabled:opacity-50"
          title="Delete session"
        >
          {deleting ? "…" : "🗑️"}
        </button>
      </div>

      {/* Phone number */}
      {session.phoneNumber && (
        <div className="flex gap-3 mb-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-muted rounded-lg px-2.5 py-1.5">
            <span className="text-xs text-muted-foreground">📞</span>
            <span className="text-xs font-mono font-medium text-foreground">{session.phoneNumber}</span>
          </div>
          {session.otp && (
            <div className="flex items-center gap-1.5 bg-muted rounded-lg px-2.5 py-1.5">
              <span className="text-xs text-muted-foreground">🔑</span>
              <span className="text-xs font-mono font-bold text-foreground tracking-widest">{session.otp}</span>
              {session.otpStatus === "verified" && (
                <span className="text-[10px] text-green-600 font-semibold bg-green-100 px-1 rounded">✓ verified</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Decision panel — only when user submitted OTP */}
      {hasPending && (
        <DecisionPanel session={session} onDecide={onDecide} />
      )}

      {/* Progress bar */}
      <div className={`flex items-center ${hasPending ? "mt-3" : "mt-1"}`}>
        {STEPS.map((step, idx) => {
          const done = idx <= reachedIdx;
          const active = idx === reachedIdx;
          const c = STEP_COLORS[step.key];
          return (
            <div key={step.key} className="flex items-center flex-1">
              <div
                className={`relative flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold transition-all flex-shrink-0
                  ${done ? `${c?.dot} text-white` : "bg-muted text-muted-foreground"}
                  ${active ? `ring-2 ring-offset-1 ${c?.ring}` : ""}
                `}
                title={step.label}
              >
                {done ? (idx === reachedIdx ? "●" : "✓") : idx + 1}
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 rounded transition-all ${
                    idx < reachedIdx ? (STEP_COLORS[STEPS[idx + 1]?.key ?? ""]?.dot ?? "bg-muted") : "bg-muted"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step labels */}
      <div className="flex mt-1">
        {STEPS.map((step, idx) => (
          <span
            key={step.key}
            className={`text-[9px] flex-1 text-center leading-tight ${
              idx <= reachedIdx ? "text-foreground font-semibold" : "text-muted-foreground"
            }`}
          >
            {step.short}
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
  const [demoUrl, setDemoUrl] = useState("");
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

  async function handleDecide(
    sessionId: string,
    submissionId: number,
    decision: "approved" | "rejected",
  ) {
    await fetch(`${BASE_URL}/api/admin/sessions/${encodeURIComponent(sessionId)}/decide`, {
      method: "POST",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ decision, submissionId }),
    });
    // Refresh sessions to reflect new state
    fetchSessions();
  }

  useEffect(() => {
    if (!isLoggedIn()) {
      setLocation("/");
      return;
    }

    fetch(`${BASE_URL}/api/admin/config`)
      .then((r) => r.json())
      .then((d: { demoUrl?: string }) => setDemoUrl(d.demoUrl ?? ""))
      .catch(() => {});

    fetchSessions();

    const token = authHeaders().Authorization?.replace("Bearer ", "") ?? "";
    const evtSource = new EventSource(
      `${BASE_URL}/api/admin/stream?token=${encodeURIComponent(token)}`,
    );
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
    evtSource.addEventListener("otp_pending", () => {
      setLiveCount((n) => n + 1);
      fetchSessions();
    });
    evtSource.addEventListener("otp_decided", () => {
      fetchSessions();
    });
    evtSource.addEventListener("session_deleted", (e) => {
      const { sessionId } = JSON.parse(e.data) as { sessionId: string };
      setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
    });
    evtSource.addEventListener("sessions_deleted", (e) => {
      const { ids } = JSON.parse(e.data) as { ids: string[] };
      setSessions((prev) => prev.filter((s) => !ids.includes(s.sessionId)));
    });
    evtSource.onerror = () => setConnected(false);

    return () => evtSource.close();
  }, [fetchSessions, setLocation]);

  function handleDelete(sessionId: string) {
    setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
  }

  async function handleDeleteAll() {
    if (!sessions.length) return;
    if (!confirm(`Delete all ${sessions.length} sessions? This cannot be undone.`)) return;
    const ids = sessions.map((s) => s.sessionId);
    await fetch(`${BASE_URL}/api/admin/sessions`, {
      method: "DELETE",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    setSessions([]);
  }

  function handleLogout() {
    sseRef.current?.close();
    clearToken();
    setLocation("/");
  }

  const verifiedCount = sessions.filter((s) => s.currentStep === "VERIFIED").length;
  const activeCount = sessions.filter((s) =>
    ["PHONE_PAGE", "PHONE_ENTERED", "OTP_PAGE", "OTP_ENTERED"].includes(s.currentStep),
  ).length;
  const pendingCount = sessions.filter((s) => s.pendingSubmission !== null).length;

  // Sort: pending decisions first
  const sortedSessions = [...sessions].sort((a, b) => {
    if (a.pendingSubmission && !b.pendingSubmission) return -1;
    if (!a.pendingSubmission && b.pendingSubmission) return 1;
    return new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime();
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
                <path d="M17.498 14.382c-.301-.15-1.767-.867-2.04-.966-.273-.101-.473-.15-.673.15-.197.295-.771.964-.944 1.162-.175.195-.349.21-.646.075-.3-.15-1.263-.465-2.403-1.485-.888-.795-1.484-1.77-1.66-2.07-.174-.3-.019-.465.13-.615.136-.135.301-.345.451-.523.146-.181.194-.301.297-.496.1-.21.049-.375-.025-.524-.075-.15-.672-1.62-.922-2.206-.24-.584-.487-.51-.672-.51-.172-.015-.371-.015-.571-.015-.2 0-.523.074-.797.359-.273.3-1.045 1.02-1.045 2.475s1.07 2.865 1.219 3.075c.149.195 2.105 3.195 5.1 4.485.714.3 1.27.48 1.704.629.714.227 1.365.195 1.88.121.574-.091 1.767-.721 2.016-1.426.255-.705.255-1.29.18-1.425-.074-.135-.27-.21-.57-.345zM20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652c1.746.943 3.71 1.444 5.71 1.447h.006c6.585 0 11.946-5.336 11.949-11.896 0-3.176-1.24-6.165-3.48-8.45zm-8.475 18.302h-.006c-1.775 0-3.513-.477-5.031-1.378l-.361-.214-3.741.975.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground leading-none">Verification Monitor</h1>
              <p className="text-xs text-muted-foreground">Real-time Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {pendingCount > 0 && (
              <span className="flex items-center gap-1 text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full font-bold animate-pulse">
                ⏳ {pendingCount} pending
              </span>
            )}
            <div className={`flex items-center gap-1.5 text-xs ${connected ? "text-green-600" : "text-muted-foreground"}`}>
              <div className={`w-2 h-2 rounded-full ${connected ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
              {connected ? "Live" : "Connecting…"}
              {liveCount > 0 && (
                <span className="bg-primary text-primary-foreground text-[10px] rounded-full px-1.5 py-0.5 font-bold ml-1">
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

      <div className="max-w-5xl mx-auto px-4 py-5">
        {/* Demo Link Banner */}
        {demoUrl && (
          <div className="mb-5 bg-card border border-primary/30 rounded-xl p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-lg">📤</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground mb-0.5">
                  Demo Link — Share with Users
                </p>
                <p className="text-xs text-muted-foreground mb-2">
                  Send this link to anyone you want to demo the WhatsApp verification flow
                </p>
                <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2">
                  <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-primary hover:underline truncate flex-1"
                  >
                    {demoUrl}
                  </a>
                  <CopyButton text={demoUrl} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-foreground">{sessions.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total Sessions</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-emerald-600">{verifiedCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">✅ Verified</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-orange-500">{activeCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">🔄 In Progress</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className={`text-3xl font-bold ${pendingCount > 0 ? "text-amber-500" : "text-muted-foreground"}`}>
              {pendingCount}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">⏳ Pending</p>
          </div>
        </div>

        {/* Sessions header */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">
            User Sessions{" "}
            {sessions.length > 0 && (
              <span className="text-muted-foreground font-normal">({sessions.length})</span>
            )}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setLiveCount(0); fetchSessions(); }}
              className="text-xs text-primary hover:underline"
            >
              Refresh
            </button>
            {sessions.length > 0 && (
              <button
                onClick={handleDeleteAll}
                className="text-xs text-destructive hover:underline"
              >
                Delete All
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">
            <div className="text-center">
              <div className="text-2xl mb-2 animate-pulse">⏳</div>
              Loading sessions…
            </div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-16 bg-card border border-card-border rounded-xl">
            <div className="text-4xl mb-3">📱</div>
            <p className="font-medium text-foreground">No sessions yet</p>
            <p className="text-muted-foreground text-sm mt-1">
              Share the demo link above — you'll see live data here the moment someone opens it
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {sortedSessions.map((session) => (
              <SessionCard
                key={session.sessionId}
                session={session}
                onDelete={handleDelete}
                onDecide={handleDecide}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
