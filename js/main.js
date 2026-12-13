// ===== Data (edit these lists to update the site) =====
const publications = [
  { year: 2026, type: "conference", title: "Rule-Based Optimization of Parallel Data Processing in Multi-Tiered Storage Using Extended Petri Nets",
    venue: "International Conference on Electrical, Computer and Energy Technologies (ICECET 2026), Rome" },
  { year: 2025, type: "journal", title: "Efficient Online Scheduling of Data Transfers in Multi-Tiered Persistent Storage",
    venue: "Journal of Data Science and Intelligent Systems" },
  { year: 2024, type: "journal", title: "Optimization of Parallel Data Transfers in Multi-Tiered Persistent Storage",
    venue: "American Journal of Information Science and Technology" },
  { year: 2022, type: "conference", title: "Scheduling Parallel Data Transfers in Multi-tiered Persistent Storage",
    venue: "ACIIDS 2022, Springer, Communications in Computer and Information Science, vol. 1716",
    doi: "10.1007/978-981-19-8234-7_34" },
  { year: 2021, type: "conference", title: "Optimization Query Processing for Multi-tiered Persistent Storage",
    venue: "IEEE CCET 2021, Beijing", doi: "10.1109/CCET52649.2021.9544285" },
  { year: 2016, type: "conference", title: "Optimisation of Query Processing with Multilevel Storage",
    venue: "ACIIDS 2016, Springer, Lecture Notes in Computer Science, vol. 9622",
    doi: "10.1007/978-3-662-49390-8_67" },
];

const timeline = [
  { kind: "work", date: "2016 – Present", title: "Casual Academic / Tutor / Demonstrator", org: "University of Wollongong",
    desc: "Undergraduate and postgraduate teaching across programming, databases, big data, systems, and AI & cybersecurity. Guest lecturer on database performance tuning (2016)." },
  { kind: "research", date: "Jul 2020 – Sep 2024", title: "PhD in Computer Science", org: "University of Wollongong",
    desc: "Thesis: Maximize Efficiency of Data Transfer Scheduling in Multi-Tiered Storage. Optimisation methods for parallel data transfers and data-processing workloads." },
  { kind: "work", date: "2018 – 2021", title: "Business Owner", org: "Independent Retail, Wollongong",
    desc: "Ran independent retail businesses alongside casual teaching, building leadership, administration and customer service skills." },
  { kind: "education", date: "Aug 2017 – Jun 2018", title: "Professional Year Program", org: "Performance Education, Australia" },
  { kind: "research", date: "Feb 2015 – Dec 2016", title: "Master of Philosophy, Computer Science", org: "University of Wollongong",
    desc: "Thesis: Automated Performance Tuning of Database Systems." },
  { kind: "research", date: "Feb 2014 – Dec 2014", title: "Bachelor of Computer Science (Honours)", org: "University of Wollongong",
    desc: "Thesis: Automatic Schema Tuning." },
  { kind: "education", date: "Jul 2012 – Dec 2013", title: "Bachelor of Computer Science, Software Engineering", org: "University of Wollongong" },
  { kind: "work", date: "2010 – 2011", title: "System Engineer", org: "Netiquette Software Pte Ltd, Singapore",
    desc: "Troubleshooting and support for web-based accounting, inventory and payroll software; customer demonstrations and training." },
  { kind: "education", date: "Oct 2006 – Oct 2009", title: "Diploma in Mobile and Wireless Computing", org: "Temasek Polytechnic, Singapore" },
];

// ===== Helpers =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const root = document.documentElement;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ===== Theme (light / dark) =====
const themeBtn = $(".theme-toggle");
const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(savedTheme || (prefersDark ? "dark" : "light"));
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
}
themeBtn.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  localStorage.setItem("theme", next);
});

// ===== Palette picker (preview only) =====
const palBtns = $$("[data-palette-btn]");
function setPalette(name) {
  root.dataset.palette = name;
  palBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.paletteBtn === name));
  localStorage.setItem("palette", name);
}
palBtns.forEach((b) => b.addEventListener("click", () => setPalette(b.dataset.paletteBtn)));
const savedPalette = localStorage.getItem("palette");
if (palBtns.length && savedPalette) setPalette(savedPalette);

