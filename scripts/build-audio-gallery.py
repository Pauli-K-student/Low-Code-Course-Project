#!/usr/bin/env python3
import json
from pathlib import Path
from urllib.parse import quote


ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "audio" / "portfolio"
MANIFEST_PATH = ROOT / "data" / "audio-files.json"
AUDIO_TYPES = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".m4a": "audio/mp4",
    ".flac": "audio/flac",
}


def track_title(filename):
    title = Path(filename).stem.replace("_", " ").replace("-", " ").strip()
    return title or "Untitled track"


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    tracks = [
        {
            "title": track_title(path.name),
            "src": f"audio/portfolio/{quote(path.name)}",
            "type": AUDIO_TYPES[path.suffix.casefold()],
        }
        for path in sorted(AUDIO_DIR.iterdir(), key=lambda item: (item.name.casefold(), item.name))
        if path.is_file()
        and not path.is_symlink()
        and path.suffix.casefold() in AUDIO_TYPES
    ]

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(f"{json.dumps(tracks, indent=2)}\n", encoding="utf-8")
    print(f"Found {len(tracks)} supported audio file(s); wrote {MANIFEST_PATH.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
