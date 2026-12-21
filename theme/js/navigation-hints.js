(() => {
  const nav = document.getElementById("site-nav");
  if (!nav) return;

  const masthead = nav.closest(".masthead");
  const visible = nav.querySelector(".visible-links");
  const dropdown = nav.querySelector(".greedy-nav__dropdown");
  const more = nav.querySelector(".greedy-nav__more");
  const hidden = nav.querySelector(".hidden-links");
  const items = Array.from(visible.children);
  function updateMenuLabel(current) {
    const chinese = document.documentElement.dataset.lang === "zh";
    const inMenu = hidden.contains(current.link);
    let label = chinese ? "更多导航" : "More links";
    if (inMenu) {
      const title = current.link.querySelector(chinese ? ".lang-zh" : ".lang-en");
      label += (chinese ? "，当前章节：" : "; current section: ") + title.textContent.trim();
      more.dataset.currentSection = current.section.id;
    } else {
      delete more.dataset.currentSection;
    }
    more.setAttribute("aria-label", label);
  }

  const menuOpen = () => more.getAttribute("aria-expanded") === "true";
  function setMenu(open) {
    hidden.inert = !open;
    more.setAttribute("aria-expanded", String(open));
  }
  function closeMenu() {
    if (menuOpen()) setMenu(false);
  }

  // Measure all links together before moving any into the dropdown.
  function fitMenu() {
    const focused = document.activeElement;
    closeMenu();
    if (hidden.childElementCount) visible.append(...items);
    dropdown.hidden = false;
    const available = nav.clientWidth;
    let width = visible.getBoundingClientRect().width;
    dropdown.hidden = Math.round(width) <= available;
    if (!dropdown.hidden) {
      const limit = available - dropdown.offsetWidth;
      const gap = parseFloat(getComputedStyle(visible).columnGap);
      const keep = items.map(item => ({ item, width: item.getBoundingClientRect().width }));
      const overflow = [];
      while (keep.length > 1 && Math.round(width) > limit) {
        let index = keep.length - 1;
        if (keep[index].item.querySelector('a[href$="#publications"]')) index--;
        const [removed] = keep.splice(index, 1);
        width -= removed.width + gap;
        overflow.unshift(removed.item);
      }
      hidden.append(...overflow);
    }
    if (hidden.contains(focused)) more.focus({ preventScroll: true });
    else if (visible.contains(focused)) focused.focus({ preventScroll: true });
    refresh();
  }

  more.addEventListener("click", () => {
    setMenu(!menuOpen());
  });
  document.addEventListener("click", event => {
    if (!dropdown.contains(event.target)) closeMenu();
  });
  nav.addEventListener("focusout", event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) closeMenu();
  });
  nav.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuOpen()) {
      closeMenu();
      more.focus();
    }
  });

  const refresh = window.initSectionNav({
    nav, rail: visible, sticky: masthead, proxy: more, closeMenu, onSelect: updateMenuLabel,
    links: [...visible.querySelectorAll("a[href]")],
  });
  if (!refresh) return;
  new ResizeObserver(fitMenu).observe(nav);
  new MutationObserver(fitMenu).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-lang"],
  });
  document.fonts.ready.then(fitMenu);
  fitMenu();
})();
