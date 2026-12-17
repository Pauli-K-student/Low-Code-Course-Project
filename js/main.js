const projectGrid = document.querySelector("#project-grid");
const countLabel = document.querySelector("#archive-count");
const archiveStatus = document.querySelector("#archive-status");
const curatedProjects = window.projects;
let discoveredImages = [];
let activeCategory = "All";

function getProjects() {
  const imageProjects = discoveredImages.map((image, index) => ({
    title: image.title,
    category: "Art",
    type: "PORTFOLIO IMAGE",
    image: image.src,
    alt: image.title,
    href: image.src,
    number: String(curatedProjects.length + index + 1).padStart(2, "0"),
    size: "",
    note: "An image from the portfolio archive.",
    automaticImage: true
  }));
  return [...curatedProjects, ...imageProjects];
}

function updateFilterCounts(projects) {
  document.querySelectorAll(".filter-button").forEach((button) => {
    const count = button.querySelector("[data-filter-count]");
    const matchingProjects = button.dataset.filter === "All"
      ? projects.length
      : projects.filter((project) => project.category === button.dataset.filter).length;
    count.textContent = String(matchingProjects).padStart(2, "0");
  });
}

function renderProjects() {
  const allProjects = getProjects();
  const projects = allProjects.filter((project) => activeCategory === "All" || project.category === activeCategory);
  const fragment = document.createDocumentFragment();

  projects.forEach((project, index) => {
    const card = document.createElement("article");
    card.className = `project-card ${project.size}`;
    card.style.setProperty("--card-index", String(index));

    const link = document.createElement("a");
    link.className = "project-image-link";
    link.href = project.href;
    link.setAttribute("aria-label", `Explore ${project.title}`);

    const imageWrap = document.createElement("div");
    imageWrap.className = "project-image";
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = project.alt;
    image.loading = "lazy";
    if (project.automaticImage) {
      image.addEventListener("error", () => {
        discoveredImages = discoveredImages.filter((item) => item.src !== project.image);
        archiveStatus.textContent = "An image could not be loaded and was skipped.";
        renderProjects();
      }, { once: true });
    }

    const openIcon = document.createElement("span");
    openIcon.className = "image-open";
    openIcon.setAttribute("aria-hidden", "true");
    openIcon.textContent = "↗";
    const imageIndex = document.createElement("span");
    imageIndex.className = "image-index mono";
    imageIndex.textContent = `${project.number} / ${String(allProjects.length).padStart(2, "0")}`;
    imageWrap.append(image, openIcon, imageIndex);

    const details = document.createElement("div");
    details.className = "project-details";
    const detailsCopy = document.createElement("div");
    const type = document.createElement("p");
    type.className = "project-type mono";
    if (project.year) {
      const separator = document.createElement("span");
      separator.textContent = "·";
      type.append(project.type, " ", separator, ` ${project.year}`);
    } else {
      type.textContent = project.type;
    }
    const title = document.createElement("h3");
    title.textContent = project.title;
    detailsCopy.append(type, title);
    const arrow = document.createElement("span");
    arrow.className = "project-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    details.append(detailsCopy, arrow);

    link.append(imageWrap, details);
    if (project.note) {
      const note = document.createElement("p");
      note.className = "project-note";
      note.textContent = project.note;
      link.append(note);
    }
    card.append(link);
    fragment.append(card);
  });

  projectGrid.replaceChildren(fragment);
  updateFilterCounts(allProjects);
  countLabel.textContent = `SHOWING ${String(projects.length).padStart(2, "0")} / ${String(allProjects.length).padStart(2, "0")}`;
}

async function loadPortfolioImages() {
  try {
    const response = await fetch("data/portfolio-images.json");
    if (!response.ok) {
      throw new Error(`Image manifest request failed with status ${response.status}`);
    }

    const manifest = await response.json();
    if (!Array.isArray(manifest)) {
      throw new Error("Image manifest must contain an array");
    }

    discoveredImages = manifest.filter((image) =>
      image
      && typeof image.title === "string"
      && typeof image.src === "string"
      && image.src.startsWith("images/portfolio/")
      && /\.(jpe?g|png|webp|gif)$/i.test(image.src)
    );
    archiveStatus.textContent = discoveredImages.length
      ? `Automatically found ${discoveredImages.length} portfolio image${discoveredImages.length === 1 ? "" : "s"}.`
      : "No supported images found in images/portfolio/ yet.";
    renderProjects();
  } catch (error) {
    archiveStatus.textContent = "Portfolio images could not be loaded. Run the image build step, then refresh.";
    console.error("Could not load portfolio image manifest:", error);
  }
}

renderProjects();
loadPortfolioImages();

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-button.is-active")?.classList.remove("is-active");
    document.querySelector('.filter-button[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
    activeCategory = button.dataset.filter;
    renderProjects();
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  siteNav.classList.toggle("is-open", !expanded);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  });
});

const scrollMeter = document.querySelector(".scroll-meter span");
const updateScrollMeter = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  scrollMeter.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
};
window.addEventListener("scroll", updateScrollMeter, { passive: true });
updateScrollMeter();
