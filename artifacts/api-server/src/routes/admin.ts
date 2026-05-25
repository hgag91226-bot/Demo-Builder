import { Router, type IRouter } from "express";
import { db, sessionsTable, sessionEventsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { addAdminClient, removeAdminClient } from "./adminBroadcast";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const ADMIN_TOKEN = "demo-admin-token-2024";

router.post("/admin/login", (req, res) => {
  const { password } = req.body as { password?: string };
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, token: ADMIN_TOKEN });
  } else {
    res.status(401).json({ success: false, message: "Incorrect password" });
  }
});

function checkAdminAuth(req: { headers: Record<string, string | string[] | undefined> }): boolean {
  const auth = req.headers["authorization"];
  return auth === `Bearer ${ADMIN_TOKEN}`;
}

router.get("/admin/stream", (req, res) => {
  const queryToken = (req.query as Record<string, string>)["token"];
  const authOk =
    checkAdminAuth(req as Parameters<typeof checkAdminAuth>[0]) ||
    queryToken === ADMIN_TOKEN;

  if (!authOk) {
    res.status(401).end();
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.flushHeaders();

  res.write(`event: connected\ndata: {"connected":true}\n\n`);

  addAdminClient(res);

  const keepAlive = setInterval(() => {
    try {
      res.write(`: keep-alive\n\n`);
    } catch {
      clearInterval(keepAlive);
    }
  }, 20000);

  req.on("close", () => {
    clearInterval(keepAlive);
    removeAdminClient(res);
  });
});

router.get("/admin/sessions", async (req, res) => {
  if (!checkAdminAuth(req as Parameters<typeof checkAdminAuth>[0])) {
    res.status(401).json({ sessions: [], total: 0 });
    return;
  }

  const allSessions = await db
    .select()
    .from(sessionsTable)
    .orderBy(desc(sessionsTable.lastSeenAt));

  const allEvents = await db
    .select()
    .from(sessionEventsTable)
    .orderBy(desc(sessionEventsTable.createdAt));

  const STEP_ORDER = [
    "APP_OPENED",
    "PHONE_PAGE",
    "PHONE_ENTERED",
    "OTP_PAGE",
    "OTP_ENTERED",
    "VERIFIED",
  ];

  const sessions = allSessions.map((s) => {
    const events = allEvents.filter((e) => e.sessionId === s.sessionId);
    const eventTypes = new Set(events.map((e) => e.eventType));
    let currentStep = "APP_OPENED";
    for (const step of STEP_ORDER) {
      if (eventTypes.has(step as (typeof STEP_ORDER)[number] & typeof step)) currentStep = step;
    }
    return {
      sessionId: s.sessionId,
      startedAt: s.startedAt,
      lastSeenAt: s.lastSeenAt,
      currentStep,
      events: events.map((e) => ({
        id: e.id,
        eventType: e.eventType,
        data: e.data,
        createdAt: e.createdAt,
      })),
    };
  });

  res.json({ sessions, total: sessions.length });
});

export default router;
