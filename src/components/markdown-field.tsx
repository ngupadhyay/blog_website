"use client";

import { useRef, useState } from "react";
import { prepareImage } from "@/lib/prepare-image";
import { Markdown } from "./markdown";

type Props = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onUploading: (uploading: boolean) => void;
  onError: (error: string) => void;
};

export function MarkdownField({ label, placeholder, value, onChange, onUploading, onError }: Props) {
  const [preview, setPreview] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function insert(before: string, after = "", fallback = "") {
    const field = textarea.current;
    if (!field) return;
    const { selectionStart: start, selectionEnd: end, value } = field;
    const selected = value.slice(start, end) || fallback;
    onChange(value.slice(0, start) + before + selected + after + value.slice(end));
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function insertLine(prefix: string) {
    const field = textarea.current;
    if (!field) return;
    const start = field.value.lastIndexOf("\n", field.selectionStart - 1) + 1;
    const caret = field.selectionStart + prefix.length;
    onChange(field.value.slice(0, start) + prefix + field.value.slice(start));
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(caret, caret);
    });
  }

  async function upload(file: File) {
    onUploading(true);
    onError("");
    try {
      const response = await fetch("/api/images", { method: "POST", body: await prepareImage(file) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Couldn't upload that image. Try again.");
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[[\]\\]/g, "");
      insert(`\n\n![${alt}](${result.url})\n\n`);
    } catch (cause) {
      const offline = cause instanceof TypeError;
      onError(offline || !(cause instanceof Error) ? "Couldn't upload. Check your connection." : cause.message);
    } finally {
      onUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <>
      <div className="toolbar">
        <button type="button" aria-label="Bold" disabled={preview} onClick={() => insert("**", "**", "bold")}>
          <b>B</b>
        </button>
        <button type="button" aria-label="Italic" disabled={preview} onClick={() => insert("*", "*", "italic")}>
          <i>I</i>
        </button>
        <button type="button" disabled={preview} onClick={() => insertLine("## ")}>
          Heading
        </button>
        <button type="button" disabled={preview} onClick={() => insertLine("- ")}>
          List
        </button>
        <button type="button" disabled={preview} onClick={() => insert("[", "](https://)", "link text")}>
          Link
        </button>
        <button type="button" disabled={preview} onClick={() => fileInput.current?.click()}>
          Image
        </button>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}>
          Preview
        </button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])}
      />

      {preview && (
        <div className="preview">
          <Markdown>{value || "*Nothing to preview yet.*"}</Markdown>
        </div>
      )}
      <textarea
        ref={textarea}
        hidden={preview}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
}
