"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { removePost, savePost } from "@/app/admin/actions";
import { Header } from "./header";
import { MarkdownField } from "./markdown-field";

type EditorPost = {
  version: number;
  slug: string;
  title: string;
  body: string;
  published: boolean;
};

type LocalCopy = { title: string; body: string };

function readLocalCopy(key: string): LocalCopy | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function writeLocalCopy(key: string, copy: LocalCopy | null) {
  try {
    if (copy) localStorage.setItem(key, JSON.stringify(copy));
    else localStorage.removeItem(key);
  } catch {
    // Private browsing can block storage; saving to the server still works.
  }
}

export function Editor({ id, post }: { id: string; post: EditorPost | null }) {
  const router = useRouter();
  const [saved, setSaved] = useState(post);
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [busy, setBusy] = useState<"" | "saving" | "uploading">("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [recovered, setRecovered] = useState<LocalCopy | null>(null);

  // Every unsaved new post shares one key, so it can be found again after the tab is closed.
  const localKey = `unsaved-post:${saved ? id : "new"}`;
  const dirty = title !== (saved?.title ?? "") || body !== (saved?.body ?? "");

  useEffect(() => {
    const copy = readLocalCopy(localKey);
    if (copy && (copy.title !== (post?.title ?? "") || copy.body !== (post?.body ?? ""))) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
      setRecovered(copy);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only check when a post is opened, not after each save
  }, [id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(next: { title?: string; body?: string }) {
    const copy = { title: next.title ?? title, body: next.body ?? body };
    setTitle(copy.title);
    setBody(copy.body);
    setMessage("");
    writeLocalCopy(localKey, copy);
  }

  function restore(copy: LocalCopy) {
    setTitle(copy.title);
    setBody(copy.body);
    setRecovered(null);
  }

  async function save(published: boolean) {
    setBusy("saving");
    setError("");
    setMessage("");
    try {
      const result = await savePost(id, saved?.version ?? null, { title, body, published });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      writeLocalCopy(localKey, null);
      setRecovered(null);
      setTitle(title.trim());
      setSaved({ ...result, title: title.trim(), body });
      setMessage(published ? "Published" : saved?.published ? "Unpublished and kept as a draft" : "Draft saved");
    } catch {
      setError("Couldn't save. Your text is kept on this device: check your connection and try again.");
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (!saved || !window.confirm(`Delete "${saved.title}"? This can't be undone.`)) return;
    setBusy("saving");
    setError("");
    try {
      const result = await removePost(id);
      if (result.ok) {
        writeLocalCopy(localKey, null);
        router.replace("/admin");
        return;
      }
      setError(result.error);
    } catch {
      setError("Couldn't delete the post. Check your connection and try again.");
    }
    setBusy("");
  }

  const status = busy === "saving" ? "Saving…" : busy === "uploading" ? "Adding image…" : message || (dirty ? "Not saved yet" : "");

  return (
    <>
      <Header>
        <Link
          href="/admin"
          onNavigate={(event) => {
            if (dirty && !window.confirm("Leave without saving? Your text stays on this device.")) event.preventDefault();
          }}
        >
          Your posts
        </Link>
      </Header>
      <main className="editor">
        {recovered && (
          <div className="notice">
            <p>This device has unsaved text for this post.</p>
            <button onClick={() => restore(recovered)}>Restore it</button>
            <button
              className="plain"
              onClick={() => {
                writeLocalCopy(localKey, null);
                setRecovered(null);
              }}
            >
              Discard it
            </button>
          </div>
        )}

        <fieldset disabled={busy !== "" || recovered !== null}>
          <input
            className="title-input"
            aria-label="Title"
            placeholder="Title"
            maxLength={200}
            value={title}
            onChange={(event) => change({ title: event.target.value })}
          />

          <MarkdownField
            label="Post"
            placeholder="Write your post…"
            value={body}
            onChange={(body) => change({ body })}
            onUploading={(uploading) => setBusy(uploading ? "uploading" : "")}
            onError={setError}
          />

          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="actions">
            <button type="button" className="primary" onClick={() => save(true)}>
              {saved?.published ? "Update post" : "Publish"}
            </button>
            <button type="button" onClick={() => save(false)}>
              {saved?.published ? "Unpublish" : "Save draft"}
            </button>
            <span role="status">{status}</span>
          </div>
        </fieldset>

        {saved && (
          <p className="post-links">
            {saved.published && <Link href={`/posts/${encodeURIComponent(saved.slug)}`}>View post</Link>}
            <button className="plain danger" disabled={busy !== ""} onClick={remove}>
              Delete post
            </button>
          </p>
        )}
      </main>
    </>
  );
}
