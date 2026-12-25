(() => {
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
