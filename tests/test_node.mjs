import test from "node:test";
import assert from "node:assert/strict";
import { mergeCaptionsToMarkdown, extractChapters, searchTranscriptQuotes, parseVideoId } from "../src/core.mjs";

test("mergeCaptionsToMarkdown cuts VTT overhead by >=65% and removes filler words", () => {
  const vtt = ["WEBVTT", ...Array.from({ length: 24 }, (_, i) => `${i + 1}\n00:00:${String(i * 2).padStart(2, "0")}.000 --> 00:00:${String(i * 2 + 2).padStart(2, "0")}.000\num hello chunk ${i}`)].join("\n\n");
  const out = mergeCaptionsToMarkdown(vtt);
  assert.ok(out.saved_pct >= 65, `expected >=65%, got ${out.saved_pct}`);
  assert.doesNotMatch(out.markdown, /\bum\b/i);
  assert.equal(parseVideoId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
});

test("extractChapters and searchTranscriptQuotes parse timestamps accurately", () => {
  const ch = extractChapters("00:00 Intro\n02:15 Benchmark Results");
  assert.equal(ch.count, 2);
  assert.equal(ch.chapters[1].seconds, 135);
  const q = searchTranscriptQuotes("[00:00] Intro text\n\n[02:15] Benchmark shows 78% reduction", "benchmark");
  assert.equal(q.count, 1);
  assert.equal(q.matches[0].seconds, 135);
});
