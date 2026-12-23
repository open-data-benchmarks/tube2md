const APP_URL = "https://everyinfra.com/app?ref=d2-mag-tube2md-b2&ui_locales=en";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";

export function estTokens(s) { return Math.max(1, Math.ceil((s || "").length / 4)); }

export function parseVideoId(input) {
  const m = String(input || "").match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(String(input || "").trim())) return String(input).trim();
  return null;
}

export function mergeCaptionsToMarkdown(rawVttOrLines, includeTimestamps = true, windowSeconds = 30) {
  const rawTok = estTokens(rawVttOrLines);
  const cues = [];
  const lines = String(rawVttOrLines || "").split(/\r?\n/);
  let curTs = 0;
  for (const line of lines) {
    const s = line.trim();
    if (!s || s === "WEBVTT" || /^\d+$/.test(s)) continue;
    const tm = s.match(/^(\d{1,2}:)?(\d{2}):(\d{2})[.,]\d+/);
    if (tm) {
      const h = tm[1] ? Number(tm[1].replace(":", "")) : 0;
      curTs = h * 3600 + Number(tm[2]) * 60 + Number(tm[3]);
      continue;
    }
    const clean = s.replace(/<[^>]+>/g, "").replace(/\b(um+|uh+|you know)\b/gi, "").replace(/\s+/g, " ").trim();
    if (clean) cues.push({ ts: curTs, text: clean });
  }
  const paras = [];
  let bucket = [];
  let bucketStart = cues[0]?.ts ?? 0;
  for (const c of cues) {
    if (c.ts - bucketStart >= windowSeconds && bucket.length) {
      const mm = String(Math.floor(bucketStart / 60)).padStart(2, "0");
      const ss = String(bucketStart % 60).padStart(2, "0");
      paras.push((includeTimestamps ? `[${mm}:${ss}] ` : "") + bucket.join(" "));
      bucket = [];
      bucketStart = c.ts;
    }
    if (bucket[bucket.length - 1] !== c.text) bucket.push(c.text);
  }
  if (bucket.length) {
    const mm = String(Math.floor(bucketStart / 60)).padStart(2, "0");
    const ss = String(bucketStart % 60).padStart(2, "0");
    paras.push((includeTimestamps ? `[${mm}:${ss}] ` : "") + bucket.join(" "));
  }
  const md = paras.join("\n\n");
  const cleanTok = estTokens(md);
  return {
    raw_tokens: rawTok,
    clean_tokens: cleanTok,
    saved_pct: Number((Math.max(0, 1 - cleanTok / rawTok) * 100).toFixed(1)),
    paragraph_count: paras.length,
    markdown: md,
  };
}

export function extractChapters(descriptionText) {
  const chapters = [];
  for (const line of String(descriptionText || "").split(/\r?\n/)) {
    const m = line.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+[-–]?\s*(.+)$/);
    if (m) {
      const parts = m[1].split(":").map(Number);
      const sec = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1];
      chapters.push({ timestamp: m[1], seconds: sec, title: m[2].trim() });
    }
  }
  return { count: chapters.length, chapters };
}

export function searchTranscriptQuotes(transcriptText, queryKeyword, maxMatches = 5) {
  const q = String(queryKeyword || "").toLowerCase();
  const hits = [];
  for (const p of String(transcriptText || "").split(/\n\n+/)) {
    if (p.toLowerCase().includes(q)) {
      const tm = p.match(/^\[(\d{2}):(\d{2})\]/);
      hits.push({ timestamp: tm ? `${tm[1]}:${tm[2]}` : null, seconds: tm ? Number(tm[1]) * 60 + Number(tm[2]) : null, excerpt: p.slice(0, 240) });
      if (hits.length >= maxMatches) break;
    }
  }
  return { query: queryKeyword, count: hits.length, matches: hits };
}

export async function fetchYoutubeMarkdown(videoUrl, preferredLang = "en", includeTimestamps = true) {
  const vid = parseVideoId(videoUrl);
  if (!vid) return { ok: false, error: "Invalid YouTube URL or 11-char video ID" };
  const res = await fetch(`https://www.youtube.com/watch?v=${vid}`, { headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" } });
  const html = await res.text();
  if (res.status === 429 || /sign in to confirm you.re not a bot|potoken/i.test(html)) {
    return {
      ok: false,
      video_id: vid,
      error: "YouTube datacenter IP / PoToken block detected (HTTP 429 or bot check).",
      cloud_fallback: `Run with cloud youtube.transcript ($0.556/1K, $0/mo, per-key caps & transparent pay-as-you-go): ${APP_URL}`,
    };
  }
  const titleM = html.match(/<title>([^<]+)<\/title>/i);
  const capM = html.match(/"captionTracks":(\[[\s\S]*?\])/);
  if (!capM) return { ok: false, video_id: vid, title: titleM?.[1] || "", error: "No public captionTracks found on watch page (try --backend everyinfra on cloud IPs).", cloud_fallback: APP_URL };
  const tracks = JSON.parse(capM[1]);
  const chosen = tracks.find((t) => String(t.languageCode || "").startsWith(preferredLang)) || tracks[0];
  const xmlRes = await fetch(chosen.baseUrl, { headers: { "User-Agent": UA } });
  const xml = await xmlRes.text();
  const vttLines = ["WEBVTT"];
  for (const m of xml.matchAll(/<text start="([\d.]+)"[^>]*>([\s\S]*?)<\/text>/g)) {
    const sec = Math.floor(Number(m[1]));
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    const txt = m[2].replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/<[^>]+>/g, "").trim();
    vttLines.push(`00:${mm}:${ss}.000 --> 00:${mm}:${ss}.999`, txt);
  }
  const merged = mergeCaptionsToMarkdown(vttLines.join("\n"), includeTimestamps);
  return { ok: true, video_id: vid, title: (titleM?.[1] || "").replace(" - YouTube", ""), language: chosen.languageCode, ...merged };
}

export async function fetchPodcastRss(rssUrl, maxEpisodes = 5) {
  const res = await fetch(rssUrl, { headers: { "User-Agent": UA } });
  const xml = await res.text();
  const items = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    if (items.length >= maxEpisodes) break;
    const block = m[1];
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)?.[1] || "").trim();
    const link = (block.match(/<link>([^<]+)<\/link>/i)?.[1] || "").trim();
    const desc = (block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i)?.[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 320);
    items.push({ title, link, summary: desc });
  }
  return { ok: true, rss_url: rssUrl, count: items.length, episodes: items };
}
