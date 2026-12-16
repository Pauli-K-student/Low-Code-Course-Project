const projectGrid = document.querySelector("#project-grid");
const countLabel = document.querySelector("#archive-count");
const projectTotal = String(window.projects.length).padStart(2, "0");

document.querySelectorAll(".filter-button").forEach((button) => {
  const count = button.querySelector("[data-filter-count]");
  const matchingProjects = button.dataset.filter === "All"
    ? window.projects.length
    : window.projects.filter((project) => project.category === button.dataset.filter).length;
  count.textContent = String(matchingProjects).padStart(2, "0");
});

function renderProjects(category = "All") {
  const projects = window.projects.filter((project) => category === "All" || project.category === category);
  projectGrid.innerHTML = projects.map((project) => `
    <article class="project-card ${project.size}" style="--card-index:${Number(project.number) - 1}">
      <a class="project-image-link" href="${project.href}" aria-label="Explore ${project.title}">
        <div class="project-image">
          <img src="${project.image}" alt="${project.alt}" loading="lazy" />
          <span class="image-open" aria-hidden="true">↗</span>
          <span class="image-index mono">${project.number} / ${projectTotal}</span>
        </div>
        <div class="project-details">
          <div><p class="project-type mono">${project.type} <span>·</span> ${project.year}</p><h3>${project.title}</h3></div>
          <span class="project-arrow" aria-hidden="true">↗</span>
        </div>
        <p class="project-note">${project.note}</p>
      </a>
    </article>
  `).join("");
  countLabel.textContent = `SHOWING ${String(projects.length).padStart(2, "0")} / ${projectTotal}`;
}

renderProjects();

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-button.is-active")?.classList.remove("is-active");
    document.querySelector('.filter-button[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
    renderProjects(button.dataset.filter);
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
