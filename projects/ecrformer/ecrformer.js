(() => {
  const all = selector => [...document.querySelectorAll(selector)];
  const one = selector => document.querySelector(selector);
  const chinese = () => document.documentElement.dataset.lang === "zh";
  const chapters = one(".chapters");
  const links = all(".chapters a");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function markChapter() {
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const threshold = one("nav").getBoundingClientRect().bottom + 36;
    const active = bottom ? links.at(-1) :
      links.filter(link => one(link.hash).getBoundingClientRect().top <= threshold).at(-1);
    links.forEach(link => {
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    chapters.style.setProperty("--tab-x", (active?.offsetLeft || 0) + "px");
    chapters.style.setProperty("--tab-w", (active?.offsetWidth || 0) + "px");
  }
  let frame;
  addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = null; markChapter(); });
  }, { passive:true });
  const observer = new ResizeObserver(markChapter);
  observer.observe(one("main"));
  observer.observe(chapters);
  document.fonts.ready.then(markChapter);
  links.forEach(link => link.addEventListener("click", event => {
    if (!event.detail) {
      const section = one(link.hash);
      section.tabIndex = -1;
      section.focus({ preventScroll:true });
    }
  }));

  function reveal(element) {
    if (!reduced.matches) element.animate([{ opacity:.66 }, { opacity:1 }], { duration:180, easing:"ease-out" });
  }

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
    all("dialog .close").forEach(b => b.setAttribute("aria-label", chinese() ? "关闭" : "Close"));
    markChapter();
  }
  new MutationObserver(updateLabels).observe(document.documentElement, { attributes:true, attributeFilter:["data-lang"] });
  updateLabels();

  // Decode all views before showing a scene so a late response cannot mix patches.
  let revision = 0;
  async function select(button) {
    const ticket = ++revision;
    for (const peer of button.parentElement.children) peer.setAttribute("aria-pressed", peer === button);
    const scene = one("[data-scene][aria-pressed=true]").dataset.scene;
    const model = one("[data-model][aria-pressed=true]").dataset.model;
    const changed = [];
    for (const tile of tiles) {
      const name = tile.dataset.panel === "full" ? model : tile.dataset.panel;
      const src = scene + "-" + name + ".webp";
      if (tile.firstElementChild.getAttribute("src") === src) continue;
      const img = new Image(180, 180);
      img.draggable = false;
      img.src = src;
      changed.push({ tile, img });
    }
    try {
      await Promise.all(changed.map(({img}) => img.decode()));
    } catch {
      if (ticket !== revision) return;
      const current = one("[data-info]:not([hidden])").dataset.info;
      const light = one("[data-panel=full]").previousElementSibling.querySelector("small").textContent === "Light";
      all("[data-scene]").forEach(item => item.setAttribute("aria-pressed", item.dataset.scene === current));
      all("[data-model]").forEach(item => item.setAttribute("aria-pressed", item.dataset.model === (light ? "light" : "full")));
      return;
    }
    if (ticket !== revision) return;
    if (scene !== one("[data-info]:not([hidden])").dataset.info) setZoom(false);
    changed.forEach(({tile, img}) => {
      tile.replaceChildren(img);
      reveal(img);
    });
    one("[data-panel=full]").previousElementSibling.querySelector("small").textContent = model === "full" ? "Full" : "Light";
    all("[data-info]").forEach(note => note.hidden = note.dataset.info !== scene);
    updateLabels();
  }
  all(".switch button").forEach(button => button.onclick = () => select(button));

  all("dialog").forEach(dialog => {
    dialog.querySelector(".close").onclick = () => dialog.close();
    dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  });
  const figure = one("#figure-dialog");
  const viewport = one(".diagram-scroll");
  const diagram = viewport.querySelector("img");
  function sizeDiagram(detail, step) {
    const width = detail ? Math.max(viewport.clientWidth * 1.35, 1160) :
      Math.min(viewport.clientWidth, innerHeight * .78 * diagram.width / diagram.height);
    viewport.classList.toggle("detail", detail);
    diagram.style.width = width + "px";
    viewport.style.maxHeight = detail && (step === "a" || step === "b")
      ? `min(78dvh, ${width * .266}px)` : "78dvh";
    // Centers of Fig. 3(a), (b) and (c), expressed in the full diagram.
    const [x, y] = { a:[.36,.22], b:[.36,.66], c:[.86,.44] }[step] || [.5,.5];
    viewport.scrollLeft = x * width - viewport.clientWidth / 2;
    viewport.scrollTop = y * diagram.clientHeight - viewport.clientHeight / 2;
    one("#fit").disabled = !detail;
    one("#enlarge").disabled = detail;
  }
  let currentStep;
  function showDiagram(source, step) {
    currentStep = step;
    const original = source.querySelector("img");
    diagram.src = original.src;
    diagram.alt = original.alt;
    diagram.width = Number(original.getAttribute("width"));
    diagram.height = Number(original.getAttribute("height"));
    one("#figure-name").textContent = source.id === "network" ? "Fig. 2 · ECRformer" :
      "Fig. 3" + (step ? " · " + one('[data-step="' + step + '"] strong').textContent : " · Block");
    figure.showModal();
    figure.querySelector(".tools").setAttribute("aria-label", chinese() ? "图像缩放" : "Diagram zoom");
    sizeDiagram(!!step || viewport.clientWidth < 750, step);
    viewport.focus({ preventScroll:true });
  }
  all(".diagram").forEach(button => button.onclick = () => showDiagram(button));
  all("[data-step]").forEach(button => button.onclick = () => showDiagram(one("#block"), button.dataset.step));
  one("#fit").onclick = () => { sizeDiagram(false); viewport.focus({ preventScroll:true }); };
  one("#enlarge").onclick = () => { sizeDiagram(true, currentStep); viewport.focus({ preventScroll:true }); };
  new ResizeObserver(() => {
    if (figure.open && !viewport.classList.contains("detail")) sizeDiagram(false);
  }).observe(figure);
  // Touch uses the browser's native two-axis scrolling, mouse drag mirrors it.
  let drag;
  viewport.onpointerdown = event => {
    if (event.pointerType !== "mouse" || event.button) return;
    viewport.setPointerCapture(event.pointerId);
    drag = [event.clientX + viewport.scrollLeft, event.clientY + viewport.scrollTop];
  };
  viewport.onpointermove = event => {
    if (drag && viewport.hasPointerCapture(event.pointerId)) {
      viewport.scrollLeft = drag[0] - event.clientX;
      viewport.scrollTop = drag[1] - event.clientY;
    }
  };
  viewport.onlostpointercapture = () => { drag = null; };

  const cloud = one("#cloud-dialog");
  const bins = all(".bin");
  let index;
  function showBin(next) {
    index = (next + bins.length) % bins.length;
    const range = bins[index];
    one("#cloud-name").textContent = range.querySelector("strong").textContent;
    const inputs = range.querySelectorAll("img");
    all(".triplet img").forEach((img, i) => {
      img.src = inputs[i].src;
      img.alt = inputs[i].alt;
    });
    if (!cloud.open) cloud.showModal();
    else reveal(one(".triplet"));
  }
  bins.forEach((bin, i) => bin.onclick = () => showBin(i));
  one("#prev").onclick = () => showBin(index - 1);
  one("#next").onclick = () => showBin(index + 1);
  cloud.onkeydown = event => {
    if (event.key === "ArrowLeft") showBin(index - 1);
    if (event.key === "ArrowRight") showBin(index + 1);
  };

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
