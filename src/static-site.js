const root = document.documentElement;

// Keep local previews and unpublished placeholder pages out of production analytics.
if (
  location.protocol === "https:" &&
  ["anantindustry.in", "www.anantindustry.in"].includes(location.hostname) &&
  document.querySelector('link[rel="canonical"]')
) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const tagManager = document.createElement("script");
  tagManager.async = true;
  tagManager.src = "https://www.googletagmanager.com/gtm.js?id=GTM-W9PKKBNF";
  document.head.append(tagManager);
}

const siteHeader = document.querySelector("header.nav");

if (siteHeader) {
  const updateHeaderHeight = () => {
    root.style.setProperty("--site-header-height", `${siteHeader.offsetHeight}px`);
  };
  updateHeaderHeight();
  if ("ResizeObserver" in window) {
    new ResizeObserver(updateHeaderHeight).observe(siteHeader);
  } else {
    window.addEventListener("resize", updateHeaderHeight);
  }
}

const productsLink = siteHeader?.querySelector('nav a[href$="#products"]');
if (productsLink) {
  const products = [
    ["metal-decking-sheet", "Metal decking sheets"],
    ["cable-tray", "Cable trays"],
    ["c-z-purlins", "C and Z purlins"],
    ["linear-profile-sheets", "Linear profile sheets"],
    ["color-coated-coils", "Colour coated coils"],
    ["roofing-sheet-accessories", "Roofing sheet accessories"],
    ["galvanized-corrugated-sheets", "Galvanized corrugated sheets"],
    ["color-profile-sheets", "Colour profile sheets"],
    ["turbo-fans", "Turbo fans"],
  ];
  const dropdown = document.createElement("details");
  dropdown.className = "nav-products";
  const trigger = document.createElement("summary");
  trigger.textContent = productsLink.textContent.trim();
  const list = document.createElement("ul");
  list.className = "nav-products-list";
  const home = new URL(productsLink.href);
  const productBase = new URL("products/", home);
  const pagePath = location.pathname.replace(/(?:\/index\.html)?\/?$/, "");

  for (const [href, label] of [
    [home.href, "View all products"],
    ...products.map(([slug, name]) => [new URL(slug, productBase).href, name]),
  ]) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    if (!link.hash && new URL(href).pathname === pagePath) link.setAttribute("aria-current", "page");
    item.append(link);
    list.append(item);
  }

  dropdown.append(trigger, list);
  productsLink.replaceWith(dropdown);
  list.addEventListener("click", (event) => {
    if (event.target.closest("a")) dropdown.open = false;
  });
  document.addEventListener("pointerdown", (event) => {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });
  dropdown.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) dropdown.open = false;
  });
  dropdown.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !dropdown.open) return;
    event.preventDefault();
    trigger.focus();
    dropdown.open = false;
  });
}

// Opening index.html directly has no server to resolve clean product URLs.
if (location.protocol === "file:") {
  for (const link of document.querySelectorAll("a[href]")) {
    const url = new URL(link.getAttribute("href"), location.href);
    if (url.protocol === "file:" && /\/products\/[a-z0-9-]+$/.test(url.pathname)) {
      url.pathname += "/index.html";
      link.href = url.href;
    }
  }
}

const prefersLight = matchMedia("(prefers-color-scheme: light)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const themeButtons = [...document.querySelectorAll("[data-set-theme]")];
let savedTheme;
try {
  savedTheme = localStorage.getItem("anant-theme");
} catch {
  // Theme switching still works when storage is unavailable.
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  for (const button of themeButtons) {
    const selected = button.dataset.setTheme === theme;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
}

applyTheme(
  savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : prefersLight.matches ? "light" : "dark",
);
for (const button of themeButtons) {
  button.addEventListener("click", () => {
    applyTheme(button.dataset.setTheme);
    try {
      localStorage.setItem("anant-theme", button.dataset.setTheme);
    } catch {
      // The current page keeps its selected theme.
    }
  });
}

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const targets = document.querySelectorAll(".pd-reveal, .product-card, .application-card");
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        if (target.classList.contains("reveal-pending")) {
          target.classList.replace("reveal-pending", "reveal-enter");
          target.addEventListener("animationend", () => target.classList.remove("reveal-enter"), {
            once: true,
          });
        }
        observer.unobserve(target);
      }
    }
  });
  for (const target of targets) {
    if (target.getBoundingClientRect().top > innerHeight) target.classList.add("reveal-pending");
    observer.observe(target);
  }
}

