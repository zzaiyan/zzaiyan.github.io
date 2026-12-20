(() => {
  const all = selector => [...document.querySelectorAll(selector)];
  const one = selector => document.querySelector(selector);
  const chinese = () => document.documentElement.dataset.lang === "zh";
  const links = all(".chapters a");
  function markChapter() {
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const active = bottom ? links.at(-1) :
      links.filter(link => one(link.hash).getBoundingClientRect().top < innerHeight * .36).at(-1);
    links.forEach(link => {
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", markChapter, { passive: true });
  new ResizeObserver(markChapter).observe(one("main"));

  function showUnit(selected) {
    all(".authors button").forEach(button => button.setAttribute("aria-expanded", button === selected));
    all(".units [id]").forEach(unit => unit.hidden = unit.id !== selected?.getAttribute("aria-controls"));
  }
  document.addEventListener("click", event => {
    const button = event.target.closest(".authors button");
    showUnit(button?.getAttribute("aria-expanded") === "false" ? button : null);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") showUnit(null);
  });

  const panels = one(".panels");
  const tiles = all(".tile");
  const zoom = one("#zoom");
  let zoomed = false;
  let x = 50, y = 50;
  function pan(nextX, nextY) {
    x = Math.max(0, Math.min(100, nextX));
    y = Math.max(0, Math.min(100, nextY));
    panels.style.setProperty("--x", x + "%");
    panels.style.setProperty("--y", y + "%");
  }
  function setZoom(value) {
    zoomed = value;
    panels.classList.toggle("zoomed", value);
    [zoom, ...tiles].forEach(button => button.setAttribute("aria-pressed", value));
    if (!value) pan(50, 50);
  }
  zoom.onclick = () => setZoom(!zoomed);
  tiles.forEach(tile => {
    let start, moved;
    tile.onpointerdown = event => {
      moved = false;
      if (!zoomed || !event.isPrimary) return;
      tile.setPointerCapture(event.pointerId);
      start = { left:event.clientX, top:event.clientY, x, y };
    };
    tile.onpointermove = event => {
      if (!start || !tile.hasPointerCapture(event.pointerId)) return;
      const dx = event.clientX - start.left;
      const dy = event.clientY - start.top;
      if (Math.hypot(dx, dy) > 3) moved = true;
      if (moved) pan(start.x - dx * 100 / tile.clientWidth, start.y - dy * 100 / tile.clientHeight);
    };
    tile.onlostpointercapture = () => { start = null; };
    tile.onclick = event => {
      if (event.detail && moved) return;
      if (!zoomed && event.detail) pan(event.offsetX * 100 / tile.clientWidth, event.offsetY * 100 / tile.clientHeight);
      setZoom(!zoomed);
    };
    tile.onkeydown = event => {
      if (event.key === "Escape") setZoom(false);
      if (!zoomed || !event.key.startsWith("Arrow")) return;
      event.preventDefault();
      pan(x + (event.key === "ArrowRight" ? 10 : event.key === "ArrowLeft" ? -10 : 0),
          y + (event.key === "ArrowDown" ? 10 : event.key === "ArrowUp" ? -10 : 0));
    };
  });

  function updateLabels() {
    tiles.forEach(tile => {
      const caption = tile.previousElementSibling.innerText;
      tile.setAttribute("aria-label", caption + " · 2×");
      tile.firstElementChild.alt = caption;
    });
    one("dialog button").setAttribute("aria-label", chinese() ? "关闭" : "Close");
  }
  new MutationObserver(updateLabels).observe(document.documentElement, { attributes:true, attributeFilter:["data-lang"] });
  updateLabels();

  all(".switch button").forEach(button => button.onclick = () => {
    for (const peer of button.parentElement.children) peer.setAttribute("aria-pressed", peer === button);
    const scene = one("[data-scene][aria-pressed=true]").dataset.scene;
    const model = one("[data-model][aria-pressed=true]").dataset.model;
    if (button.dataset.scene) setZoom(false);
    tiles.forEach(tile => {
      const prediction = tile.dataset.panel === "full";
      const key = prediction ? model : tile.dataset.panel;
      tile.firstElementChild.src = scene + "-" + key + ".webp";
      if (prediction) tile.previousElementSibling.querySelector("small").textContent = model === "full" ? "Full" : "Light";
    });
    all("[data-info]").forEach(note => note.hidden = note.dataset.info !== scene);
    updateLabels();
  });

  const dialog = one("dialog");
  one("#network").onclick = () => dialog.showModal();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };

  const copy = one("#copy");
  const original = copy.innerHTML;
  let timeout;
  copy.onclick = async () => {
    const bib = one("#bib");
    try {
      await navigator.clipboard.writeText(bib.textContent);
      copy.textContent = chinese() ? "已复制" : "Copied";
    } catch {
      getSelection().selectAllChildren(bib);
      copy.textContent = chinese() ? "已选中，请手动复制" : "Selected for manual copy";
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { copy.innerHTML = original; }, 2500);
  };
})();
