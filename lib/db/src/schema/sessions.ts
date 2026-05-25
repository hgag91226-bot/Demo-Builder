import {
  pgTable,
  serial,
  text,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const sessionEventTypeEnum = pgEnum("session_event_type", [
  "APP_OPENED",
  "PHONE_PAGE",
  "PHONE_ENTERED",
  "OTP_PAGE",
  "OTP_ENTERED",
  "VERIFIED",
]);

export const sessionsTable = pgTable("sessions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().unique(),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at").notNull().defaultNow(),
});

export const sessionEventsTable = pgTable("session_events", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  eventType: sessionEventTypeEnum("event_type").notNull(),
  data: text("data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Session = typeof sessionsTable.$inferSelect;
export type SessionEvent = typeof sessionEventsTable.$inferSelect;
