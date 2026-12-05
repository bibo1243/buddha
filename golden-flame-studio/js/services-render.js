(function () {
  async function loadJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  }

  function rowHTML(item, opts = {}) {
    const { pick, formatMoney } = window.GFS;
    const price = formatMoney(item.priceTwd);
    const bookHref = opts.bookBase
      ? `${opts.bookBase}?service=${encodeURIComponent(item.id)}`
      : `booking.html?service=${encodeURIComponent(item.id)}`;
    return `
      <article class="service-row" data-service-id="${item.id}">
        <div class="service-num">${String(item.number).padStart(2, "0")}</div>
        <div>
          <h3>${pick(item.name)}</h3>
          <p>${pick(item.summary)}</p>
          <p class="muted" style="margin-top:0.45rem">${pick(item.delivery)}</p>
        </div>
        <div class="service-meta">
          <span>${price}</span>
          <small><a href="${bookHref}">${
            window.GFS.currentLang() === "en" ? "Book / Register" : "預約／報名"
          }</a></small>
        </div>
      </article>
    `;
  }

  async function renderServices(targetSelector, options = {}) {
    const el = document.querySelector(targetSelector);
    if (!el) return;
    const data = await loadJSON(options.configPath || "config/services.json");
    const bookBase = options.bookBase || "booking.html";

    const paint = () => {
      const bookable = data.bookable.map((item) => rowHTML(item, { bookBase })).join("");
      const courses = data.courses.map((item) => rowHTML(item, { bookBase })).join("");
      el.innerHTML = `
        <div class="service-list">${bookable}</div>
        <div class="category-banner">${window.GFS.pick(data.category.name)}</div>
        <p class="muted" style="margin:0 0 1rem">${window.GFS.pick(data.category.summary)}</p>
        <div class="service-list">${courses}</div>
      `;
    };

    paint();
    window.addEventListener("gfs:lang", paint);
    return data;
  }

  window.GFS = Object.assign(window.GFS || {}, { loadJSON, renderServices });
})();
