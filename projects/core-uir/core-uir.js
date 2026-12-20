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
