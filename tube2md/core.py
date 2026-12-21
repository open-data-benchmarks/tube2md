from __future__ import annotations
import re
from typing import Any


def est_tokens(s: str) -> int:
    return max(1, (len(s or "") + 3) // 4)


def merge_captions_to_markdown(raw_vtt: str, include_timestamps: bool = True, window_seconds: int = 30) -> dict[str, Any]:
    raw_tok = est_tokens(raw_vtt)
    cues: list[tuple[int, str]] = []
    cur_ts = 0
    for line in (raw_vtt or "").splitlines():
        s = line.strip()
        if not s or s == "WEBVTT" or s.isdigit():
            continue
        m = re.match(r"^(\d{1,2}:)?(\d{2}):(\d{2})[.,]\d+", s)
        if m:
            h = int(m.group(1)[:-1]) if m.group(1) else 0
            cur_ts = h * 3600 + int(m.group(2)) * 60 + int(m.group(3))
            continue
        clean = re.sub(r"\s+", " ", re.sub(r"\b(um+|uh+|you know)\b", "", re.sub(r"<[^>]+>", "", s), flags=re.I)).strip()
        if clean:
            cues.append((cur_ts, clean))
    paras: list[str] = []
    bucket: list[str] = []
    bstart = cues[0][0] if cues else 0
    for ts, txt in cues:
        if ts - bstart >= window_seconds and bucket:
            prefix = f"[{bstart // 60:02d}:{bstart % 60:02d}] " if include_timestamps else ""
            paras.append(prefix + " ".join(bucket))
            bucket, bstart = [], ts
        if not bucket or bucket[-1] != txt:
            bucket.append(txt)
    if bucket:
        prefix = f"[{bstart // 60:02d}:{bstart % 60:02d}] " if include_timestamps else ""
        paras.append(prefix + " ".join(bucket))
    md = "\n\n".join(paras)
    clean_tok = est_tokens(md)
    return {"raw_tokens": raw_tok, "clean_tokens": clean_tok, "saved_pct": round(max(0.0, 1 - clean_tok / raw_tok) * 100, 1), "paragraph_count": len(paras), "markdown": md}


def extract_chapters(description_text: str) -> dict[str, Any]:
    chapters = []
    for line in (description_text or "").splitlines():
        m = re.match(r"^(\d{1,2}:\d{2}(?::\d{2})?)\s+[-–]?\s*(.+)$", line.strip())
        if m:
            parts = [int(x) for x in m.group(1).split(":")]
            sec = parts[0] * 3600 + parts[1] * 60 + parts[2] if len(parts) == 3 else parts[0] * 60 + parts[1]
            chapters.append({"timestamp": m.group(1), "seconds": sec, "title": m.group(2).strip()})
    return {"count": len(chapters), "chapters": chapters}
