import { exportPosts } from "@/lib/posts";
import { requireOwner } from "@/lib/session";

export async function GET() {
  await requireOwner();
  const date = new Date().toISOString().slice(0, 10);
  return new Response(await exportPosts(), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="blog-backup-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
