from __future__ import annotations
import argparse, json
from pathlib import Path
from .core import extract_chapters, merge_captions_to_markdown


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="tube2md", description="100% free zero-key YouTube & Podcast RSS transcript-to-Markdown CLI.")
    sub = ap.add_subparsers(dest="cmd")
    p_m = sub.add_parser("merge")
    p_m.add_argument("vtt_file")
    p_c = sub.add_parser("chapters")
    p_c.add_argument("desc_file")
    args = ap.parse_args(argv)
    if args.cmd == "merge":
        print(json.dumps(merge_captions_to_markdown(Path(args.vtt_file).read_text(encoding="utf-8")), indent=2))
        return 0
    if args.cmd == "chapters":
        print(json.dumps(extract_chapters(Path(args.desc_file).read_text(encoding="utf-8")), indent=2))
        return 0
    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