// ===== Audience switch (academic / industry) =====
const cvLinks = {
  academic: "assets/docs/Nan_Noon_Noon_Academic_CV.pdf",
  industry: "assets/docs/Nan_Noon_Noon_Resume.pdf",
};
const tabs = $$("[data-set-audience]");
function setAudience(a, focus = false) {
  root.dataset.audience = a;
  tabs.forEach((tab) => {
    const on = tab.dataset.setAudience === a;
    tab.setAttribute("aria-selected", on);
    tab.tabIndex = on ? 0 : -1;
    $("#" + tab.getAttribute("aria-controls")).hidden = !on;
    if (on && focus) tab.focus();
  });
  $$("[data-cv]").forEach((l) => {
    l.href = cvLinks[a];
    l.textContent = a === "academic" ? "Download CV" : "Download Résumé";
  });
}
tabs.forEach((tab) => {
  tab.addEventListener("click", () => setAudience(tab.dataset.setAudience));
  tab.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      setAudience(next.dataset.setAudience, true);
    }
  });
});
// Share a view directly: index.html?view=industry
const view = new URLSearchParams(location.search).get("view");
if (view === "industry" || view === "academic") setAudience(view);

// ===== Publications with filters =====
const pubList = $("#pub-list");
const yearSel = $("#pub-year");
let pubType = "all";
[...new Set(publications.map((p) => p.year))].sort((a, b) => b - a)
  .forEach((y) => yearSel.insertAdjacentHTML("beforeend", `<option value="${y}">${y}</option>`));

function renderPubs() {
  const year = yearSel.value;
  const items = publications
    .filter((p) => (pubType === "all" || p.type === pubType) && (year === "all" || String(p.year) === year))
    .sort((a, b) => b.year - a.year);
  pubList.innerHTML = items.length
    ? items.map((p) => `
      <li class="pub">
        <span class="pub-year">${p.year}</span>
        <div>
          <p class="pub-title">${esc(p.title)}</p>
          <p class="pub-venue">${esc(p.venue)}</p>
          ${p.doi ? `<a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">doi:${esc(p.doi)}</a>` : ""}
        </div>
        <span class="pub-type ${p.type}">${p.type}</span>
      </li>`).join("")
    : `<li class="empty">No publications match this filter.</li>`;
}
$$(".filter").forEach((btn) => btn.addEventListener("click", () => {
  pubType = btn.dataset.filter;
  $$(".filter").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", b === btn); });
  renderPubs();
}));
yearSel.addEventListener("change", renderPubs);
renderPubs();

// ===== Timeline with filters =====
const tlEl = $("#timeline");
function renderTimeline(kind = "all") {
  tlEl.innerHTML = timeline
    .filter((t) => kind === "all" || t.kind === kind || (kind === "education" && t.kind === "research" && /Bachelor|Master|PhD/.test(t.title)))
    .map((t) => `
      <li class="tl-item" data-kind="${t.kind}">
        <span class="tl-date">${esc(t.date)}</span>
        <p class="tl-title">${esc(t.title)}</p>
        <span class="tl-org">${esc(t.org)}</span>
        ${t.desc ? `<p class="tl-desc">${esc(t.desc)}</p>` : ""}
      </li>`).join("");
}
$$(".tl-filter").forEach((btn) => btn.addEventListener("click", () => {
  $$(".tl-filter").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", b === btn); });
  renderTimeline(btn.dataset.tl);
}));
renderTimeline();

// ===== Mobile nav =====
const navToggle = $(".nav-toggle");
const navLinks = $("#nav-links");
navToggle.addEventListener("click", () => {
  const open = navToggle.getAttribute("aria-expanded") !== "true";
  navToggle.setAttribute("aria-expanded", open);
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  navLinks.classList.toggle("open", open);
});
$$("a", navLinks).forEach((a) => a.addEventListener("click", () => {
  navToggle.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("open");
}));

// ===== Header border + active nav link + scroll reveal =====
const header = $(".site-header");
window.addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 10), { passive: true });

const navMap = new Map($$("a", navLinks).map((a) => [a.getAttribute("href").slice(1), a]));
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.target.classList.contains("reveal")) {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      return;
    }
    if (e.isIntersecting) {
      navMap.forEach((a) => a.classList.remove("active"));
      navMap.get(e.target.id)?.classList.add("active");
    }
  });
}, { rootMargin: "-30% 0px -60% 0px" });
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); revealIO.unobserve(e.target); } });
}, { threshold: 0.12 });
$$(".reveal").forEach((el) => revealIO.observe(el));
navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });

$("#year").textContent = new Date().getFullYear();
