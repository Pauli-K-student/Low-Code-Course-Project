# Rowan Vale — Creative Archive

A responsive, dependency-free portfolio for an independent creative practice. The site is plain HTML, CSS, and JavaScript so it can be hosted on any static web host.

## Run locally

Generate the image manifest and serve this folder with any static file server, for example:

```sh
python3 scripts/build-gallery.py
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Updating the archive

- Add or edit archive cards in `js/projects.js`. Each entry includes its category, image, alt text, year, description, and project-page URL.
- Project pages are standalone HTML files in `projects/`. Duplicate a page to add a new detail page, then point its `href` from `js/projects.js` to the new file.
- Replace the example images with your own image URLs or local assets. Keep descriptive alt text for meaningful images.
- Replace the sample audio and video embed with your own media. The pages use native audio controls and a standard iframe embed, so external hosting can be swapped in without a build step.
- Replace the sample social URLs and fill the reserved email space in `index.html`.

## Automatic portfolio images

Put artwork files in `images/portfolio/`. The gallery automatically includes JPG, JPEG, PNG, WebP, and GIF files; filenames become the displayed titles. Unsupported files are ignored. Images load lazily, and files that are missing or fail to load are skipped.

After adding, replacing, or removing artwork, regenerate the image list and refresh the site:

```sh
python3 scripts/build-gallery.py
```

The scanner updates `data/portfolio-images.json` from the folder contents; you never need to edit the gallery's HTML, JavaScript, or a filename list. Run the command before deploying a static-site update. For local preview, serve the repository root as described above so the browser can fetch the generated manifest.

The site uses Google Fonts and example photographs hosted by Unsplash; replace these with self-hosted assets if you need a fully offline or third-party-independent site.
