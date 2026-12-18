(() => {
  const root = document.documentElement;
  const lang = document.getElementById("lang-toggle");
  const theme = document.getElementById("theme-toggle");

  function updateControls() {
    const chinese = root.dataset.lang === "zh";
    const dark = root.dataset.theme === "dark";
    root.lang = chinese ? "zh-CN" : "en";
    lang.textContent = chinese ? "EN" : "中文";
    lang.setAttribute("aria-label", chinese ? "Switch to English" : "切换到中文");
    theme.setAttribute("aria-label", chinese ? "深色模式" : "Dark mode");
    theme.setAttribute("aria-pressed", String(dark));
    theme.querySelector("i").className = dark ? "fas fa-sun" : "fas fa-moon";
    document.querySelector('meta[name="theme-color"]').content = dark ? "#181818" : "#ffffff";
  }

  function setPreference(key, value) {
    root.dataset[key] = value;
    updateControls();
    try { localStorage.setItem("homepage." + key, value); } catch {}
  }

  lang.addEventListener("click", () => setPreference("lang", root.dataset.lang === "zh" ? "en" : "zh"));
  theme.addEventListener("click", () => setPreference("theme", root.dataset.theme === "dark" ? "light" : "dark"));
  updateControls();
})();
