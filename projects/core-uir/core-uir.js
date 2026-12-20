(() => {
  const frame = document.querySelector(".core-frame");
  const range = document.getElementById("core-range");
  const samples = document.querySelectorAll(".core-samples button");
  const captions = document.querySelectorAll("[data-caption]");
  const setSplit = () => {
    const value = range.valueAsNumber;
    frame.style.setProperty("--split", value + "%");
    frame.dataset.edge = value < 21 ? "left" : value > 70 ? "right" : "";
  };
  range.addEventListener("input", setSplit);
  setSplit();

  // Keep the previous pair visible until both new images are ready.
  let selected;
  for (const button of samples) {
    button.addEventListener("click", async () => {
      selected = button;
      const id = button.dataset.sample;
      const input = new Image();
      const output = new Image();
      input.src = id + "-input.png";
      output.src = id + "-ours.png";
      try {
        await Promise.all([input.decode(), output.decode()]);
      } catch {
        if (selected === button) document.getElementById("core-error").hidden = false;
        return;
      }
      if (selected !== button) return;
      document.getElementById("core-error").hidden = true;
      frame.querySelector(".core-input").src = input.src;
      frame.querySelector(".core-output").src = output.src;
      for (const item of samples) item.setAttribute("aria-pressed", String(item === button));
      for (const caption of captions) caption.hidden = caption.dataset.caption !== id;
      range.value = 45;
      setSplit();
    });
  }

  const copy = document.getElementById("core-copy");
  const bib = document.getElementById("core-bib");
  const original = copy.innerHTML;
  let timer;
  copy.addEventListener("click", async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(bib.textContent);
      copy.innerHTML = '<span class="lang-en">Copied</span><span class="lang-zh">已复制</span>';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(bib);
      copy.innerHTML = '<span class="lang-en">Selected · Copy manually</span><span class="lang-zh">已选中，请手动复制</span>';
    }
    timer = setTimeout(() => { copy.innerHTML = original; }, 2600);
  });
})();
