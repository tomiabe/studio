(() => {
  const storageKey = "studio-v2-theme";
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const themes = document.querySelectorAll(".icon-theme");
  const choices = ["system", "light", "dark"];
  let preference = "system";
  try {
    const stored = localStorage.getItem(storageKey);
    if (choices.includes(stored)) preference = stored;
  } catch (_) {}

  function apply() {
    const dark = preference === "dark" || (preference === "system" && media.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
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
    try { localStorage.setItem(storageKey, preference); } catch (_) {}
    apply();
  }));
  media.addEventListener("change", () => { if (preference === "system") apply(); });

  document.querySelectorAll(".menu-panel a").forEach((link) => {
    link.addEventListener("click", () => { link.closest(".menu").open = false; });
  });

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
      window.scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
    });
  }

  // Reveal once on the way down, then stop watching. Reversing it makes a long
  // scroll flicker, and the live site does not do it either.
  if ("IntersectionObserver" in window && !reduce.matches) {
    const targets = document.querySelectorAll(".hero h1,.hero p,.hero .buttons,.section-head>*,.gc .gc-visual,.gc .gc-copy,.smallcard,.about>*,.feature>*");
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

  onScroll();
  apply();
})();
