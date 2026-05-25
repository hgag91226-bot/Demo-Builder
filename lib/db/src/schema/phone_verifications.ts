import { pgTable, serial, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const verificationStatusEnum = pgEnum("verification_status", [
  "pending",
  "verified",
  "expired",
]);

export const phoneVerificationsTable = pgTable("phone_verifications", {
  id: serial("id").primaryKey(),
  phoneNumber: text("phone_number").notNull(),
  otp: text("otp").notNull(),
  status: verificationStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  verifiedAt: timestamp("verified_at"),
});

export const insertPhoneVerificationSchema = createInsertSchema(
  phoneVerificationsTable,
).omit({ id: true, createdAt: true, verifiedAt: true });

export const selectPhoneVerificationSchema = createSelectSchema(
  phoneVerificationsTable,
);

export type InsertPhoneVerification = z.infer<
  typeof insertPhoneVerificationSchema
>;
export type PhoneVerification = typeof phoneVerificationsTable.$inferSelect;
