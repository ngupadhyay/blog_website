"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { Header } from "@/components/header";
import { MarkdownField } from "@/components/markdown-field";
import type { SavedSettings } from "@/lib/settings";
import { themes, type Settings, type Theme } from "@/site";

export function SettingsForm({ settings }: { settings: SavedSettings }) {
  const router = useRouter();
  const [saved, setSaved] = useState(settings);
  const [values, setValues] = useState<Settings>(settings);
  const [busy, setBusy] = useState<"" | "saving" | "uploading">("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const dirty = (["name", "tagline", "footer", "theme", "about"] as const).some((key) => values[key] !== saved[key]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(next: Partial<Settings>) {
    setValues((current) => ({ ...current, ...next }));
    setMessage("");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy("saving");
    setError("");
    setMessage("");
    try {
      const result = await saveSettings(saved.version, values);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSaved(result.settings);
      setValues(result.settings);
      setMessage("Saved. Your site is updated.");
      router.refresh();
    } catch {
      setError("Couldn't save. Keep this page open, check your connection and try again.");
    } finally {
      setBusy("");
    }
  }

  const status =
    busy === "saving" ? "Saving…" : busy === "uploading" ? "Adding image…" : message || (dirty ? "Not saved yet" : "");

  return (
    <>
      <Header>
        <Link
          href="/admin"
          onNavigate={(event) => {
            if (dirty && !window.confirm("Leave without saving your changes?")) event.preventDefault();
          }}
        >
          Your posts
        </Link>
      </Header>
      <main className="editor">
        <h1>Settings</h1>
        <form onSubmit={save}>
          <fieldset disabled={busy !== ""} className="stack">
            <label>
              Blog name
              <input required maxLength={60} value={values.name} onChange={(event) => change({ name: event.target.value })} />
            </label>
            <label>
              Tagline, shown under the name
              <input maxLength={160} value={values.tagline} onChange={(event) => change({ tagline: event.target.value })} />
            </label>
            <label>
              Text at the bottom of each page
              <input
                maxLength={200}
                placeholder="Leave empty to show the tagline"
                value={values.footer}
                onChange={(event) => change({ footer: event.target.value })}
              />
            </label>

            <fieldset>
              <legend>Colours</legend>
              <div className="themes">
                {(Object.keys(themes) as Theme[]).map((theme) => (
                  <label key={theme} data-theme={theme}>
                    <input type="radio" name="theme" checked={values.theme === theme} onChange={() => change({ theme })} />
                    <span className="band swatch" aria-hidden="true">
                      Aa
                    </span>
                    {themes[theme].label}
                  </label>
                ))}
              </div>
            </fieldset>

            <section>
              <h2>About page</h2>
              <p className="hint">Leave this empty to hide the page and its link.</p>
              <MarkdownField
                label="About page"
                placeholder="Tell readers who you are…"
                value={values.about}
                onChange={(about) => change({ about })}
                onUploading={(uploading) => setBusy(uploading ? "uploading" : "")}
                onError={setError}
              />
            </section>
          </fieldset>

          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="actions">
            <button className="primary" disabled={busy !== "" || !dirty}>
              Save settings
            </button>
            <span role="status">{status}</span>
          </div>
        </form>
      </main>
    </>
  );
}
