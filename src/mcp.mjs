import readline from "node:readline";
import { fetchYoutubeMarkdown, extractChapters, searchTranscriptQuotes, fetchPodcastRss, mergeCaptionsToMarkdown } from "./core.mjs";

const TOOLS = [
  {
    name: "get_video_markdown",
    description: "Use this ONLY when fetching a public YouTube video's captions into clean merged Markdown paragraphs; do NOT use for podcast RSS feeds or private videos. Returns title, language, token savings, and Markdown.",
    inputSchema: {
      type: "object",
      properties: {
        video_url: { type: "string", description: "YouTube watch/shorts/youtu.be URL or 11-char video ID." },
        preferred_lang: { type: "string", description: "Preferred ISO language code (default 'en')." },
        include_timestamps: { type: "boolean", description: "Prefix paragraphs with [MM:SS] markers (default true)." },
      },
      required: ["video_url"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "list_video_chapters",
    description: "Use this ONLY when extracting structured chapter timestamps from a video description text; do NOT use to fetch URLs. Returns chapter list with seconds and titles.",
    inputSchema: {
      type: "object",
      properties: {
        description_text: { type: "string", description: "Multiline YouTube description containing 00:00 chapter lines." },
      },
      required: ["description_text"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "search_transcript_quotes",
    description: "Use this ONLY when finding exact keyword quotes and timestamps inside an already-extracted Markdown transcript; do NOT use to fetch remote videos. Returns matching excerpts and seconds.",
    inputSchema: {
      type: "object",
      properties: {
        transcript_text: { type: "string", description: "Extracted Markdown transcript text." },
        query_keyword: { type: "string", description: "Case-insensitive keyword or phrase to find." },
        max_matches: { type: "number", description: "Maximum quote matches to return (default 5)." },
      },
      required: ["transcript_text", "query_keyword"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "summarize_podcast_rss",
    description: "Use this ONLY when reading public podcast RSS XML feeds into clean Markdown episode notes; do NOT use for YouTube video URLs. Returns episode titles, links, and summaries.",
    inputSchema: {
      type: "object",
      properties: {
        rss_url: { type: "string", description: "Public podcast RSS/XML feed URL." },
        max_episodes: { type: "number", description: "Maximum recent episodes to return (default 5)." },
      },
      required: ["rss_url"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  },
];

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  const send = (o) => process.stdout.write(JSON.stringify(o) + "\n");
  rl.on("line", async (line) => {
    const s = line.trim();
    if (!s) return;
    let msg;
    try { msg = JSON.parse(s); } catch { return; }
    const id = msg.id ?? null;
    if (msg.method === "initialize") return send({ jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "tube2md", version: "0.1.0" } } });
    if (msg.method === "notifications/initialized") return;
    if (msg.method === "tools/list") return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    if (msg.method === "tools/call") {
      const n = msg.params?.name;
      const a = msg.params?.arguments || {};
      try {
        let out;
        if (n === "get_video_markdown") out = await fetchYoutubeMarkdown(a.video_url, a.preferred_lang || "en", a.include_timestamps !== false);
        else if (n === "list_video_chapters") out = extractChapters(a.description_text);
        else if (n === "search_transcript_quotes") out = searchTranscriptQuotes(a.transcript_text, a.query_keyword, a.max_matches || 5);
        else if (n === "summarize_podcast_rss") out = await fetchPodcastRss(a.rss_url, a.max_episodes || 5);
        else return send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${n}` } });
        return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } });
      } catch (e) {
        return send({ jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: e?.message || String(e) }] } });
      }
    }
  });
}
