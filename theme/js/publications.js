(() => {
  const publications = document.querySelector(".publications");
  if (!publications) return;
  const controls = publications.querySelector(".pub-controls");
  const groups = publications.querySelectorAll(".pub-group");
  const toggle = controls.querySelector(".pub-filter-toggle");
  const panel = controls.querySelector("#pub-filters");
  const badge = toggle.querySelector(".pub-filter-count");
  const summary = controls.querySelector(".pub-filter-summary");
  const matched = summary.querySelector(".pub-matched");
  const authorship = controls.querySelector(".pub-role");
  const view = controls.querySelector(".pub-view");
  const papers = Array.from(publications.querySelectorAll("article"), element => ({
    element,
    role: element.querySelector("[data-first-author]") ? "first" : "other",
    type: element.closest(".pub-group").id,
    year: element.dataset.year
  }));
  const filters = ["role", "type", "year"].map(key => ({
    key,
    inputs: Array.from(controls.querySelectorAll(`[name="pub-${key}"]`)),
    chip: summary.querySelector(`[data-clear="${key}"]`)
  }));

  // Segment widths depend on the language, the loaded font and the current counts.
  function alignSelection(group) {
    const label = group.querySelector("input:checked").parentElement;
    const indicator = group.querySelector(".pub-selection");
    indicator.style.transform = `translateX(${label.offsetLeft}px)`;
    indicator.style.width = `${label.offsetWidth}px`;
  }

  const sizes = new ResizeObserver(entries => {
    for (const group of new Set(entries.map(entry => entry.target.parentElement))) alignSelection(group);
  });
  for (const group of [authorship, view]) {
    const indicator = document.createElement("span");
    indicator.className = "pub-selection";
    group.prepend(indicator);
    for (const label of group.querySelectorAll("label")) sizes.observe(label);
  }

  function updateSummary() {
    let count = 0;
    for (const { inputs, chip } of filters) {
      if (!chip) continue;
      const selected = inputs.find(input => input.checked);
      chip.hidden = selected.value === "all" || !panel.inert;
      if (selected.value !== "all") count++;
      if (!chip.hidden) {
        const label = selected.parentElement.querySelector(".pub-option-label");
        chip.querySelector(".pub-chip-value").replaceChildren(label.cloneNode(true));
      }
    }
    badge.textContent = count;
    badge.hidden = summary.hidden = !count;
  }

  function update() {
    const active = filters.map(({ key, inputs }) => ({
      key, value: inputs.find(input => input.checked).value
    }));
    const matches = (paper, except) =>
      active.every(({ key, value }) => key === except || value === "all" || paper[key] === value);

    // Count alternatives against the other filters so a selection can be changed directly.
    for (const { key, inputs } of filters) {
      const counts = { all: 0 };
      for (const paper of papers) {
        if (!matches(paper, key)) continue;
        counts.all++;
        counts[paper[key]] = (counts[paper[key]] || 0) + 1;
      }
      for (const input of inputs) {
        const count = counts[input.value] || 0;
        input.disabled = count === 0;
        input.parentElement.querySelector(".pub-count").textContent = count;
      }
    }
    let visible = 0;
    for (const paper of papers) {
      paper.element.hidden = !matches(paper);
      if (!paper.element.hidden) visible++;
    }
    matched.textContent = visible;
    const singleType = active.some(({ key, value }) => key === "type" && value !== "all");
    publications.classList.toggle("is-type-filtered", singleType);
    for (const group of groups) {
      group.hidden = !group.querySelector("article:not([hidden])");
    }
    updateSummary();
    alignSelection(authorship);
  }

  function clear(key) {
    for (const filter of filters) {
      if (key === "all" || key === filter.key) filter.inputs.find(input => input.value === "all").checked = true;
    }
    update();
  }
  toggle.addEventListener("click", () => {
    panel.inert = !panel.inert;
    toggle.setAttribute("aria-expanded", String(!panel.inert));
    updateSummary();
  });
  summary.addEventListener("click", event => {
    const button = event.target.closest("[data-clear]");
    if (!button) return;
    clear(button.dataset.clear);
    toggle.focus({ preventScroll: true });
  });
  const list = controls.querySelector('[name="pub-view"][value="list"]');
  function updateView() {
    publications.classList.toggle("is-list", list.checked);
    alignSelection(view);
  }
  controls.addEventListener("change", event => {
    if (event.target.name === "pub-view") updateView();
    else update();
  });
  controls.hidden = !papers.length;
  updateView();
  update();

  // Reveal the destination before native anchor navigation, even for a repeated hash.
  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!publications.contains(target) || !target.closest("[hidden]")) return;
    clear("all");
    return target;
  }
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    reveal(link.hash);
    if (!link.closest(".news-timeline") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paper = document.getElementById(link.hash.slice(1));
    if (!paper?.matches(".pub-group article")) return;
    const target = list.checked ? paper.querySelector(".pub-title") : paper;
    const highlight = { backgroundColor: "var(--palette-blue-soft)", borderColor: "var(--palette-blue-text)" };
    target.animate([highlight, { ...highlight, offset: 0.22 }, {}], { duration: 1200 });
  });
  window.addEventListener("hashchange", () => reveal(location.hash)?.scrollIntoView());
})();

(() => {
  const viewer = document.createElement("dialog");
  viewer.className = "figure-viewer";
  viewer.innerHTML = `
    <button type="button" autofocus><i class="fas fa-times" aria-hidden="true"></i>
      <span class="visually-hidden"><span class="lang-en">Close</span><span class="lang-zh">关闭</span></span>
    </button>
    <a class="figure-viewer__original" target="_blank" rel="noopener">
      <span class="lang-en">Open full size</span><span class="lang-zh">查看原图</span> ↗
    </a>
    <img alt="">
  `;
  document.body.append(viewer);
  viewer.addEventListener("click", event => {
    if (!event.target.closest("a")) viewer.close();
  });

  for (const link of document.querySelectorAll(".publication-figure")) {
    const image = link.querySelector("img");
    // Reuse the loaded thumbnail so the blur never triggers an eager request.
    const fill = () => link.style.setProperty("--figure-image", 'url("' + image.currentSrc + '")');
    if (image.complete && image.naturalWidth) fill();
    else image.addEventListener("load", fill, { once: true });

    link.addEventListener("click", event => {
      if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const title = link.closest("article").querySelector(".pub-title").textContent;
      viewer.setAttribute("aria-label", title);
      viewer.querySelector("img").src = link.href;
      viewer.querySelector("a").href = link.href;
      viewer.showModal();
    });
  }
})();
