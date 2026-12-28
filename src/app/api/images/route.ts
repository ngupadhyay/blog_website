import { imageType } from "@/lib/image-type";
import { isOwner } from "@/lib/session";
import { putObject } from "@/lib/storage";

// Netlify rejects binary request bodies above about 4.5 MB.
const MAX_BYTES = 4_000_000;

export async function POST(request: Request) {
  if (!(await isOwner())) return Response.json({ error: "Please sign in again." }, { status: 401 });

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_BYTES) return Response.json({ error: "That image is over 4 MB." }, { status: 413 });

  const type = imageType(bytes);
  if (!type) return Response.json({ error: "Use a JPEG, PNG, WebP or GIF image." }, { status: 415 });

  const key = `${crypto.randomUUID()}.${type.ext}`;
  await putObject(`images/${key}`, bytes, type.mime);
  return Response.json({ url: `/images/${key}` });
}
