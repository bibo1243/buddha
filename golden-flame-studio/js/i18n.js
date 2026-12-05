(function () {
  const KEY = "gfs-lang";

  function currentLang() {
    return localStorage.getItem(KEY) || "zh";
  }

  function setLang(lang) {
    const next = lang === "en" ? "en" : "zh";
    localStorage.setItem(KEY, next);
    document.documentElement.lang = next === "zh" ? "zh-Hant" : "en";
    document.documentElement.dataset.lang = next;
    document.querySelectorAll("[data-lang-label]").forEach((el) => {
      el.textContent = next === "zh" ? "EN" : "中文";
    });
    window.dispatchEvent(new CustomEvent("gfs:lang", { detail: { lang: next } }));
  }

  function toggleLang() {
    setLang(currentLang() === "zh" ? "en" : "zh");
  }

  function pick(obj) {
    if (!obj || typeof obj !== "object") return obj;
    const lang = currentLang();
    return obj[lang] ?? obj.zh ?? obj.en ?? "";
  }

  function formatMoney(twd) {
    const n = Number(twd) || 0;
    if (currentLang() === "en") return `NT$ ${n.toLocaleString("en-US")} (placeholder)`;
    return `NT$ ${n.toLocaleString("zh-TW")}（占位價）`;
  }

  function formatWhen(iso) {
    try {
      const d = new Date(iso);
      const locale = currentLang() === "en" ? "en-US" : "zh-TW";
      return new Intl.DateTimeFormat(locale, {
        timeZone: "Asia/Taipei",
        year: "numeric",
        month: "short",
        day: "numeric",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    } catch {
      return iso;
    }
  }

  window.GFS = Object.assign(window.GFS || {}, {
    currentLang,
    setLang,
    toggleLang,
    pick,
    formatMoney,
    formatWhen,
  });

  document.addEventListener("DOMContentLoaded", () => {
    setLang(currentLang());
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", toggleLang);
    });
  });
})();
