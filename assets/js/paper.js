(() => {
  const mobile = matchMedia("(max-width: 720px)");
  const authors = document.querySelector(".authors");
  let shown;
  function hideUnit() {
    if (shown) shown.querySelector(".unit").hidden = true;
    shown = null;
  }
  for (const author of authors.children) {
    const button = author.querySelector("button");
    const unit = author.querySelector(".unit");
    function displayUnit() {
      hideUnit();
      shown = author;
      unit.hidden = false;
      if (mobile.matches) return;
      const box = button.getBoundingClientRect();
      const margin = unit.offsetWidth / 2 + 12;
      const center = Math.min(document.documentElement.clientWidth - margin,
        Math.max(margin, box.left + box.width / 2));
      unit.style.left = center - author.getBoundingClientRect().left + "px";
    }
    author.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse") displayUnit();
    });
    author.addEventListener("pointerleave", e => {
      if (e.pointerType === "mouse" && shown === author && !button.matches(":focus-visible")) hideUnit();
    });
    button.addEventListener("focus", displayUnit);
    button.addEventListener("click", displayUnit);
    button.addEventListener("blur", () => { if (shown === author) hideUnit(); });
  }
  document.addEventListener("pointerdown", e => { if (!authors.contains(e.target)) hideUnit(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") hideUnit(); });
  window.addEventListener("resize", hideUnit);

  // Prefer the Clipboard API. Local file previews can also use a text selection.
  const copy = document.getElementById("copy");
  const bib = document.getElementById("bib");
  const original = copy.innerHTML;
  let reset;
  copy.addEventListener("click", async () => {
    let success = false;
    try {
      await navigator.clipboard.writeText(bib.textContent);
      success = true;
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(bib);
      try { success = document.execCommand("copy"); } catch {}
      if (success) selection.removeAllRanges();
    }
    copy.innerHTML = success ?
      '<i class="fas fa-check" aria-hidden="true"></i><span class="lang-en">Copied</span><span class="lang-zh">已复制</span>' :
      '<span class="lang-en">Copy selection</span><span class="lang-zh">请手动复制</span>';
    clearTimeout(reset);
    reset = setTimeout(() => { copy.innerHTML = original; }, 2500);
  });
})();

