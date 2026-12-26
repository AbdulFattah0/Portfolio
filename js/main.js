const header = document.querySelector("header");
const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector("#navigation");
const links = [...nav.querySelectorAll("a")];
const sections = links.map((link) => document.querySelector(link.hash));

function setMenuOpen(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}

menu.hidden = false;
header.classList.add("enhanced");
menu.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  setMenuOpen(open);
  if (open) links[0].focus();
});

document.addEventListener("click", (event) => {
  if (nav.classList.contains("open") && !menu.contains(event.target)) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenuOpen(false);
    menu.focus();
  }
});
header.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenuOpen(false);
});
matchMedia("(max-width: 52rem)").addEventListener("change", () => setMenuOpen(false));

// Keep the current link in sync with scrolling, deep links and the short last section.
let currentLink = nav.querySelector("[aria-current]");
function syncNavigation() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const threshold = header.offsetHeight + window.innerHeight * 0.2;
  let index = sections.length - 1;
  while (!atEnd && index > 0 && sections[index].getBoundingClientRect().top > threshold) {
    index--;
  }
  if (currentLink === links[index]) return;
  currentLink.removeAttribute("aria-current");
  currentLink = links[index];
  currentLink.setAttribute("aria-current", "location");
}

window.addEventListener("scroll", syncNavigation, { passive: true });
window.addEventListener("resize", syncNavigation);
syncNavigation();

const theme = document.querySelector(".theme-toggle");
const root = document.documentElement;
theme.hidden = false;
theme.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
theme.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {
    // The toggle still works when the browser blocks storage.
  }
});

const filters = document.querySelector(".filters");
const projects = document.querySelectorAll(".project-list li");
const filterStatus = document.querySelector("#filter-status");
filters.hidden = false;
filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button");
  if (!selected) return;

  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === selected));
  }
  const language = selected.textContent.trim();
  let count = 0;
  for (const project of projects) {
    project.hidden = language !== "All" && project.dataset.language !== language;
    if (!project.hidden) count++;
  }
  filterStatus.textContent = `${count} projects shown`;
});

const form = document.querySelector("#contactForm");
const statusMessage = document.querySelector("#form-status");
const sendButton = form.querySelector("button");

form.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  statusMessage.textContent = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sendButton.disabled) return;
  for (const field of form.querySelectorAll("[required]")) {
    if (!field.value.trim()) {
      field.setCustomValidity("Please enter a value.");
      field.reportValidity();
      return;
    }
  }

  sendButton.disabled = true;
  statusMessage.textContent = "Sending…";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Message submission failed");
    form.reset();
    statusMessage.textContent = "Thanks! Your message was sent.";
  } catch {
    statusMessage.textContent = "I couldn’t confirm delivery. Please try again or email me directly.";
  } finally {
    clearTimeout(timer);
    sendButton.disabled = false;
  }
});
