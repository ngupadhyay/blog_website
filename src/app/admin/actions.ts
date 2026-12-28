"use server";

import { revalidatePath } from "next/cache";
import { createPost, deletePost, updatePost, type PostInput } from "@/lib/posts";
import { isOwner } from "@/lib/session";

export type SaveResult =
  | { ok: true; version: number; slug: string; published: boolean }
  | { ok: false; error: string };

const SIGNED_OUT = "You're signed out. Your text is kept on this device: sign in again, then reopen this post.";

function refreshPublicPages() {
  revalidatePath("/");
  revalidatePath("/posts/[slug]", "page");
}

export async function savePost(
  id: string,
  version: number | null,
  input: PostInput,
): Promise<SaveResult> {
  if (!(await isOwner())) return { ok: false, error: SIGNED_OUT };

  const title = String(input.title).trim();
  const body = String(input.body);
  const published = input.published === true;
  if (!title) return { ok: false, error: "Add a title before saving." };
  if (title.length > 200) return { ok: false, error: "Keep the title under 200 characters." };

  const values = { title, body, published };
  const post =
    version === null ? await createPost(id, values) : await updatePost(id, version, values);
  if (!post) {
    return {
      ok: false,
      error: "This post was changed or deleted on another device. Copy your text, then reload to see the latest version.",
    };
  }
  refreshPublicPages();
  return { ok: true, version: post.version, slug: post.slug, published };
}

export async function removePost(id: string) {
  if (!(await isOwner())) return { ok: false as const, error: SIGNED_OUT };
  await deletePost(id);
  refreshPublicPages();
  return { ok: true as const };
}
