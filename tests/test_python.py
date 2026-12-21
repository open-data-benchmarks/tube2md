import unittest
from tube2md.core import extract_chapters, merge_captions_to_markdown

class TestTube2Md(unittest.TestCase):
    def test_merge_and_chapters(self):
        vtt = "WEBVTT\n\n" + "\n\n".join(f"{i}\n00:00:{i*2:02d}.000 --> 00:00:{i*2+2:02d}.000\nuh line {i}" for i in range(1, 20))
        out = merge_captions_to_markdown(vtt)
        self.assertGreaterEqual(out["saved_pct"], 65.0)
        ch = extract_chapters("00:00 Start\n01:30 Deep Dive")
        self.assertEqual(ch["chapters"][1]["seconds"], 90)

if __name__ == "__main__":
    unittest.main()
