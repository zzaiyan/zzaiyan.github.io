(() => {
  const nav = document.querySelector("nav");
  const menu = document.getElementById("menu");
  const closeMenu = () => menu.setAttribute("aria-expanded", "false");
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  nav.addEventListener("focusout", event => {
    if (!nav.contains(event.relatedTarget)) closeMenu();
  });
  nav.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });

  // Keep anchor navigation and the active section in sync after reflow.
  const links = [...nav.querySelectorAll("#chapters a")];
  const sections = links.map(link => document.querySelector(link.hash));
  let active;
  function markSection() {
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = bottom ? links.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .3 + 20);
    const next = links[Math.max(0, index)];
    if (active === next) return;
    active?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    active = next;
  }
  window.addEventListener("scroll", markSection, { passive: true });
  window.addEventListener("scrollend", markSection);
  window.addEventListener("resize", markSection);
  new ResizeObserver(markSection).observe(document.querySelector("main"));
  markSection();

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

  const gallery = document.getElementById("compare");
  const figures = [...gallery.querySelectorAll("figure")];
  const ranges = gallery.querySelectorAll("input");
  const thumbnails = gallery.querySelectorAll(".thumbnails button");
  let current = 0;

  function split(value) {
    gallery.style.setProperty("--split", value + "%");
    gallery.dataset.edge = value < 28 ? "left" : value > 65 ? "right" : "";
    ranges.forEach(range => { range.value = value; });
  }

  function show(index) {
    current = (index + figures.length) % figures.length;
    const size = mobile.matches ? 1 : 3;
    const group = Math.floor(current / size);
    figures.forEach((figure, i) => {
      figure.hidden = Math.floor(i / size) !== group;
      thumbnails[i].setAttribute("aria-pressed", String(i === current));
    });
    document.getElementById("count").textContent = (group + 1) + " / " + figures.length / size;
  }

  ranges.forEach((range, i) => {
    range.addEventListener("input", () => {
      current = i;
      split(range.valueAsNumber);
    });
  });
  thumbnails.forEach((button, i) => button.addEventListener("click", () => show(i)));
  document.getElementById("prev").addEventListener("click", () => show(current - (mobile.matches ? 1 : 3)));
  document.getElementById("next").addEventListener("click", () => show(current + (mobile.matches ? 1 : 3)));
  mobile.addEventListener("change", () => show(current));
  show(0);
  split(ranges[0].valueAsNumber);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function reveal(element) {
    if (reduced.matches) return;
    element.getAnimations().forEach(animation => animation.cancel());
    element.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
  }
  document.querySelectorAll(".arrows button, .thumbnails button").forEach(button => {
    button.addEventListener("click", () => reveal(gallery.querySelector(".examples")));
  });

  const matrix = document.querySelector(".matrix");
  const cases = [...matrix.querySelectorAll("[data-case]")];
  const baseline = document.getElementById("baseline");
  const cells = [...matrix.querySelectorAll("[data-column]")];
  const status = matrix.querySelector(".matrix-status");
  let currentCase = cases[0];
  let method = "baryir";
  let requested = currentCase;
  let revision = 0;
  function cropSource(condition, row, key) {
    return `compound/${condition}-${row}-${key}.png`;
  }

  // Commit a complete decoded group together. Slow responses cannot mix experiments.
  async function comparePatches(button) {
    requested = button;
    const ticket = ++revision;
    const chosen = baseline.selectedOptions[0];
    const updates = cells.filter(img =>
      currentCase !== button || (img.dataset.column === "baseline" && chosen.value !== method));
    matrix.setAttribute("aria-busy", "true");
    status.classList.add("visually-hidden");
    try {
      const ready = await Promise.all(updates.map(async img => {
        const row = img.closest(".crop-row").dataset.crop;
        const key = img.dataset.column;
        const next = new Image(427, 427);
        next.src = cropSource(button.dataset.case, row, key === "baseline" ? chosen.value : key);
        await next.decode();
        return [img, next];
      }));
      if (ticket !== revision) return;
      for (const [img, next] of ready) {
        img.src = next.src;
        if (img.dataset.column === "baseline") img.alt = chosen.text;
        reveal(img);
      }
      method = chosen.value;
      currentCase = button;
      matrix.querySelectorAll("[data-method]").forEach(label => { label.textContent = chosen.text; });
      cases.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      matrix.querySelectorAll("[data-detail]").forEach(detail => {
        detail.hidden = detail.dataset.detail !== button.dataset.case;
      });
      status.textContent = button.innerText + " · " + chosen.text;
    } catch {
      if (ticket !== revision) return;
      requested = currentCase;
      baseline.value = method;
      status.textContent = document.documentElement.dataset.lang === "zh"
        ? "加载失败，已保留上一组图像。请重试。" : "Could not load this comparison. Previous images retained. Please retry.";
      status.classList.remove("visually-hidden");
    } finally {
      if (ticket === revision) matrix.removeAttribute("aria-busy");
    }
  }
  cases.forEach(button => button.addEventListener("click", () => comparePatches(button)));
  baseline.addEventListener("change", () => comparePatches(requested));
  window.addEventListener("pageshow", () => {
    if (baseline.value !== method) comparePatches(requested);
    split(ranges[current].valueAsNumber);
    markSection();
  });
  const rowButtons = matrix.querySelectorAll("[data-row]");
  rowButtons.forEach(button => button.addEventListener("click", () => {
    matrix.dataset.row = button.dataset.row;
    rowButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    reveal(matrix.querySelector(`[data-crop="${button.dataset.row}"]`));
  }));

  // Zoom around the chosen point in the original image, not the viewport origin.
  const viewer = document.getElementById("viewer");
  const pan = viewer.querySelector(".pan");
  const smaller = document.getElementById("smaller");
  const larger = document.getElementById("larger");
  const fit = document.getElementById("fit");
  const pointers = new Map();
  let scale = 1;
  let image;
  let trigger;
  function zoom(value, x = pan.clientWidth / 2, y = pan.clientHeight / 2) {
    const factor = Math.max(1, Math.min(5, value)) / scale;
    scale *= factor;
    const px = (pan.scrollLeft + x) * factor - x;
    const py = (pan.scrollTop + y) * factor - y;
    image.style.width = (100 * scale) + "%";
    pan.scrollTo(px, py);
    smaller.disabled = scale <= 1;
    larger.disabled = scale >= 5;
  }
  document.querySelectorAll(".zoomable").forEach(link => {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || !viewer.showModal) return;
      event.preventDefault();
      trigger = link;
      image = link.querySelector("img").cloneNode();
      image.loading = "eager";
      image.draggable = false;
      viewer.querySelector("strong").textContent = link.closest(".router-figure") ? "PG-Router" : "CoRE-UIR";
      pan.replaceChildren(image);
      viewer.showModal();
      scale = 1;
      pan.scrollTo(0, 0);
      zoom(mobile.matches ? 2.25 : 1);
    });
  });
  viewer.addEventListener("close", () => {
    pointers.clear();
    trigger.focus({ preventScroll: true });
  });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
  viewer.querySelector("#dismiss").onclick = () => viewer.close();
  larger.onclick = () => zoom(scale * 1.4);
  smaller.onclick = () => zoom(scale / 1.4);
  fit.onclick = () => zoom(1);
  viewer.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey) return;
    if (event.key === "+" || event.key === "=") larger.click();
    if (event.key === "-") smaller.click();
    if (event.key === "0") fit.click();
  });
  pan.addEventListener("pointerdown", event => {
    if (event.button || pointers.size >= 2) return;
    pan.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
  });
  pan.addEventListener("pointermove", event => {
    const prev = pointers.get(event.pointerId);
    if (!prev) return;
    pointers.set(event.pointerId, event);
    const dx = prev.clientX - event.clientX;
    const dy = prev.clientY - event.clientY;
    if (pointers.size === 1) return pan.scrollBy(dx, dy);
    const other = [...pointers.values()].find(p => p !== event);
    const distance = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
    const rect = pan.getBoundingClientRect();
    zoom(scale * distance(event) / Math.max(1, distance(prev)),
      (prev.clientX + other.clientX) / 2 - rect.left, (prev.clientY + other.clientY) / 2 - rect.top);
    pan.scrollBy(dx / 2, dy / 2);
  });
  pan.addEventListener("lostpointercapture", e => pointers.delete(e.pointerId));

  const copy = document.getElementById("copy");
  const bib = document.getElementById("bib");
  const original = copy.innerHTML;
  let timer;
  copy.addEventListener("click", async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(bib.textContent);
      copy.innerHTML = '<span class="lang-en">Copied</span><span class="lang-zh">已复制</span>';
    } catch {
      window.getSelection().selectAllChildren(bib);
      copy.innerHTML = '<span class="lang-en">Selected · Copy manually</span><span class="lang-zh">已选中，请手动复制</span>';
    }
    timer = setTimeout(() => { copy.innerHTML = original; }, 2600);
  });
})();
