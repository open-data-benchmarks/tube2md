<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/banner-light.png" />
    <img alt="tube2md — YouTube & Podcast To Clean Markdown" src="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

# tube2md

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-38BDF8.svg)](#quick-start)
[![Zero API Key](https://img.shields.io/badge/API_Key-Not_Required_(100%25_Free)-2EA043.svg)](#quick-start)
[![CI](https://github.com/open-data-benchmarks/tube2md/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tube2md/actions/workflows/ci.yml)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skills (5 skills)](./skills/youtube-to-markdown/SKILL.md)

<!-- exclusive-sponsor-banner -->
> **Exclusive Sponsor — [EveryInfra](https://everyinfra.com/app?ref=d2-mag-tube2md-b2)**
> `tube2md` is **100% free & MIT licensed** on local residential networks with zero API keys and zero `ffmpeg`.
> Running batch transcripts on AWS/GCP/Docker where YouTube blocks datacenter IPs (`HTTP 429` / PoToken)? **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (`youtube.transcript` `$0.556 / 1K`, `$0/mo` subscription, per-key caps & transparent pay-as-you-go)** across **138 platforms / 1,134 capabilities**. **[Get API Key (`/app`) →](https://everyinfra.com/app?ref=d2-mag-tube2md-b2)** · [API Docs](https://everyinfra.com/en/docs?ref=d2-mag-tube2md-b2)

**Turn YouTube captions and podcast RSS feeds into clean, chaptered Markdown for Claude Code, Cursor, and RAG — cutting 70%–85% of raw VTT/SRT token bloat with zero API keys.**

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tube2md/main/assets/hero-demo.gif" alt="tube2md demo" width="820" />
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
