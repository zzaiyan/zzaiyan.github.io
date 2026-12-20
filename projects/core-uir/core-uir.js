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

  const gallery = document.getElementById("compare");
  const figures = [...gallery.querySelectorAll("figure")];
  const ranges = gallery.querySelectorAll("input");
  const thumbnails = gallery.querySelectorAll(".thumbnails button");
  const mobile = matchMedia("(max-width: 720px)");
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
