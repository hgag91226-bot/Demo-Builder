import { pgTable, serial, text, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const otpDecisionEnum = pgEnum("otp_decision", ["approved", "rejected"]);

export const otpSubmissionsTable = pgTable("otp_submissions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  submittedOtp: text("submitted_otp").notNull(),
  decision: otpDecisionEnum("decision"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  decidedAt: timestamp("decided_at"),
});

export type OtpSubmission = typeof otpSubmissionsTable.$inferSelect;
