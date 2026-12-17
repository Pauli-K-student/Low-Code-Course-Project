# Rowan Vale — Creative Portfolio

A responsive, dependency-free portfolio built with plain HTML, CSS, and JavaScript. Home, art, and music have separate pages. Art and audio are discovered independently from their own folders and generated manifests.

## Run locally

Build both manifests and serve the repository root:

```sh
python3 scripts/build-gallery.py
python3 scripts/build-audio-gallery.py
python3 -m http.server 8000
```

Visit `http://localhost:8000`. The site uses `fetch`, so use a local server rather than opening the HTML files directly.

## Add or update portfolio work

- **Artwork:** add, replace, or remove JPG, JPEG, PNG, WebP, or GIF files in `images/portfolio/`.
- **Music and audio:** add, replace, or remove MP3, WAV, OGG, M4A, or FLAC files in `audio/portfolio/`. FLAC playback depends on browser support.
- Rebuild the relevant manifest after changing files: run `python3 scripts/build-gallery.py` for artwork or `python3 scripts/build-audio-gallery.py` for audio.
- Refresh the page or deploy the changed files and generated manifest. Filenames supply the default gallery titles; no code or filename list needs editing.

The art and audio manifests are separate: `data/portfolio-images.json` and `data/audio-files.json`. Audio playback is user-initiated, uses a single player so only one track plays at a time, and includes seek and volume controls. Unsupported audio formats and missing files are reported without preventing other tracks from appearing.
