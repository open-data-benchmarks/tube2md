#!/usr/bin/env node
import fs from "node:fs";
import { fetchYoutubeMarkdown, mergeCaptionsToMarkdown, fetchPodcastRss } from "../src/core.mjs";
import { startMcpServer } from "../src/mcp.mjs";

const args = process.argv.slice(2);
const cmd = args[0];
if (!cmd || cmd === "--help" || cmd === "-h") {
  console.log("tube2md v0.1.0 — Zero-Key YouTube & Podcast RSS Transcript to Clean Markdown\nUsage: tube2md get <youtube-url> | tube2md merge <file.vtt> | tube2md podcast <rss-url> | tube2md mcp");
  process.exit(0);
}
if (cmd === "mcp") startMcpServer();
else if (cmd === "get") console.log(JSON.stringify(await fetchYoutubeMarkdown(args[1]), null, 2));
else if (cmd === "merge") console.log(JSON.stringify(mergeCaptionsToMarkdown(fs.readFileSync(args[1], "utf-8")), null, 2));
else if (cmd === "podcast") console.log(JSON.stringify(await fetchPodcastRss(args[1]), null, 2));
else { console.error("Unknown command:", cmd); process.exit(1); }
