const root = document.documentElement;
const button = document.querySelector("#theme-button");

if (window.matchMedia("(prefers-color-scheme: light)").matches) {
  root.classList.add("alt");
}

button.addEventListener("click", () => {
  root.classList.toggle("alt");
});

document.querySelector("#year").textContent = new Date().getFullYear();

const langButton = document.querySelector("#lang-button");

langButton.addEventListener("click", () => {
  root.lang = root.lang === "en" ? "da" : "en";
  langButton.textContent = root.lang === "en" ? "Dansk" : "English";
});

const sizes = new ResizeObserver((entries) => {
  entries.forEach((entry) => {
    entry.target.style.setProperty("--scale", entry.contentRect.width / entry.target.querySelector("iframe").offsetWidth);
  });
});
document.querySelectorAll(".screen").forEach((screen) => sizes.observe(screen));

document.querySelectorAll(".device").forEach((deviceButton) => {
  deviceButton.addEventListener("click", () => {
    const isPhone = deviceButton.closest(".project").classList.toggle("phone");
    deviceButton.setAttribute("aria-pressed", isPhone);
    deviceButton.innerHTML = isPhone
      ? '<span lang="en">Show desktop version</span><span lang="da">Vis computerversion</span>'
      : '<span lang="en">Show phone version</span><span lang="da">Vis mobilversion</span>';
  });
});

const copyButton = document.querySelector("#copy-button");
const copyLabel = copyButton.innerHTML;

copyButton.addEventListener("click", async () => {
  const email = document.querySelector('a[href^="mailto:"]').textContent;
  try {
    await navigator.clipboard.writeText(email);
    copyButton.textContent = "✓ " + email;
  } catch {
    copyButton.textContent = email;
  }
  setTimeout(() => (copyButton.innerHTML = copyLabel), 2000);
});

const menuLinks = document.querySelectorAll('nav a[href^="#"]');
const watcher = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const link = document.querySelector(`nav a[href="#${entry.target.id}"]`);
      link?.classList.toggle("active", entry.isIntersecting);
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
menuLinks.forEach((link) => watcher.observe(document.querySelector(link.hash)));

const track = document.querySelector(".track");
const slides = [...track.children];
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");

const currentSlide = () => Math.round(track.scrollLeft / track.clientWidth);

function updateCarousel() {
  const i = currentSlide();
  document.querySelector("#count").textContent = `${i + 1} / ${slides.length}`;
  prev.disabled = i === 0;
  next.disabled = i === slides.length - 1;
  slides.forEach((slide, n) => (slide.inert = n !== i));
}
const goTo = (i) => track.scrollTo({ left: i * track.clientWidth });
track.style.scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
prev.addEventListener("click", () => goTo(currentSlide() - 1));
next.addEventListener("click", () => goTo(currentSlide() + 1));
track.addEventListener("scroll", updateCarousel);
updateCarousel();

const tabs = [...document.querySelectorAll(".tabs button")];
const filters = [...document.querySelectorAll(".filters button")];

function showTech(id) {
  tabs.forEach((tab) => tab.setAttribute("aria-pressed", tab.dataset.tech === id));
  document.querySelectorAll(".panel").forEach((panel) => (panel.hidden = panel.dataset.tech !== id));
}
tabs.forEach((tab) => tab.addEventListener("click", () => showTech(tab.dataset.tech)));

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const group = filter.dataset.filter;
    filters.forEach((f) => f.setAttribute("aria-pressed", f === filter));
    tabs.forEach((tab) => (tab.hidden = group !== "all" && tab.dataset.group !== group));
    showTech(tabs.find((tab) => !tab.hidden).dataset.tech);
  });
});

addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector(".progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
});

const answers = {
  about: {
    en: "Oliver Stapf\nSelf-taught developer in Denmark.\nLearned through online courses, videos and practice.",
    da: "Oliver Stapf\nSelvlært udvikler i Danmark.\nLært gennem onlinekurser, videoer og øvelse.",
  },
  projects: {
    en: "1. Sikker Havn Ergoterapi\n2. BrandPilot\n\nBoth built from scratch with Next.js.",
    da: "1. Sikker Havn Ergoterapi\n2. BrandPilot\n\nBegge bygget fra bunden med Next.js.",
  },
  skills: {
    en: "HTML  CSS  JavaScript  TypeScript\nReact  Next.js  Angular  Node.js\nTailwind CSS",
    da: "HTML  CSS  JavaScript  TypeScript\nReact  Next.js  Angular  Node.js\nTailwind CSS",
  },
  contact: {
    en: "email:  hamstapf@gmail.com\ngithub: github.com/stapf-lab",
    da: "e-mail: hamstapf@gmail.com\ngithub: github.com/stapf-lab",
  },
};
const output = document.querySelector(".term-out");
let typing;
let lastCommand = "about";

function run(command) {
  lastCommand = command;
  const text = `$ ${command}\n${answers[command][root.lang]}`;
  clearInterval(typing);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    output.textContent = text;
    return;
  }
  let length = 0;
  typing = setInterval(() => {
    output.textContent = text.slice(0, ++length);
    if (length >= text.length) clearInterval(typing);
  }, 18);
}
document.querySelectorAll(".term-cmds button").forEach((b) => b.addEventListener("click", () => run(b.dataset.cmd)));
langButton.addEventListener("click", () => run(lastCommand));
run("about");

const revealer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("shown");
    revealer.unobserve(entry.target);
  });
});
document.querySelectorAll("#projects, #details, #about, #stack, #contact").forEach((section) => {
  section.classList.add("reveal");
  revealer.observe(section);
});
