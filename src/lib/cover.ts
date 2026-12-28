const COLORS = ["indigo", "marigold", "madder", "leaf"] as const;

// The same post always gets the same colour.
export function coverColor(id: string) {
  let sum = 0;
  for (const char of id) sum += char.charCodeAt(0);
  return COLORS[sum % COLORS.length];
}

export function coverImage(markdown: string) {
  return markdown.match(/!\[[^\]]*\]\((\/images\/[\w.-]+)\)/)?.[1] ?? null;
}
