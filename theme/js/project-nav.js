(() => {
  const nav = document.querySelector(".project-nav");
  const menu = nav.querySelector("#menu");
  const chapters = nav.querySelector("#chapters");
  const links = [...chapters.querySelectorAll("a")];
  const mobile = matchMedia("(max-width: 720px)");
  const closeMenu = () => menu.setAttribute("aria-expanded", "false");
  const refresh = window.initSectionNav({ nav, rail: chapters, links, sticky: nav, closeMenu });
  mobile.addEventListener("change", closeMenu);
  menu.addEventListener("click", () => {
    const opening = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(opening));
    if (opening) refresh();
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
})();
