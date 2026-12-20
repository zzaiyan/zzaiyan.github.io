(() => {
  const nav = document.querySelector(".project-nav");
  const menu = nav.querySelector("#menu");
  const chapters = nav.querySelector("#chapters");
  const links = [...chapters.querySelectorAll("a")];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const mobile = matchMedia("(max-width: 720px)");
  let current, target, frame, timeout;

  function markSection() {
    frame = null;
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = bottom ? links.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .3 + 20);
    const next = target || links[Math.max(0, index)];
    if (current !== next) {
      current?.removeAttribute("aria-current");
      next.setAttribute("aria-current", "location");
      current = next;
    }
    if (!next.offsetWidth) return;
    chapters.style.setProperty("--tab-x", next.offsetLeft + "px");
    chapters.style.setProperty("--tab-y", next.offsetTop + "px");
    chapters.style.setProperty("--tab-w", next.offsetWidth + "px");
    chapters.style.setProperty("--tab-h", next.offsetHeight + "px");
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(markSection);
  }

  // During an anchor jump, slide directly to the destination. Resume tracking
  // the viewport as soon as scrolling stops, including interrupted jumps.
  function settle() {
    clearTimeout(timeout);
    target = null;
    schedule();
  }
  function onScroll() {
    if (!target) return schedule();
    clearTimeout(timeout);
    timeout = setTimeout(settle, 160);
  }
  links.forEach((link, index) => link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    target = link;
    schedule();
    onScroll();
    if (!event.detail) {
      sections[index].tabIndex = -1;
      sections[index].focus({ preventScroll: true });
    }
  }));
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("scrollend", settle);
  addEventListener("resize", schedule);
  const observer = new ResizeObserver(schedule);
  [document.querySelector("main"), chapters, ...links].forEach(el => observer.observe(el));
  document.fonts.ready.then(schedule);
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-lang"]
  });
  addEventListener("pageshow", () => {
    // Restore a deep link even after a reload during smooth scrolling.
    if (location.hash && performance.getEntriesByType("navigation")[0]?.type === "reload") {
      sections.find(node => "#" + node.id === location.hash)?.scrollIntoView({ behavior: "instant" });
    }
    schedule();
  });

  const closeMenu = () => menu.setAttribute("aria-expanded", "false");
  mobile.addEventListener("change", closeMenu);
  menu.addEventListener("click", () => {
    const opening = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(opening));
    if (opening) schedule();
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
  markSection();
})();

