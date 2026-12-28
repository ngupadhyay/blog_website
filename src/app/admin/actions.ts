"use server";

import { revalidatePath } from "next/cache";
import { createPost, deletePost, updatePost, type PostInput } from "@/lib/posts";
import { isOwner } from "@/lib/session";
import { updateSettings, type SavedSettings } from "@/lib/settings";
import { themes, type Settings } from "@/site";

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

export async function saveSettings(
  version: number,
  input: Settings,
): Promise<{ ok: true; settings: SavedSettings } | { ok: false; error: string }> {
  if (!(await isOwner())) {
    return { ok: false, error: "You're signed out. Copy any long text, then sign in again." };
  }
  const settings = {
    name: String(input.name).trim(),
    tagline: String(input.tagline).trim(),
    footer: String(input.footer).trim(),
    theme: input.theme,
    about: String(input.about).trim(),
  };
  if (!settings.name) return { ok: false, error: "Add a name for the blog." };
  if (settings.name.length > 60 || settings.tagline.length > 160 || settings.footer.length > 200) {
    return { ok: false, error: "The name, tagline or bottom text is too long." };
  }
  if (!Object.hasOwn(themes, settings.theme)) return { ok: false, error: "Choose one of the colours." };

  const saved = await updateSettings(Number(version), settings);
  if (saved === null) {
    return {
      ok: false,
      error: "Settings were changed on another device. Copy your text, then reload to see the latest version.",
    };
  }
  revalidatePath("/", "layout");
  return { ok: true, settings: { ...settings, version: saved } };
}
