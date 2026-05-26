import { Router, type IRouter } from "express";
import {
  db,
  sessionsTable,
  sessionEventsTable,
  phoneVerificationsTable,
  otpSubmissionsTable,
} from "@workspace/db";
import { desc, eq, inArray } from "drizzle-orm";
import { addAdminClient, removeAdminClient } from "./adminBroadcast";
import { broadcast } from "./adminBroadcast";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const ADMIN_TOKEN = "demo-admin-token-2024";

const STEP_ORDER = [
  "APP_OPENED",
  "PHONE_PAGE",
  "PHONE_ENTERED",
  "OTP_PAGE",
  "OTP_ENTERED",
  "VERIFIED",
] as const;

router.post("/admin/login", (req, res) => {
  const { password } = req.body as { password?: string };
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, token: ADMIN_TOKEN });
  } else {
    res.status(401).json({ success: false, message: "Incorrect password" });
  }
});

function checkAdminAuth(
  req: { headers: Record<string, string | string[] | undefined>; query?: Record<string, string> },
): boolean {
  const auth = req.headers["authorization"];
  const queryToken = req.query?.["token"];
  return auth === `Bearer ${ADMIN_TOKEN}` || queryToken === ADMIN_TOKEN;
}

router.get("/admin/config", (_req, res) => {
  const devDomain = process.env.REPLIT_DEV_DOMAIN ?? "";
  const expoDomain = process.env.REPLIT_EXPO_DEV_DOMAIN ?? "";
  res.json({
    demoUrl: expoDomain ? `https://${expoDomain}` : `https://${devDomain}`,
    adminUrl: devDomain ? `https://${devDomain}/admin` : "",
  });
});

