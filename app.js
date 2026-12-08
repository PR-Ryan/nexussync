(function () {
  "use strict";

  // 1. Placeholder links feedback (prevents silent dead clicks while TODO links remain)
  const toast = document.getElementById("link-toast");
  document.querySelectorAll("[data-placeholder-link]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      ev.preventDefault();
      const label = el.getAttribute("data-placeholder-link");
      if (toast) {
        toast.textContent = label + " is a placeholder — replace the href in index.html before publishing.";
      }
    });
  });

  // 2. Theater tabs (Selected 8-case reel vs All 20 individual HDTF cases)
  const tabBtns = document.querySelectorAll("[data-theater-tab]");
  const panels = {
    selected: document.getElementById("panel-selected"),
    all20: document.getElementById("panel-all20"),
  };
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-theater-tab");
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      Object.entries(panels).forEach(([key, panel]) => {
        if (!panel) return;
        const active = key === target;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
        if (!active) {
          panel.querySelectorAll("video").forEach((v) => v.pause());
        }
      });
    });
  });

  // 3. Playback speed controls for comparison theater videos
  const speedBtns = document.querySelectorAll("[data-speed]");
  let currentRate = 1;
  const applyRate = () => {
    ["vid-selected", "vid-case"].forEach((id) => {
      const v = document.getElementById(id);
      if (v) v.playbackRate = currentRate;
    });
  };
  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentRate = parseFloat(btn.getAttribute("data-speed") || "1");
      speedBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      applyRate();
    });
  });

  // 3b. Playback speed controls for the unsplit long movie demo
  const movieSpeedBtns = document.querySelectorAll("[data-movie-speed]");
  const vidMovie = document.getElementById("vid-movie");
  movieSpeedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const rate = parseFloat(btn.getAttribute("data-movie-speed") || "1");
      movieSpeedBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      if (vidMovie) vidMovie.playbackRate = rate;
    });
  });

  // 4. Chapter seek chips (Selected reel & unsplit long movie demo)
  document.querySelectorAll("[data-seek]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const vidId = btn.getAttribute("data-seek");
      const t = parseFloat(btn.getAttribute("data-time") || "0");
      const v = document.getElementById(vidId);
      if (!v) return;
      document.querySelectorAll('[data-seek="' + vidId + '"]').forEach((s) => {
        s.classList.toggle("is-active", s === btn);
      });
      v.currentTime = t > 0 ? t + 0.01 : 0;
      v.play().catch(() => {});
    });
  });

  // 5. All 20 HDTF cases picker (single video element avoids preloading 20 streams)
  const shortCases = new Set([4, 8, 16, 18, 19]);
  const caseGrid = document.getElementById("case-grid");
  const vidCase = document.getElementById("vid-case");
  const caseTitle = document.getElementById("case-title");
  const caseMeta = document.getElementById("case-meta");

  if (caseGrid && vidCase) {
    for (let i = 1; i <= 20; i++) {
      const num = String(i).padStart(2, "0");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "case-btn" + (i === 1 ? " is-active" : "");
      btn.textContent = num;
      btn.setAttribute("aria-label", "Load HDTF Case " + num);
      btn.addEventListener("click", () => {
        caseGrid.querySelectorAll(".case-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        vidCase.src = "./assets/videos/cases/case_" + num + ".mp4";
        vidCase.playbackRate = currentRate;
        vidCase.play().catch(() => {});
        if (caseTitle) caseTitle.textContent = "HDTF Case " + num;
        if (caseMeta) {
          const isShort = shortCases.has(i);
          caseMeta.textContent = (isShort ? "54 frames \u00b7 2.16\u2009s" : "77 frames \u00b7 3.08\u2009s") + " @ 25 FPS \u00b7 All 8 methods + Source";
        }
      });
      caseGrid.appendChild(btn);
    }
  }

  // 6. Quantitative table dataset switcher (HDTF / VoxCeleb2 / Side-by-Side)
  const quantTable = document.getElementById("quant-table");
  const dsBtns = document.querySelectorAll("[data-dataset-view]");
  dsBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.getAttribute("data-dataset-view");
      if (quantTable && view) quantTable.setAttribute("data-view", view);
      dsBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
    });
  });

  // 7. BibTeX copy button
  const copyBtn = document.getElementById("copy-bibtex");
  const bibCode = document.getElementById("bibtex-code");
  if (copyBtn && bibCode) {
    copyBtn.addEventListener("click", async () => {
      const text = bibCode.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy BibTeX";
      }, 1800);
    });
  }

  // 8. High-res figure lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-cap");
  const lbClose = document.getElementById("lightbox-close");

  const closeLb = () => {
    if (lb) lb.hidden = true;
  };

  document.querySelectorAll("img[data-zoomable]").forEach((img) => {
    img.addEventListener("click", () => {
      if (!lb || !lbImg) return;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      const fig = img.closest("figure");
      const cap = fig ? fig.querySelector("figcaption") : null;
      if (lbCap) lbCap.textContent = cap ? cap.textContent.replace(/Click .*?\.$/, "").trim() : img.alt;
      lb.hidden = false;
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLb);
  if (lb) {
    lb.addEventListener("click", (ev) => {
      if (ev.target === lb) closeLb();
    });
  }
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && lb && !lb.hidden) closeLb();
  });
})();
