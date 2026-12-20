(() => {
  const storageKey = "studio-v2-theme";
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const controls = document.querySelectorAll(".theme-switch");
  let preference = "system";
  try {
    const stored = localStorage.getItem(storageKey);
    if (["system", "light", "dark"].includes(stored)) preference = stored;
  } catch (_) {}

  function applyTheme() {
    const dark = preference === "dark" || (preference === "system" && media.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    controls.forEach((control) => {
      control.dataset.active = preference;
      control.querySelectorAll("button[data-theme]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.theme === preference));
      });
    });
  }
  controls.forEach((control) => control.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-theme]");
    if (!button) return;
    preference = button.dataset.theme;
    try { localStorage.setItem(storageKey, preference); } catch (_) {}
    applyTheme();
  }));
  media.addEventListener("change", applyTheme);
  document.querySelectorAll(".mobile-nav-panel a").forEach((link) => {
    link.addEventListener("click", () => { link.closest(".mobile-nav").open = false; });
  });
  applyTheme();
})();
