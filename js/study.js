(() => {
  // Close and the end-of-study link should return the visitor to the grid they
  // actually arrived from, at the spot they stood. The home script leaves that note
  // in sessionStorage when a card link is clicked, so its presence means the arrival
  // happened in this tab and going back is safe. Without it the study was opened
  // directly, and each control's own link is the fallback.
  function arrivedFromGrid() {
    try {
      const rec = JSON.parse(sessionStorage.getItem("studio-return-handoff"));
      return !!(rec && Array.isArray(rec.open) && Date.now() - rec.at < 10 * 60 * 1000);
    } catch (_) { return false; }
  }
  document.querySelectorAll('[data-action="close"], [data-return]').forEach((exit) => {
    exit.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!arrivedFromGrid()) return;
      event.preventDefault();
      window.history.back();
    });
  });

  const chips = document.querySelectorAll('.chip[data-action="copy"]');
  chips.forEach((chip) => {
    chip.addEventListener("click", (event) => {
      event.preventDefault();
      const canonical = document.querySelector("link[rel=canonical]");
      const url = canonical ? canonical.href : window.location.href;
      const confirm = () => {
        chip.dataset.state = "copied";
        window.setTimeout(() => { chip.dataset.state = "idle"; }, 2000);
      };
      const fallback = () => {
        const field = document.createElement("textarea");
        field.value = url;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.left = "-9999px";
        document.body.appendChild(field);
        field.select();
        try { document.execCommand("copy"); } catch (_) {}
        document.body.removeChild(field);
        confirm();
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(confirm, fallback);
      } else {
        fallback();
      }
    });
  });
})();
