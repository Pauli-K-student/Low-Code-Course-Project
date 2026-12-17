const artGrid = document.querySelector("#art-grid");
const artStatus = document.querySelector("#art-status");

function renderArtworks(artworks) {
  const fragment = document.createDocumentFragment();

  artworks.forEach((artwork) => {
    const card = document.createElement("article");
    card.className = "artwork-card";

    const link = document.createElement("a");
    link.className = "artwork-link";
    link.href = artwork.src;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.setAttribute("aria-label", `View ${artwork.title}`);

    const image = document.createElement("img");
    image.src = artwork.src;
    image.alt = artwork.title;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      card.remove();
      const remaining = artGrid.querySelectorAll(".artwork-card").length;
      artStatus.textContent = remaining
        ? `Showing ${remaining} artwork${remaining === 1 ? "" : "s"}. A missing image was skipped.`
        : "No available artwork could be loaded.";
    }, { once: true });

    const title = document.createElement("h2");
    title.className = "artwork-title";
    title.textContent = artwork.title;
    link.append(image, title);
    card.append(link);
    fragment.append(card);
  });

  artGrid.replaceChildren(fragment);
  artStatus.textContent = artworks.length
    ? `${artworks.length} artwork${artworks.length === 1 ? "" : "s"}`
    : "No artwork found yet. Add image files to images/portfolio/ and rebuild.";
}

async function loadArtworks() {
  try {
    const response = await fetch("data/portfolio-images.json");
    if (!response.ok) {
      throw new Error(`Image manifest request failed with status ${response.status}`);
    }

    const manifest = await response.json();
    if (!Array.isArray(manifest)) {
      throw new Error("Image manifest must contain an array");
    }

    const artworks = manifest.filter((artwork) =>
      artwork
      && typeof artwork.title === "string"
      && typeof artwork.src === "string"
      && artwork.src.startsWith("images/portfolio/")
      && /\.(jpe?g|png|webp|gif)$/i.test(artwork.src)
    );
    renderArtworks(artworks);
  } catch (error) {
    artStatus.textContent = "Artwork could not be loaded. Rebuild the portfolio image manifest, then refresh.";
    console.error("Could not load artwork manifest:", error);
  }
}

loadArtworks();
