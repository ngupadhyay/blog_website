import { backupToken } from "../../src/lib/backup-token";

export default async function backup() {
  const response = await fetch(`${process.env.URL}/api/cron/backup`, {
    method: "POST",
    headers: { authorization: `Bearer ${backupToken()}` },
  });
  if (!response.ok) throw new Error(`Backup failed with status ${response.status}`);
  console.log(await response.text());
}

export const config = { schedule: "0 3 * * 0" };
