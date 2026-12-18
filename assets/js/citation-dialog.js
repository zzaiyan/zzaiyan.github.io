(() => {
  const modal = document.querySelector(".citation-modal");
  const panel = modal.querySelector(".citation-modal__panel");
  const key = modal.querySelector(".citation-modal__key");
  const tablist = modal.querySelector('[role="tablist"]');
  const tabs = Array.from(tablist.children);
  const content = modal.querySelector(".citation-code");
  const code = content.querySelector("code");
  const dismiss = modal.querySelector(".citation-dismiss-btn");
  const download = modal.querySelector(".citation-download-btn");
  const copy = modal.querySelector(".citation-copy-btn");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let entry;
  let trigger;
  let selected;
  let copyTimer;

  const copyStates = {
    idle: ["copy", "Copy", "复制"],
    copied: ["check", "Copied", "已复制"],
    error: ["exclamation-circle", "Copy failed", "复制失败"],
  };

  function setCopyState(state) {
    clearTimeout(copyTimer);
    const [icon, en, zh] = copyStates[state];
    copy.classList.toggle("is-copied", state === "copied");
    copy.classList.toggle("is-error", state === "error");
    copy.querySelector("i").className = "fas fa-" + icon;
    copy.querySelector(".lang-en").textContent = en;
    copy.querySelector(".lang-zh").textContent = zh;
    if (state !== "idle") copyTimer = setTimeout(() => setCopyState("idle"), 2000);
  }

  function selectTab(tab) {
    const changed = modal.open && tab !== selected;
    selected = tab;
    const index = tabs.indexOf(tab);
    tablist.style.setProperty("--tab-index", index);
    tablist.style.setProperty("--tab-col", index % 3);
    tablist.style.setProperty("--tab-row", Math.floor(index / 3));
    for (const item of tabs) {
      item.tabIndex = item === tab ? 0 : -1;
      item.setAttribute("aria-selected", String(item === tab));
    }
    const { format, extension } = tab.dataset;
    content.dataset.format = format;
    content.setAttribute("aria-labelledby", tab.id);
    code.textContent = entry.formats[format];
    content.scrollTo(0, 0);
    download.disabled = !extension;
    if (changed && !reducedMotion.matches) {
      content.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
    }
    setCopyState("idle");
  }

  function show(paperKey, button = document.activeElement) {
    if (!window.CitationDatabase?.[paperKey]?.formats) {
      console.error("Missing citation data for", paperKey);
      return;
    }
    entry = window.CitationDatabase[paperKey];
    trigger = button;
    key.textContent = paperKey;
    tablist.setAttribute("aria-label", document.documentElement.dataset.lang === "zh" ? "引用格式" : "Citation format");
    modal.classList.remove("is-closing");
    selectTab(tabs[0]);
    modal.showModal();
    panel.scrollTo(0, 0);
  }

  async function close() {
    if (modal.classList.contains("is-closing")) return;
    modal.classList.add("is-closing");
    // With reduced motion there is no exit animation to wait for.
    const exit = panel.getAnimations().find(animation => animation.animationName === "citationPanelOut");
    if (exit) await exit.finished.catch(() => {});
    if (!modal.classList.contains("is-closing")) return;
    clearTimeout(copyTimer);
    modal.close();
    modal.classList.remove("is-closing");
    trigger?.focus({ preventScroll: true });
  }

  for (const tab of tabs) {
    tab.id = "format-" + tab.dataset.format;
    tab.setAttribute("aria-controls", content.id);
    tab.addEventListener("click", () => selectTab(tab));
  }

  tablist.addEventListener("keydown", event => {
    const index = tabs.indexOf(selected);
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(tabs[next]);
    selected.focus();
  });

  copy.addEventListener("click", async () => {
    const text = code.textContent;
    try {
      await navigator.clipboard.writeText(text);
      if (modal.open && text === code.textContent) setCopyState("copied");
    } catch {
      if (!modal.open || text !== code.textContent) return;
      window.getSelection().selectAllChildren(code);
      setCopyState("error");
    }
  });

  download.addEventListener("click", () => {
    const blob = new Blob([code.textContent], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = key.textContent + "." + selected.dataset.extension;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  modal.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    if (event.shiftKey && event.target === dismiss) {
      event.preventDefault();
      copy.focus();
    } else if (!event.shiftKey && event.target === copy) {
      event.preventDefault();
      dismiss.focus();
    }
  });
  modal.addEventListener("cancel", event => {
    event.preventDefault();
    close();
  });
  dismiss.addEventListener("click", close);
  modal.addEventListener("click", event => {
    if (event.target === modal) close();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-cite]");
    if (button) show(button.dataset.cite, button);
  });
  window.CitationDialog = { show };
})();
