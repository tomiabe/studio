(() => {
  const storageKey = "studio-theme-preference";
  // The pages still on the previous design read a short-lived override from this
  // key, so an explicit choice is mirrored there rather than forgotten.
  const legacyKey = "studio-reel-theme-override";
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const themes = document.querySelectorAll(".icon-theme");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const choices = ["system", "light", "dark"];

  function readPreference() {
    try {
      const stored = localStorage.getItem(storageKey);
      if (choices.includes(stored)) return stored;
      const legacy = JSON.parse(localStorage.getItem(legacyKey));
      if (legacy && legacy.expires > Date.now() && choices.includes(legacy.theme)) return legacy.theme;
    } catch (_) {}
    return "system";
  }
  function persist(preference) {
    try {
      localStorage.setItem(storageKey, preference);
      if (preference === "system") localStorage.removeItem(legacyKey);
      else localStorage.setItem(legacyKey, JSON.stringify({ theme: preference, expires: Date.now() + 30 * 864e5 }));
    } catch (_) {}
  }

  let preference = readPreference();

  function apply() {
    const dark = preference === "dark" || (preference === "system" && media.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (themeColor) themeColor.setAttribute("content", dark ? "#131515" : "#fffafb");
    themes.forEach((theme) => {
      theme.dataset.active = preference;
      // Mobile shows one button, so it needs to know which look is already on.
      theme.dataset.resolved = dark ? "dark" : "light";
      theme.querySelectorAll("button[data-theme]").forEach((button) => {
        const value = button.dataset.theme;
        const label = value === "system" ? "Use system appearance" : "Switch to " + value + " appearance";
        button.setAttribute("aria-pressed", String(value === preference));
        button.setAttribute("aria-label", label);
        button.title = label;
      });
    });
  }

  themes.forEach((theme) => theme.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-theme]");
    if (!button) return;
    preference = button.dataset.theme;
    persist(preference);
    apply();
  }));
  media.addEventListener("change", () => { if (preference === "system") apply(); });

  document.querySelectorAll(".menu-panel a").forEach((link) => {
    link.addEventListener("click", () => { link.closest(".menu").open = false; });
  });

  const handoffKey = "studio-return-handoff";
  const handoffAge = 10 * 60 * 1000;

  // Card links into a case study leave a note about where the visitor stood: the
  // page, the scroll spot and any disclosure they had opened. A case study reads it
  // to decide whether going back is possible, and the page reads it again on arrival.
  // It lives in sessionStorage, so it follows this tab and never moves another.
  function saveHandoff() {
    try {
      const open = Array.from(document.querySelectorAll("details[open]"))
        .map((details) => details.id).filter(Boolean);
      sessionStorage.setItem(handoffKey, JSON.stringify({
        path: location.pathname, y: window.scrollY, open, at: Date.now(),
      }));
    } catch (_) {}
  }
  function readHandoff() {
    try {
      const rec = JSON.parse(sessionStorage.getItem(handoffKey));
      if (!rec || rec.path !== location.pathname || Date.now() - rec.at > handoffAge) return null;
      sessionStorage.removeItem(handoffKey);
      return rec;
    } catch (_) { return null; }
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest ? event.target.closest("a[href]") : null;
    if (!link || !link.closest(".gc")) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    try {
      if (new URL(link.href).origin !== location.origin) return;
    } catch (_) { return; }
    saveHandoff();
  });

  const lenis = window.Lenis && !reduce.matches
    ? new window.Lenis({ autoRaf: true, anchors: { offset: -56 }, duration: 1.05 })
    : null;

  const header = document.querySelector(".top");
  const topButton = document.querySelector(".to-top");
  const footer = document.querySelector(".footer");

  // Bar shrink and back-to-top ride on the live site's thresholds: 140px for the
  // hairline, and max(600, 80vh) before the top button appears.
  function onScroll() {
    const y = window.scrollY;
    if (header) {
      if (y > 140) header.dataset.stuck = ""; else delete header.dataset.stuck;
    }
    if (topButton) {
      const visible = y > Math.max(600, window.innerHeight * 0.8);
      if (visible) topButton.dataset.show = ""; else delete topButton.dataset.show;
      topButton.tabIndex = visible ? 0 : -1;
      topButton.setAttribute("aria-hidden", String(!visible));
      if (footer) {
        const footerTop = footer.getBoundingClientRect().top;
        topButton.style.bottom = Math.max(22, window.innerHeight - footerTop + 16) + "px";
      }
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  if (topButton) {
    topButton.addEventListener("click", () => {
      if (lenis) lenis.scrollTo(0, { immediate: reduce.matches });
      else window.scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
    });
  }

  // Reveal once on the way down, then stop watching. Reversing it makes a long
  // scroll flicker, and the live site does not do it either.
  if ("IntersectionObserver" in window && !reduce.matches) {
    const targets = document.querySelectorAll(".hero h1,.hero p,.hero .buttons,.section-head>*,.pagehead>*,.gc .gc-visual,.gc .gc-copy,.smallcard,.engage-feature>*,.engagement,.about>*,.feature>*");
    targets.forEach((target) => {
      target.classList.add("scroll-reveal");
      if (target.matches(".gc-visual,.about img")) target.classList.add("reveal-visual");
    });
    document.documentElement.classList.add("has-reveal");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((target) => observer.observe(target));
  }

  const returning = readHandoff();
  if (returning) {
    returning.open.forEach((id) => {
      const details = document.getElementById(id);
      if (details && details.tagName === "DETAILS") details.open = true;
    });
    if (lenis) lenis.scrollTo(returning.y, { immediate: true });
    else window.scrollTo(0, returning.y);
  }

  onScroll();
  apply();
})();
