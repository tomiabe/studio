(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('[data-theme-toggle]');
  const menuButton = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('#site-navigation');
  const themeKey = 'studio-reel-theme-override';
  function applyTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#131515' : '#fffafb';
  }
  applyTheme(root.dataset.theme);
  themeButton.addEventListener('click', () => {
    const now = new Date();
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const boundary = new Date(now);
    if (now.getHours() >= 19) { boundary.setDate(boundary.getDate() + 1); boundary.setHours(7, 0, 0, 0); }
    else if (now.getHours() < 7) boundary.setHours(7, 0, 0, 0);
    else boundary.setHours(19, 0, 0, 0);
    try { localStorage.setItem(themeKey, JSON.stringify({ theme: next, expires: boundary.getTime() })); } catch (_) {}
    applyTheme(next);
  });
  function closeMenu() { nav.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.textContent = 'Menu'; }
  menuButton.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); menuButton.setAttribute('aria-expanded', String(open)); menuButton.textContent = open ? 'Close' : 'Menu'; });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
})();
