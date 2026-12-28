import { backupToken } from "@/lib/backup-token";
import { exportPosts } from "@/lib/posts";
import { putObject } from "@/lib/storage";

export async function POST(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${backupToken()}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const key = `backups/${new Date().toISOString().slice(0, 10)}.json`;
  await putObject(key, await exportPosts(), "application/json");
  return Response.json({ saved: key });
}
