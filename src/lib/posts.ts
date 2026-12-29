import { pool } from "./auth";
import { getSettings } from "./settings";
import { slugify } from "./slug";

export type Post = {
  id: string;
  slug: string;
  title: string;
  body: string;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
  version: number;
};

export type PostInput = { title: string; body: string; published: boolean };

export async function listPublished() {
  const { rows } = await pool.query<Post>(
    "SELECT * FROM posts WHERE published_at IS NOT NULL ORDER BY published_at DESC",
  );
  return rows;
}

export async function listAll() {
  const { rows } = await pool.query<Post>("SELECT * FROM posts ORDER BY updated_at DESC");
  return rows;
}

export async function getPublished(slug: string) {
  const { rows } = await pool.query<Post>(
    "SELECT * FROM posts WHERE slug = $1 AND published_at IS NOT NULL",
    [slug],
  );
  return rows[0] ?? null;
}

export async function getPost(id: string) {
  const { rows } = await pool.query<Post>("SELECT * FROM posts WHERE id = $1", [id]);
  return rows[0] ?? null;
}

async function withFreeSlug(title: string, write: (slug: string) => Promise<Post | null>) {
  const base = slugify(title);
  for (let n = 1; ; n++) {
    try {
      return await write(n === 1 ? base : `${base}-${n}`);
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== "23505" || n === 50) throw error;
    }
  }
}

/** Returns null when the id is already saved, so retrying after a lost reply can't create a duplicate. */
export function createPost(id: string, { title, body, published }: PostInput) {
  return withFreeSlug(title, async (slug) => {
    const { rows } = await pool.query<Post>(
      `INSERT INTO posts (id, slug, title, body, link_fixed, published_at)
       VALUES ($1, $2, $3, $4, $5, CASE WHEN $5 THEN now() END)
       ON CONFLICT (id) DO NOTHING RETURNING *`,
      [id, slug, title, body, published],
    );
    return rows[0] ?? null;
  });
}

/** Returns null when the post was changed elsewhere since `version`. The link is fixed once first published. */
export function updatePost(id: string, version: number, { title, body, published }: PostInput) {
  return withFreeSlug(title, async (slug) => {
    const { rows } = await pool.query<Post>(
      `UPDATE posts SET
         title = $3, body = $4,
         slug = CASE WHEN link_fixed THEN slug ELSE $6 END,
         link_fixed = link_fixed OR $5,
         published_at = CASE WHEN $5 THEN COALESCE(published_at, now()) END,
         updated_at = now(), version = version + 1
       WHERE id = $1 AND version = $2 RETURNING *`,
      [id, version, title, body, published, slug],
    );
    return rows[0] ?? null;
  });
}

export async function deletePost(id: string) {
  await pool.query("DELETE FROM posts WHERE id = $1", [id]);
}

export async function exportPosts() {
  return JSON.stringify({ exported_at: new Date(), settings: await getSettings(), posts: await listAll() }, null, 2);
}
