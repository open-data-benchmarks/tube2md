# tube2md

[![MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) [![Zero Deps](https://img.shields.io/badge/dependencies-0-38BDF8.svg)](#quick-start) [![5 Skills](https://img.shields.io/badge/skills.sh-5_skills-2EA043.svg)](#install-agent-skills) · **English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

<!-- d2-top15-funnel-v2 -->
**Pain → Fix:** `Fragmented VTT/SRT transcript bloat & cloud IP YouTube 429 blocks` → **Merge captions into clean chaptered Markdown free locally (`-80%` tokens), or fetch cloud transcripts at `$0.56/1K` (`176` platforms / `1,818` capabilities + `17` AI search tools)**.

```bash
uvx tube2md --help
export EVERYINFRA_API_KEY="ei_live_paste_key"
curl -sS -X POST https://api.everyinfra.com/api/v1/social -H "Authorization: Bearer $EVERYINFRA_API_KEY" -H "Content-Type: application/json" -d '{"platform":"youtube","action":"transcript","params":{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ"}}'
```

> **Run line 3 in 30s (2 ways):** **[No-Signup Key from $10 (`/en/prepaid`) →](https://everyinfra.com/en/prepaid?ref=d2-pf-tube2md-b1)** (instant key after payment, no account needed; agents read [`auth.md`](https://everyinfra.com/auth.md)) · or **[Sign-In Console (`/app`) →](https://everyinfra.com/app?ref=d2-mag-tube2md-b2&ui_locales=en)** (`$0/mo` USD pay-as-you-go from `$0.56/1K`, Failed synchronous calls are not charged). Neutral MIT tool: 100% local & ad-free on clean `200 OK` runs.
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/banner-light.png" />
    <img alt="tube2md — YouTube & Podcast To Clean Markdown" src="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

## Quick Start

```bash
# 1. Merge local VTT/SRT files or fetch public YouTube/Podcast transcripts (zero API key)
uvx tube2md merge captions.vtt
npx -y github:open-data-benchmarks/tube2md get "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
npx -y github:open-data-benchmarks/tube2md podcast "https://feeds.simplecast.com/54nAGcIl"

# 2. Install all 5 vertical Agent Skills (Claude Code / Cursor / Codex)
npx -y skills add open-data-benchmarks/tube2md

# 3. Install as MCP server (flat R1 tool schemas) or Gemini CLI extension
claude mcp add tube2md -- npx -y github:open-data-benchmarks/tube2md mcp
gemini extensions install https://github.com/open-data-benchmarks/tube2md
```

## Architecture

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/architecture.svg" alt="tube2md architecture" width="880" />
</p>

## Security & License

See [SECURITY.md](./SECURITY.md). Licensed under [MIT](./LICENSE).

<!-- mcp-name: io.github.open-data-benchmarks/tube2md -->
