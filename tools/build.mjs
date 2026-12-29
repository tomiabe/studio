import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

/* Builds the home page card grids and the /all archive from data/archive.json.
   The array order is the archive order (end year, newest first); filtering it by
   kind reproduces the home page order, so one list drives both pages. Run with:
   node tools/build.mjs                                          */

const { entries } = JSON.parse(readFileSync("data/archive.json", "utf8"));

const card = (e) => `<article class="gc" data-palette="${e.palette}" data-variant="${e.variant}">
<details>
<summary>
<div class="gc-preview">
<div class="gc-visual">
<img src="${e.image}" alt=""></div>
<div class="gc-shade"></div>
<div class="gc-copy">
<div class="gc-meta"><span>${e.category}</span><span>${e.period}</span></div>
<h3>${e.title}</h3>
<p>${e.summary}</p><span class="gc-role">${e.role}</span><span class="gc-action"><span class="show-more">More information</span><span class="show-less">Less information</span></span></div></div></summary>
<div class="gc-details">
${e.details}</div></details></article>`;

const grid = (list) => list.map(card).join("\n");

// The home page keeps a section to fifteen entries and shows ten of them, folding
// the rest behind a disclosure. The archive link rides along inside that disclosure,
// so it only appears once the visitor has opened it, and it is named after the
// section it belongs to. Each disclosure carries an id so a return trip can reopen it.
const CAP = 10;
const MAX = 15;
const sectionBlock = (kind, noun) => {
  const list = entries.filter((e) => e.kind === kind && e.home).slice(0, MAX);
  let out = `<div class="grid">\n${grid(list.slice(0, CAP))}\n</div>`;
  const rest = list.slice(CAP);
  if (rest.length) {
    out += `\n<details class="more-projects" id="more-${noun}">
<summary><span class="more-label">Show more ${noun}</span><span class="less-label">Show less ${noun}</span></summary>
<div class="grid">
${grid(rest)}
</div>
<a class="btn" href="/all" data-tone="primary" data-size="md"><span>See all ${noun}</span></a>
</details>`;
  }
  return out;
};

const regions = {
  work: sectionBlock("work", "work"),
  projects: sectionBlock("project", "projects"),
};

let home = readFileSync("index.html", "utf8");
for (const [name, content] of Object.entries(regions)) {
  const open = `<!-- section:begin ${name} -->`;
  const close = `<!-- section:end ${name} -->`;
  const pattern = new RegExp(`${open}\\n?[\\s\\S]*?${close}`);
  if (!pattern.test(home)) throw new Error(`missing region ${name}`);
  home = home.replace(pattern, `${open}\n${content}\n${close}`);
}
writeFileSync("index.html", home);

const years = [...new Set(entries.map((e) => e.year))];
const groups = years
  .map((year) => {
    const list = entries.filter((e) => e.year === year);
    return `<section class="yeargroup" id="y${year}">
<div class="year-head"><h2>${year}</h2><span class="rule"></span><span class="count">${list.length} ${list.length === 1 ? "entry" : "entries"}</span></div>
<div class="grid">
${grid(list)}
</div>
</section>`;
  })
  .join("\n");

const theme = (home.match(/<script>try\{var v=localStorage[\s\S]*?<\/script>/) || [""])[0];
const nav = [
  ["Work", "#work"],
  ["Projects", "#projects"],
  ["Practice", "#practice"],
  ["About", "#about"],
  ["Contact", "#contact"],
];
const links = nav.map(([label, hash]) => `<a href="/${hash}">${label}</a>`).join("");
const appearance = (home.match(/<div class="icon-theme"[\s\S]*?<\/div><\/div>/) || [""])[0];

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#fffafb">
<meta name="author" content="Tomi Abe">
<title>All work and projects | Tomi Abe Studio</title>
<meta name="description" content="Every project Tomi Abe has led and contributed to, and the tools, prototypes and experiments built on his own, grouped by the year each one ended.">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="icon" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="canonical" href="https://studio.tomiabe.com/all/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tomi Abe Studio">
<meta property="og:locale" content="en_AU">
<meta property="og:title" content="All work and projects | Tomi Abe Studio">
<meta property="og:description" content="Every project Tomi Abe has led and contributed to, and the tools, prototypes and experiments built on his own, grouped by the year each one ended.">
<meta property="og:url" content="https://studio.tomiabe.com/all/">
<meta property="og:image" content="https://studio.tomiabe.com/assets/media/og-image.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="2160">
<meta property="og:image:height" content="1536">
<meta property="og:image:alt" content="Tomi Abe Studio monogram in white on a black background">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="All work and projects | Tomi Abe Studio">
<meta name="twitter:description" content="Every project Tomi Abe has led and contributed to, and the tools, prototypes and experiments built on his own, grouped by the year each one ended.">
<meta name="twitter:image" content="https://studio.tomiabe.com/assets/media/og-image.jpg">
<meta name="twitter:image:alt" content="Tomi Abe Studio monogram in white on a black background">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-QQNXSYX8TP"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-QQNXSYX8TP');
</script>
<link rel="stylesheet" href="/new/vendor/lenis/lenis.css">
<link rel="stylesheet" href="/assets/blank.css">
<link rel="stylesheet" href="/css/home.css">
<link rel="stylesheet" href="/css/all.css">
${theme}
<script defer src="/new/vendor/lenis/lenis.min.js"></script>
<script defer src="/js/home.js"></script>
</head>
<body>
<div class="wrap">
<div class="shell" id="top"><a class="skip-link" href="#top">Skip to content</a>
<header class="top"><a class="brand" href="/">Tomi Abe Studio</a>
<nav class="links">${links}</nav>
<div class="top-actions">
${appearance}
<details class="menu">
<summary class="btn" data-tone="secondary"><span>Menu</span></summary>
<nav class="menu-panel" aria-label="Site">${links}</nav></details></header>
<main>
<section class="pagehead">
<h1>All work and projects</h1>
<p class="intro">Every project I’ve led and contributed to, and the tools, prototypes and experiments I build on my own.</p>
</section>
${groups}
</main>
<button class="to-top" type="button" aria-label="Back to top" aria-hidden="true" tabindex="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"></path></svg></button>
<footer class="footer"><span>© 2026 Tomi Abe Studio</span><span class="footer-social"><a href="https://linkedin.com/in/tomiabe">LinkedIn</a><i>·</i><a href="https://github.com/tomiabe">GitHub</a><i>·</i><a href="https://instagram.com/tomiabe">Instagram</a><i>·</i><a href="https://x.com/tomiabe">X</a></span></footer></div></div>
</body>
</html>
`;

mkdirSync("all", { recursive: true });
writeFileSync("all/index.html", page);
console.log(`home regions rebuilt, all/index.html written with ${entries.length} cards in ${years.length} year groups`);
