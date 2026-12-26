/* ============================================================================
 * CS508 Minor Project — Shared Navigation & Print Helper (shared-nav.js)
 * Works seamlessly on Live Server, GitHub Pages, and Vite preview builds.
 * ============================================================================ */

(function () {
  "use strict";

  function initActiveNav() {
    const file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll("[data-page-link]").forEach((link) => {
      const target = (link.getAttribute("data-page-link") || "").toLowerCase();
      if (target === file) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function initBackLinks() {
    // On root Vite preview ("/project-report.html"), route back to "/" cleanly
    // Inside standalone folder ("/spotify-clone-cs508/project-report.html"), keep "./index.html"
    const path = window.location.pathname;
    const isRootLevel = path.split("/").filter(Boolean).length <= 1;
    document.querySelectorAll("[data-back-home]").forEach((link) => {
      if (isRootLevel && window.location.protocol.startsWith("http")) {
        link.setAttribute("href", "./index.html");
      }
    });
  }

  let toastTimer = null;

  function showToast(message) {
    let el = document.getElementById("csToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "csToast";
      el.className = "cs-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  function buildReportMarkdown() {
    return [
      "# Spotify Clone — Web Music Player",
      "",
      "**Subject:** CS508 (Minor Project — Practical)",
      "**Submitted By:** Pradeep Kumar (Enrollment No.: 0904CS241083)",
      "**Program:** B.Tech Computer Science & Engineering (5th Semester)",
      "**Academic Session:** 2026–2027",
      "**Institution:** SRCEM Banmore (RGPV)",
      "**Project Guide:** Prof. Preeti Jain (Asst. Professor)",
      "",
      "---",
      "",
      "## 1. Cover Page",
      "- **Project Title:** Spotify Clone — Web Music Player",
      "- **Tech Stack:** HTML5, CSS3, ES6 Vanilla JavaScript, localStorage, Web Audio API, optional Node.js Proxy",
      "- **Student / Developer:** Pradeep Kumar (0904CS241083)",
      "- **Program & Semester:** B.Tech Computer Science & Engineering (5th Semester), Session 2026–2027",
      "- **Institution:** SRCEM Banmore (RGPV)",
      "- **Project Guide:** Prof. Preeti Jain (Asst. Professor)",
      "- **Subject:** CS508 (Minor Project — Practical)",
      "",
      "## 2. Project Declaration",
      'I, Pradeep Kumar (Enrollment No. 0904CS241083), a student of B.Tech Computer Science & Engineering (5th Semester) at SRCEM Banmore (RGPV), hereby declare that the minor project report titled "Spotify Clone — Web Music Player" submitted for CS508 (Minor Project — Practical) during the Academic Session 2026–2027 is my original work carried out under the guidance of Prof. Preeti Jain (Asst. Professor).',
      "",
      "- **Date:** December 21, 2026",
      "- **Place:** SRCEM Banmore (RGPV)",
      "",
      "## 3. Acknowledgement",
      "I sincerely thank Prof. Preeti Jain (Asst. Professor), Department of Computer Science & Engineering, SRCEM Banmore (RGPV), for her continuous guidance and timely reviews throughout this CS508 Minor Project. I also thank the CSE faculty, laboratory staff, and peers for their encouragement and support.",
      "",
      "## 4. Abstract",
      "The Spotify Clone — Web Music Player is a responsive, multi-view Single-Page Application (SPA) built using semantic HTML5, modern CSS3, and modular ES6 JavaScript. It delivers a dark three-pane desktop interface (Library sidebar, 9-route center stage, and dynamic Right Now Playing inspector) above a persistent bottom playback bar. Custom playlists persist offline in browser localStorage, and a built-in Web Audio API triangle-wave synthesizer ensures uninterrupted seekable playback offline during viva demonstrations. An optional Node.js Client Credentials proxy (server.js) supports live Spotify Web API search without exposing secrets in client code.",
      "",
      "## 5. Table of Contents",
      "1. Cover Page — Page 1",
      "2. Project Declaration — Page 2",
      "3. Acknowledgement — Page 3",
      "4. Abstract — Page 4",
      "5. Table of Contents — Page 5",
      "6. List of Screenshots (5 Unique Views) — Pages 6–8",
      "7. List of Tables — Pages 9–10",
      "8. Main Modules Codes Summary & Structure — Pages 11–50",
      "9. Thanking Note — Page 51",
      "",
      "## 6. List of Screenshots (5 Unique Views — Duplicates Excluded)",
      "| Fig. No. | Caption / UI State | File Name | Viva Note |",
      "| --- | --- | --- | --- |",
      "| Fig. 6.1 | Home View (Top Nav, Search Bar, Library Sidebar, Trending Songs) | Screenshot 2026-12-21 204714.jpg | 3-pane desktop dark shell and search pill |",
      "| Fig. 6.2 | Popular Artists Grid & Albums Section | Screenshot 2026-12-21 204737.jpg | Circular artist cards opening detail views |",
      "| Fig. 6.3 | Featured Charts (Top Songs Global/India, Top 50) & Right Discovery Panel | Screenshot 2026-12-21 204957.png | Gradient charts and live inspector |",
      "| Fig. 6.4 | Footer Links, Social Icons & Right Discovery Panel | Screenshot 2026-12-21 205025.png | 4-column academic footer scoped above player |",
      "| Fig. 6.5 | Scrolled Featured Charts & Library Controls | Screenshot 2026-12-21 204924.png | Independent panel scrolling with auto-hide scrollbar |",
      "",
      "## 7. List of Tables",
      "- **Table 7.1:** System & Stack Specification",
      "- **Table 7.2:** SPA Route Matrix (data-route: home, search, library, detail, premium, support, download, login, signup)",
      "- **Table 7.3:** Functional Test Cases",
      "- **Table 7.4:** Linked Footer Pages Matrix",
      "- **Table 7.5:** Main Modules Page-Budget Allocation (Target: 40–60 pages)",
      "- **Table 7.6:** Color Palette & Contrast Specification",
      "",
      "## 8. Main Modules Codes Summary & Structure (Target: 40–60 Pages)",
      "- **8.1 Module 1 (`index.html`, ~8 pages):** Top navigation bar, 3-pane workspace, `#routeView` stage, academic footer, download buttons, and bottom audio player markup.",
      "- **8.2 Module 2 (`style.css`, ~10 pages):** Dark Spotify theme (`#000000`, `#121212`, `#181818`, `#282828`, `#1ed760`), hover badges, modal dialogs, and responsive rules.",
      "- **8.3 Module 3 (`script.js`, ~12 pages):** 9-route SPA navigation, safe DOM builders, live search filter, `localStorage` playlists, Web Audio API offline synth, and client-side Blob `.md` exporter.",
      "- **8.4 Module 4 (`server.js`, ~4 pages):** Optional Node.js Client Credentials proxy for live Spotify Web API search with token caching.",
      "- **8.5 Module 5 (`shared-footer.css`, `shared-nav.js`, `project-report.html`, `portfolio.html`, `college.html`, `guide.html`, ~6 pages):** Linked academic pages and print stylesheet.",
      "",
      "> **Packaging Note:** Exclude `node_modules/` and `.env` when distributing the source archive.",
      "",
      "## 9. Thanking Note",
      "Thank you to Prof. Preeti Jain (Asst. Professor), the Department of Computer Science & Engineering, and the examiners at SRCEM Banmore (RGPV) for evaluating this CS508 (Minor Project — Practical) submission.",
      "",
      "— Pradeep Kumar (Enrollment No.: 0904CS241083), B.Tech CSE (5th Semester), Session 2026–2027",
      "",
    ].join("\n");
  }

  function downloadReportMarkdown() {
    const blob = new Blob([buildReportMarkdown()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CS508_Spotify_Clone_Report_0904CS241083.md";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Report (.md) downloaded");
  }

  function initPrintButtons() {
    document.querySelectorAll("[data-print-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        showToast("Opening print-to-PDF dialog");
        window.print();
      });
    });
  }

  function initDownloadButtons() {
    document.querySelectorAll("[data-download-md]").forEach((btn) => {
      btn.addEventListener("click", downloadReportMarkdown);
    });
    document.querySelectorAll("[data-download-zip]").forEach((link) => {
      link.addEventListener("click", () => showToast("Downloading source archive (.zip)"));
    });
    document.querySelectorAll("[data-open-report]").forEach((link) => {
      link.addEventListener("click", () => showToast("Opening written report in new tab"));
    });
  }

  function initJumpHighlight() {
    const links = Array.from(document.querySelectorAll(".cs-jump-link[href^='#']"));
    if (!links.length) return;

    const map = new Map();
    links.forEach((link) => {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      if (section) map.set(section, link);
    });

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.classList.remove("is-active"));
          const active = map.get(entry.target);
          if (active) active.classList.add("is-active");
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.01 }
    );

    map.forEach((_, section) => observer.observe(section));
  }

  function init() {
    initActiveNav();
    initBackLinks();
    initPrintButtons();
    initDownloadButtons();
    initJumpHighlight();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
