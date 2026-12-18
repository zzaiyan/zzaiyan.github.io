(() => {
  const nav = document.getElementById("site-nav");
  if (!nav) return;

  const masthead = nav.closest(".masthead");
  const visible = nav.querySelector(".visible-links");
  const dropdown = nav.querySelector(".greedy-nav__dropdown");
  const more = nav.querySelector(".greedy-nav__more");
  const hidden = nav.querySelector(".hidden-links");
  const items = Array.from(visible.children);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const sections = [];
  for (const link of visible.querySelectorAll("a[href]")) {
    if (link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) continue;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (target) sections.push({ target, link });
  }
  if (!sections.length) return;
  sections.sort((a, b) =>
    a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  );

  // A pointer or keyboard hint can temporarily differ from the current section.
  let hint;
  let hintTimer;

  function positionHint(slide) {
    const inline = visible.contains(hint);
    visible.classList.toggle("is-sliding", inline && slide);
    visible.classList.toggle("has-hint", inline);
    if (!inline) return;
    visible.style.setProperty("--hint-x", hint.offsetLeft + "px");
    visible.style.setProperty("--hint-width", hint.offsetWidth + "px");
  }

  function showHint(link) {
    if (!link) return;
    if (hint !== link) {
      const slide = visible.contains(hint);
      hint?.classList.remove("is-nav-hint");
      hint = link;
      hint.classList.add("is-nav-hint");
      positionHint(slide);
    }
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      hint.classList.remove("is-nav-hint");
      hint = null;
      visible.classList.remove("has-hint", "is-sliding");
    }, 1800);
  }

  function pointHint(event) {
    if (event.pointerType !== "touch") showHint(event.target.closest("a[href]"));
  }
  nav.addEventListener("pointerover", pointHint);
  nav.addEventListener("pointermove", pointHint);
  nav.addEventListener("focusin", event => showHint(event.target.closest("a[href]")));

  let current;
  function updateMenuLabel() {
    const chinese = document.documentElement.dataset.lang === "zh";
    const inMenu = hidden.contains(current.link);
    let label = chinese ? "更多导航" : "More links";
    if (inMenu) {
      const title = current.link.querySelector(chinese ? ".lang-zh" : ".lang-en");
      label += (chinese ? "，当前章节：" : "; current section: ") + title.textContent.trim();
      more.dataset.currentSection = current.target.id;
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
    if (current) updateMenuLabel();
    if (hint) positionHint(false);
    measureSections();
  }

  more.addEventListener("click", () => {
    setMenu(!menuOpen());
    showHint(current?.link);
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

  // Section offsets change with layout, not with each scroll frame.
  let threshold;
  const hashSection = () => sections.find(section => section.link.hash === location.hash);
  let destination = hashSection();
  let frame;
  function measureSections() {
    const y = scrollY;
    threshold = masthead.getBoundingClientRect().bottom + 24;
    for (const section of sections) {
      const margin = parseFloat(getComputedStyle(section.target).scrollMarginTop) || 0;
      section.top = section.target.getBoundingClientRect().top + y;
      section.scrollTop = Math.max(0, section.top - margin);
      threshold = Math.max(threshold, margin);
    }
    updateSection();
  }

  function updateSection(reveal = false) {
    const y = scrollY;
    const limit = document.documentElement.scrollHeight - innerHeight;
    const bottom = y > 0 && y >= limit - 3;
    // Short sections near the footer may never reach the top of the viewport.
    let next = sections[0];
    for (const section of sections) {
      if (section.top > y + threshold + 2) break;
      next = section;
    }
    if (bottom) next = sections[sections.length - 1];
    if (destination) next = destination;
    if (destination && destination.scrollTop < limit - 2 &&
        Math.abs(y - destination.scrollTop) < 2) destination = null;
    if (next !== current) {
      current?.link.removeAttribute("aria-current");
      current = next;
      current.link.setAttribute("aria-current", "location");
      updateMenuLabel();
      reveal = true;
    }
    if (reveal) showHint(current.link);
  }

  nav.addEventListener("click", event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    const section = sections.find(entry => entry.link === link);
    if (!section) return;
    event.preventDefault();
    closeMenu();
    destination = section;
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    if (event.detail === 0) {
      section.target.tabIndex = -1;
      section.target.focus({ preventScroll: true });
    }
    section.target.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
    updateSection(true);
  });

  window.addEventListener("scroll", () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      updateSection(true);
    });
  }, { passive: true });
  window.addEventListener("hashchange", () => {
    destination = hashSection();
    updateSection(true);
  });

  function followScroll() {
    if (!destination) return;
    destination = null;
    updateSection();
  }
  window.addEventListener("wheel", followScroll, { passive: true });
  window.addEventListener("touchstart", followScroll, { passive: true });
  window.addEventListener("pointerdown", event => {
    if (event.target === document.documentElement) followScroll();
  });
  window.addEventListener("keydown", event => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key) &&
        !event.target.closest("input, textarea, select, [contenteditable='true']")) followScroll();
  });

  const layout = new ResizeObserver(entries => {
    if (entries.some(entry => entry.target === nav)) fitMenu();
    else measureSections();
  });
  layout.observe(nav);
  layout.observe(document.getElementById("main"));
  new MutationObserver(changes => {
    if (changes.some(change => change.attributeName === "data-lang")) fitMenu();
    showHint(current?.link);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang", "data-theme"] });
  document.fonts.ready.then(fitMenu);
  window.addEventListener("load", measureSections);
})();
