export function imageType(bytes: Uint8Array) {
  const ascii = String.fromCharCode(...bytes.slice(0, 12));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (ascii.startsWith("\x89PNG\r\n\x1a\n")) return { ext: "png", mime: "image/png" };
  if (ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")) return { ext: "gif", mime: "image/gif" };
  if (ascii.startsWith("RIFF") && ascii.slice(8) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}