router.get("/admin/stream", (req, res) => {
  if (!checkAdminAuth(req as Parameters<typeof checkAdminAuth>[0])) {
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

  const allVerifications = await db
    .select()
    .from(phoneVerificationsTable)
    .orderBy(desc(phoneVerificationsTable.createdAt));

  const allSubmissions = await db
    .select()
    .from(otpSubmissionsTable)
    .orderBy(desc(otpSubmissionsTable.createdAt));

  const sessions = allSessions.map((s) => {
    const events = allEvents.filter((e) => e.sessionId === s.sessionId);
    const eventTypes = new Set(events.map((e) => e.eventType));

    let currentStep: string = "APP_OPENED";
    for (const step of STEP_ORDER) {
      if (eventTypes.has(step)) currentStep = step;
    }

    const phoneEvent = events.find((e) => e.eventType === "PHONE_ENTERED");
    const phoneNumber = phoneEvent?.data ?? null;

    // Only show the generated OTP after OTP_ENTERED — not on OTP_PAGE
    const hasOtpEntered = eventTypes.has("OTP_ENTERED");
    const verification = (phoneNumber && hasOtpEntered)
      ? allVerifications.find(
          (v) => v.phoneNumber.replace(/\s/g, "") === phoneNumber.replace(/\s/g, ""),
        )
      : null;

    // Pending admin submission (latest undecided)
    const sessionSubmissions = allSubmissions.filter((sub) => sub.sessionId === s.sessionId);
    const latestSubmission = sessionSubmissions[0] ?? null;
    const pendingSubmission = (latestSubmission && latestSubmission.decision === null)
      ? { submissionId: latestSubmission.id, submittedOtp: latestSubmission.submittedOtp }
      : null;

    return {
      sessionId: s.sessionId,
      startedAt: s.startedAt,
      lastSeenAt: s.lastSeenAt,
      currentStep,
      phoneNumber,
      otp: verification?.otp ?? null,
      otpStatus: verification?.status ?? null,
      pendingSubmission,
      events: events
        .slice()
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        .map((e) => ({
          id: e.id,
          eventType: e.eventType,
          data: e.data,
          createdAt: e.createdAt,
        })),
    };
  });

  res.json({ sessions, total: sessions.length });
});

// Admin approves or rejects an OTP submission
router.post("/admin/sessions/:sessionId/decide", async (req, res) => {
  if (!checkAdminAuth(req as Parameters<typeof checkAdminAuth>[0])) {
    res.status(401).json({ success: false });
    return;
  }

  const { sessionId } = req.params;
  const { decision, submissionId } = req.body as {
    decision?: "approved" | "rejected";
    submissionId?: number;
  };

  if (!decision || !["approved", "rejected"].includes(decision)) {
    res.status(400).json({ success: false, message: "decision must be approved or rejected" });
    return;
  }

  if (!submissionId) {
    res.status(400).json({ success: false, message: "submissionId required" });
    return;
  }

  await db
    .update(otpSubmissionsTable)
    .set({ decision, decidedAt: new Date() })
    .where(eq(otpSubmissionsTable.id, submissionId));

  // If approved, mark phone verification as verified
  if (decision === "approved") {
    const submissions = await db
      .select()
      .from(otpSubmissionsTable)
      .where(eq(otpSubmissionsTable.id, submissionId))
      .limit(1);
    const sub = submissions[0];

    if (sub) {
      // Find the phone number from session events
      const events = await db
        .select()
        .from(sessionEventsTable)
        .where(eq(sessionEventsTable.sessionId, sessionId));
      const phoneEvent = events.find((e) => e.eventType === "PHONE_ENTERED");

      if (phoneEvent?.data) {
        const verifications = await db
          .select()
          .from(phoneVerificationsTable)
          .where(eq(phoneVerificationsTable.phoneNumber, phoneEvent.data.trim()))
          .orderBy(desc(phoneVerificationsTable.createdAt))
          .limit(1);

        if (verifications[0]) {
          await db
            .update(phoneVerificationsTable)
            .set({ status: "verified", verifiedAt: new Date() })
            .where(eq(phoneVerificationsTable.id, verifications[0].id));
        }
      }

      // Track VERIFIED event
      await db.insert(sessionEventsTable).values({
        sessionId,
        eventType: "VERIFIED",
        data: null,
      });

      await db
        .update(sessionsTable)
        .set({ lastSeenAt: new Date() })
        .where(eq(sessionsTable.sessionId, sessionId));
    }
  }

  broadcast("otp_decided", { sessionId, submissionId, decision, ts: new Date() });
  req.log.info({ sessionId, submissionId, decision }, "Admin OTP decision");
  res.json({ success: true });
});

router.delete("/admin/sessions/:sessionId", async (req, res) => {
  if (!checkAdminAuth(req as Parameters<typeof checkAdminAuth>[0])) {
    res.status(401).json({ success: false });
    return;
  }

  const { sessionId } = req.params;

  await db
    .delete(otpSubmissionsTable)
    .where(eq(otpSubmissionsTable.sessionId, sessionId));

  await db
    .delete(sessionEventsTable)
    .where(eq(sessionEventsTable.sessionId, sessionId));

  await db
    .delete(sessionsTable)
    .where(eq(sessionsTable.sessionId, sessionId));

  broadcast("session_deleted", { sessionId });

  req.log.info({ sessionId }, "Session deleted");
  res.json({ success: true });
});

router.delete("/admin/sessions", async (req, res) => {
  if (!checkAdminAuth(req as Parameters<typeof checkAdminAuth>[0])) {
    res.status(401).json({ success: false });
    return;
  }

  const { ids } = req.body as { ids?: string[] };
  if (!ids || ids.length === 0) {
    res.status(400).json({ success: false, message: "No ids provided" });
    return;
  }

  await db
    .delete(otpSubmissionsTable)
    .where(inArray(otpSubmissionsTable.sessionId, ids));

  await db
    .delete(sessionEventsTable)
    .where(inArray(sessionEventsTable.sessionId, ids));

  await db
    .delete(sessionsTable)
    .where(inArray(sessionsTable.sessionId, ids));

  broadcast("sessions_deleted", { ids });

  res.json({ success: true });
});

export default router;
