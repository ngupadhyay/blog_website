import assert from "node:assert/strict";
import { test } from "node:test";
import { slugify } from "./slug.ts";
import { coverImage } from "./cover.ts";
import { excerpt } from "./text.ts";
import { imageType } from "./image-type.ts";

test("slugify handles punctuation, Hindi and empty titles", () => {
  assert.equal(slugify("  Neha's First Post! "), "nehas-first-post");
  assert.equal(slugify("मेरी पहली कहानी"), "मेरी-पहली-कहानी");
  assert.equal(slugify("!!!"), "post");
});

test("excerpt strips Markdown and cuts at a word", () => {
  assert.equal(excerpt("## Hi\n\n![x](/images/a.jpg)\nSee **[this](https://a.b)**"), "See this");
  assert.equal(excerpt("one two three", 9), "one two…");
});

test("imageType trusts file contents only", () => {
  assert.equal(imageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.ext, "jpg");
  assert.equal(imageType(new TextEncoder().encode("<svg onload=alert(1)>")), null);
});

test("finds the first uploaded photo for a cover", () => {
  assert.equal(coverImage("Hi\n\n![a](https://x.com/a.png)\n\n![b](/images/b-1.jpg)"), "/images/b-1.jpg");
  assert.equal(coverImage("No photo"), null);
});
