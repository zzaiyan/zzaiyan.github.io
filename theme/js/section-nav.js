// Both navigation layouts share scroll tracking, activation and two independent highlights.
window.initSectionNav = function ({ nav, rail, links, sticky, proxy, onSelect, closeMenu }) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const entries = links.map(link => ({
    link, section: document.getElementById(decodeURIComponent(link.hash.slice(1))),
  })).filter(item => item.section);
  if (!entries.length) return;
  const byHash = () => entries.find(({ link }) => link.hash === location.hash);
  let current, hint, target, frame, timer, landing;

  function place(name, el) {
    if (!el?.offsetWidth || !rail.offsetWidth) return;
    let x = el.offsetLeft;
    let y = el.offsetTop;
    if (!rail.contains(el)) {
      const rect = el.getBoundingClientRect();
      const origin = rail.getBoundingClientRect();
      x = rect.left - origin.left;
      y = rect.top - origin.top;
    }
    for (const [key, value] of Object.entries({ x, y, w: el.offsetWidth, h: el.offsetHeight })) {
      rail.style.setProperty("--" + name + "-" + key, value + "px");
    }
  }

  function showHint(link) {
    hint = rail.contains(link) ? link : null;
    if (hint) place("hint", hint);
    rail.classList.toggle("has-hint", !!hint);
  }

  function select(entry) {
    if (current !== entry) {
      current?.link.removeAttribute("aria-current");
      current = entry;
      current.link.setAttribute("aria-current", "location");
    }
    place("tab", rail.contains(current.link) ? current.link : proxy);
    onSelect?.(current);
  }

  function offset(el) {
    return Math.max(sticky.getBoundingClientRect().bottom + 12,
      parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  }

  function follow() {
    frame = null;
    if (target) return;
    // Several short chapters can share the same bottom-clamped destination.
    if (landing && Math.abs(scrollY - landing.y) < 2) return;
    landing = null;
    const bottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const entry = bottom ? entries.at(-1) : entries.findLast(({ section }) =>
      section.getBoundingClientRect().top <= offset(section) + 2);
    if (current !== (entry || entries[0])) select(entry || entries[0]);
  }

  function refresh() {
    // Lazy-loaded figures above an anchor may move its final position.
    if (landing && Math.abs(scrollY - landing.y) < 2) align(landing.entry);
    follow();
    if (current) select(current);
    showHint(hint);
  }

  function align(entry) {
    const top = topOf(entry);
    if (Math.abs(scrollY - top) >= 2) window.scrollTo({ top, behavior: "instant" });
    landing = { entry, y: scrollY };
  }

  function settle() {
    clearTimeout(timer);
    if (target) align(target);
    target = null;
    follow();
  }

  function interrupt() {
    landing = null;
    if (!target) return;
    target = null;
    window.scrollTo({ top: scrollY, behavior: "instant" });
    settle();
  }

  function scroll() {
    if (target) {
      clearTimeout(timer);
      timer = setTimeout(settle, 180);
    } else if (!frame) {
      frame = requestAnimationFrame(follow);
    }
  }

  function topOf(entry) {
    return Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0,
      scrollY + entry.section.getBoundingClientRect().top - offset(entry.section)));
  }

  function jump(entry, instant = false) {
    landing = null;
    target = entry;
    select(entry);
    window.scrollTo({ top: topOf(entry), behavior: instant || motion.matches ? "instant" : "smooth" });
    scroll();
  }

  nav.addEventListener("click", event => {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest("a[href]");
    const entry = entries.find(item => item.link === link);
    if (!entry) {
      if (link?.hash === "#top") interrupt();
      return;
    }
    event.preventDefault();
    closeMenu();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    if (!event.detail) {
      if (!entry.section.hasAttribute("tabindex")) entry.section.tabIndex = -1;
      entry.section.focus({ preventScroll: true });
    }
    jump(entry);
  });
  rail.addEventListener("pointerover", e => {
    if (e.pointerType !== "touch") showHint(e.target.closest("a"));
  });
  rail.addEventListener("pointerleave", () => showHint(null));
  rail.addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible")) showHint(e.target.closest("a"));
  });
  rail.addEventListener("focusout", () => showHint(null));
  addEventListener("scroll", scroll, { passive: true });
  addEventListener("scrollend", () => {
    // Ignore a late scrollend from a superseded jump.
    if (target && Math.abs(scrollY - topOf(target)) < 2) settle();
  });
  for (const kind of ["wheel", "touchstart"]) addEventListener(kind, interrupt, { passive: true });
  addEventListener("pointerdown", e => { if (e.target === document.documentElement) interrupt(); });
  addEventListener("keydown", e => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key) &&
        !e.target.closest("input, select, textarea, [contenteditable=true]")) interrupt();
  });
  addEventListener("hashchange", () => {
    const entry = byHash();
    if (entry) jump(entry, true);
    else interrupt();
  });
  addEventListener("pageshow", e => {
    const entry = byHash();
    if (!e.persisted && entry && performance.getEntriesByType("navigation")[0]?.type !== "back_forward") {
      jump(entry, true);
    } else refresh();
  });
  const resize = new ResizeObserver(refresh);
  [rail, document.querySelector("main, #main"), ...links].filter(Boolean).forEach(el => resize.observe(el));
  addEventListener("resize", refresh);
  document.fonts.ready.then(refresh);
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
  refresh();
  return refresh;
};
