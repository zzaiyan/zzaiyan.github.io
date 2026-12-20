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

  // The banner is five times wider than it is tall. Preserve the focal point
  // when zooming and let narrow screens jump straight to either end.
  const dialog = document.getElementById("diagram");
  const expand = document.getElementById("expand");
  const pan = dialog.querySelector(".pan");
  const image = pan.querySelector("img");
  const plus = document.getElementById("plus");
  const minus = document.getElementById("minus");
  const fit = document.getElementById("fit");
  function zoom(width, center = (pan.scrollLeft + pan.clientWidth / 2) / image.width) {
    const size = Math.min(2804, Math.max(pan.clientWidth, Math.round(width)));
    image.style.width = size + "px";
    pan.scrollLeft = center * size - pan.clientWidth / 2;
    pan.scrollTop = (pan.scrollHeight - pan.clientHeight) / 2;
    minus.disabled = size <= pan.clientWidth;
    plus.disabled = size >= 2804;
  }
  expand.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !dialog.showModal) return;
    e.preventDefault();
    image.loading = "eager";
    dialog.showModal();
    zoom(mobile.matches ? Math.min(1400, pan.clientWidth * 4) : pan.clientWidth, 0);
  });
  plus.onclick = () => zoom(image.width * 1.5);
  minus.onclick = () => zoom(image.width / 1.5);
  fit.onclick = () => zoom(pan.clientWidth, .5);
  dialog.querySelector("#dismiss").onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey) return;
    if (e.key === "+" || e.key === "=") plus.click();
    if (e.key === "-") minus.click();
  });
  for (const jump of dialog.querySelectorAll("[data-position]")) {
    jump.onclick = () => {
      const position = Number(jump.dataset.position);
      const factor = position === 0 ? 4.5 : position === 1 ? 3.6 : 2.1;
      zoom(Math.min(2804, pan.clientWidth * factor), position);
    };
  }
  window.addEventListener("resize", () => {
    if (dialog.open) zoom(image.width);
  });
  pan.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    pan.setPointerCapture(e.pointerId);
    const x = pan.scrollLeft + e.clientX;
    const y = pan.scrollTop + e.clientY;
    pan.onpointermove = move => pan.scrollTo(x - move.clientX, y - move.clientY);
  });
  pan.onlostpointercapture = () => { pan.onpointermove = null; };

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
