import { Router, type IRouter } from "express";
import { db, phoneVerificationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

router.post("/verification/send-otp", async (req, res) => {
  const { phoneNumber } = req.body as { phoneNumber?: string };

  if (!phoneNumber || phoneNumber.trim().length < 5) {
    res.status(400).json({ success: false, message: "Valid phone number required" });
    return;
  }

  const otp = generateOtp();

  await db.insert(phoneVerificationsTable).values({
    phoneNumber: phoneNumber.trim(),
    otp,
    status: "pending",
  });

  req.log.info({ phoneNumber, otp }, "OTP generated and saved");

  res.json({
    success: true,
    message: "OTP sent successfully",
    otp,
  });
});

router.post("/verification/verify-otp", async (req, res) => {
  const { phoneNumber, otp } = req.body as {
    phoneNumber?: string;
    otp?: string;
  };

  if (!phoneNumber || !otp) {
    res.status(400).json({ success: false, message: "Phone number and OTP are required" });
    return;
  }

  const records = await db
    .select()
    .from(phoneVerificationsTable)
    .where(eq(phoneVerificationsTable.phoneNumber, phoneNumber.trim()))
    .orderBy(desc(phoneVerificationsTable.createdAt))
    .limit(1);

  const record = records[0];

  if (!record) {
    res.status(400).json({ success: false, message: "No OTP found for this number" });
    return;
  }

  if (record.status === "verified") {
    res.json({ success: true, message: "Already verified", verified: true });
    return;
  }

  if (record.otp !== otp.trim()) {
    res.status(400).json({ success: false, message: "Incorrect OTP code", verified: false });
    return;
  }

  await db
    .update(phoneVerificationsTable)
    .set({ status: "verified", verifiedAt: new Date() })
    .where(eq(phoneVerificationsTable.id, record.id));

  req.log.info({ phoneNumber, id: record.id }, "Phone number verified");

  res.json({ success: true, message: "Phone number verified successfully", verified: true });
});

router.get("/verification/records", async (req, res) => {
  const records = await db
    .select()
    .from(phoneVerificationsTable)
    .orderBy(desc(phoneVerificationsTable.createdAt));

  res.json({ records, total: records.length });
});

export default router;
