import { createHmac } from "node:crypto";

// Lets the scheduled function call /api/cron/backup without another secret to set up.
export function backupToken() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("Set BETTER_AUTH_SECRET");
  return createHmac("sha256", secret).update("weekly-backup").digest("hex");
}
