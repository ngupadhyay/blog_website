import { exportPosts } from "@/lib/posts";
import { putObject } from "@/lib/storage";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const key = `backups/${new Date().toISOString().slice(0, 10)}.json`;
  await putObject(key, await exportPosts(), "application/json");
  return Response.json({ saved: key });
}