for (const button of document.querySelectorAll("[data-scroll-target]")) {
  const rail = document.getElementById(button.getAttribute("aria-controls"));
  if (!rail) continue;
  button.addEventListener("click", () => {
    const [first, second] = rail.children;
    if (!second) return;
    const step = second.offsetLeft - first.offsetLeft;
    rail.scrollBy({
      left: Number(button.dataset.direction) * step,
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  });
}

for (const group of document.querySelectorAll(".pd-feature-tabs")) {
  const buttons = [...group.querySelectorAll("[data-feature]")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const item of buttons) {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-expanded", String(selected));
        document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
      }
    });
  }
}

for (const year of document.querySelectorAll("[data-year]")) {
  year.textContent = new Date().getFullYear();
}

// Replace each fallback with an official profile URL in the corresponding `profile` field.
const socialProfiles = [
  { name: "Instagram", profile: "", fallback: "https://www.instagram.com/", icon: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.25"/>' },
  { name: "Facebook", profile: "", fallback: "https://www.facebook.com/", icon: '<path d="M14 21v-8h2.8l.5-3H14V8c0-.9.3-1.5 1.6-1.5H17V4a18 18 0 0 0-2.3-.2c-2.5 0-4.2 1.5-4.2 4.3V10H8v3h2.5v8z"/>' },
  { name: "LinkedIn", profile: "", fallback: "https://www.linkedin.com/", icon: '<circle cx="5.5" cy="5.5" r="2"/><path d="M4 9h3v11H4zm6 0h3v1.5c.7-1.1 1.8-1.8 3.4-1.8 2.4 0 3.6 1.5 3.6 4.3v7h-3v-6.3c0-1.5-.6-2.3-1.8-2.3-1.3 0-2.2.9-2.2 2.5V20h-3z"/>' },
  { name: "YouTube", profile: "", fallback: "https://www.youtube.com/", icon: '<path fill-rule="evenodd" d="M21.7 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.9.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.3 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.9.4 7.9.4s6.3 0 7.9-.4a2.5 2.5 0 0 0 1.8-1.8c.3-1.6.3-4.8.3-4.8s0-3.2-.3-4.8ZM10 9v6l5-3z"/>' },
];

const footerBrand = document.querySelector(".footer-brand");
if (footerBrand) {
  const social = document.createElement("nav");
  social.className = "footer-social";
  social.setAttribute("aria-labelledby", "footer-social-title");
  const title = document.createElement("h4");
  title.id = "footer-social-title";
  title.textContent = "Follow us";
  const links = document.createElement("div");
  links.className = "footer-social-links";
  for (const { name, profile, fallback, icon } of socialProfiles) {
    const link = document.createElement("a");
    link.href = profile || fallback;
    link.setAttribute("aria-label", profile ? `Anant Industries on ${name}` : `${name} homepage (placeholder)`);
    link.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg>`;
    links.append(link);
  }
  social.append(title, links);
  if (socialProfiles.some(({ profile }) => !profile)) {
    const note = document.createElement("p");
    note.textContent = "Official profiles coming soon.";
    social.append(note);
  }
  footerBrand.append(social);
}

for (const image of document.images) {
  const showFallback = () => {
    const fallback = document.createElement("span");
    fallback.className = "image-fallback";
    fallback.textContent = image.alt ? `${image.alt} — image unavailable` : "Image unavailable";
    image.replaceWith(fallback);
  };
  if (image.complete && !image.naturalWidth) showFallback();
  else image.addEventListener("error", showFallback, { once: true });
}
