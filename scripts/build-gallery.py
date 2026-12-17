#!/usr/bin/env python3
import json
from pathlib import Path
from urllib.parse import quote


ROOT = Path(__file__).resolve().parent.parent
IMAGE_DIR = ROOT / "images" / "portfolio"
MANIFEST_PATH = ROOT / "data" / "portfolio-images.json"
SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def image_title(filename):
    title = Path(filename).stem.replace("_", " ").replace("-", " ").strip()
    return title or "Untitled image"


def main():
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    images = [
        {
            "title": image_title(path.name),
            "src": f"images/portfolio/{quote(path.name)}",
        }
        for path in sorted(IMAGE_DIR.iterdir(), key=lambda item: (item.name.casefold(), item.name))
        if path.is_file()
        and not path.is_symlink()
        and path.suffix.casefold() in SUPPORTED_EXTENSIONS
    ]

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(f"{json.dumps(images, indent=2)}\n", encoding="utf-8")
    print(f"Found {len(images)} supported image(s); wrote {MANIFEST_PATH.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
