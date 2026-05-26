import { Router, type IRouter } from "express";
import { db, sessionsTable, sessionEventsTable, otpSubmissionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { broadcast } from "./adminBroadcast";

const router: IRouter = Router();

router.post("/sessions/init", async (req, res) => {
  const { sessionId } = req.body as { sessionId?: string };
  if (!sessionId) {
    res.status(400).json({ success: false, sessionId: "" });
    return;
  }

  const existing = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sessionId, sessionId))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(sessionsTable).values({ sessionId });
    req.log.info({ sessionId }, "New session started");
  } else {
    await db
      .update(sessionsTable)
      .set({ lastSeenAt: new Date() })
      .where(eq(sessionsTable.sessionId, sessionId));
  }

  broadcast("session_update", { sessionId, type: "INIT", ts: new Date() });
  res.json({ success: true, sessionId });
});

router.post("/sessions/event", async (req, res) => {
  const { sessionId, eventType, data } = req.body as {
    sessionId?: string;
    eventType?: string;
    data?: string;
  };

  if (!sessionId || !eventType) {
    res.status(400).json({ success: false });
    return;
  }

  const validTypes = [
    "APP_OPENED",
    "PHONE_PAGE",
    "PHONE_ENTERED",
    "OTP_PAGE",
    "OTP_ENTERED",
    "VERIFIED",
  ] as const;

  type ValidType = (typeof validTypes)[number];
  if (!validTypes.includes(eventType as ValidType)) {
    res.status(400).json({ success: false });
    return;
  }

  await db.insert(sessionEventsTable).values({
    sessionId,
    eventType: eventType as ValidType,
    data: data ?? null,
  });

  await db
    .update(sessionsTable)
    .set({ lastSeenAt: new Date() })
    .where(eq(sessionsTable.sessionId, sessionId));

  broadcast("session_event", {
    sessionId,
    eventType,
    data,
    ts: new Date(),
  });

  req.log.info({ sessionId, eventType }, "Session event tracked");
  res.json({ success: true });
});

// Mobile submits OTP for admin review
router.post("/sessions/otp-submit", async (req, res) => {
  const { sessionId, otp } = req.body as { sessionId?: string; otp?: string };

  if (!sessionId || !otp || otp.length !== 6) {
    res.status(400).json({ success: false, message: "sessionId and 6-digit otp required" });
    return;
  }

  // Cancel any previous pending submissions for this session
  const existing = await db
    .select()
    .from(otpSubmissionsTable)
    .where(eq(otpSubmissionsTable.sessionId, sessionId))
    .orderBy(desc(otpSubmissionsTable.createdAt))
    .limit(1);

  if (existing[0] && existing[0].decision === null) {
    // Mark old pending one as rejected to keep clean state
    await db
      .update(otpSubmissionsTable)
      .set({ decision: "rejected", decidedAt: new Date() })
      .where(eq(otpSubmissionsTable.id, existing[0].id));
  }

  const [submission] = await db
    .insert(otpSubmissionsTable)
    .values({ sessionId, submittedOtp: otp })
    .returning();

  // Track session event
  await db.insert(sessionEventsTable).values({
    sessionId,
    eventType: "OTP_ENTERED",
    data: otp,
  });

  await db
    .update(sessionsTable)
    .set({ lastSeenAt: new Date() })
    .where(eq(sessionsTable.sessionId, sessionId));

  broadcast("otp_pending", {
    sessionId,
    submissionId: submission!.id,
    submittedOtp: otp,
    ts: new Date(),
  });

  req.log.info({ sessionId, otp }, "OTP submitted for admin review");
  res.json({ success: true, submissionId: submission!.id });
});

// Mobile polls for admin decision
router.get("/sessions/:sessionId/decision", async (req, res) => {
  const { sessionId } = req.params;

  const submissions = await db
    .select()
    .from(otpSubmissionsTable)
    .where(eq(otpSubmissionsTable.sessionId, sessionId))
    .orderBy(desc(otpSubmissionsTable.createdAt))
    .limit(1);

  const latest = submissions[0];

  if (!latest) {
    res.json({ status: "none" });
    return;
  }

  res.json({
    status: latest.decision ?? "pending",
    submissionId: latest.id,
    submittedOtp: latest.submittedOtp,
    decidedAt: latest.decidedAt,
  });
});

export default router;
