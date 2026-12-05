(function () {
  const STORAGE_KEY = "gfs-bookings";

  function getBookings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveBooking(entry) {
    const all = getBookings();
    all.push(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }

  function takenSeats(slotId) {
    return getBookings().filter((b) => b.slotId === slotId && b.status === "paid").length;
  }

  async function initBooking(rootSelector) {
    const root = document.querySelector(rootSelector);
    if (!root) return;

    const [services, schedule] = await Promise.all([
      window.GFS.loadJSON("config/services.json"),
      window.GFS.loadJSON("config/schedule.json"),
    ]);

    const catalog = [...services.bookable, ...services.courses];
    const params = new URLSearchParams(location.search);
    const preset = params.get("service");

    root.innerHTML = `
      <div class="booking-layout">
        <form class="panel" id="booking-form" novalidate>
          <div class="field">
            <label for="service"><span data-i18n-zh>選擇服務</span><span data-i18n-en>Choose a service</span></label>
            <select id="service" name="service" required></select>
          </div>
          <div class="field">
            <label><span data-i18n-zh>可選時段／梯次</span><span data-i18n-en>Available slots / cohorts</span></label>
            <div class="slot-list" id="slot-list"></div>
          </div>
          <div class="field">
            <label for="name"><span data-i18n-zh>姓名</span><span data-i18n-en>Name</span></label>
            <input id="name" name="name" required autocomplete="name" placeholder="Elumina guest" />
          </div>
          <div class="field">
            <label for="email"><span data-i18n-zh>Email</span><span data-i18n-en>Email</span></label>
            <input id="email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" />
          </div>
          <div class="field">
            <label for="phone"><span data-i18n-zh>電話（選填）</span><span data-i18n-en>Phone (optional)</span></label>
            <input id="phone" name="phone" type="tel" autocomplete="tel" />
          </div>
          <div class="field">
            <label for="note"><span data-i18n-zh>備註</span><span data-i18n-en>Notes</span></label>
            <textarea id="note" name="note" rows="3"></textarea>
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%">
            <span data-i18n-zh>確認並全額付款（示意）</span>
            <span data-i18n-en>Confirm & pay in full (demo)</span>
          </button>
          <div class="notice" id="form-note">
            <span data-i18n-zh>此為占位金流：按下後會在本機記錄一筆「已付款」預約，不會真正扣款。</span>
            <span data-i18n-en>Placeholder payment: this records a local “paid” booking and does not charge a card.</span>
          </div>
          <div id="form-msg" hidden></div>
        </form>
        <aside class="panel" id="summary">
          <p class="muted"><span data-i18n-zh>訂單摘要</span><span data-i18n-en>Order summary</span></p>
          <h2 id="sum-title" style="margin:0.2rem 0 0.6rem;font-family:var(--font-display);font-weight:400;color:#fff4d8;font-size:1.6rem"></h2>
          <p id="sum-desc" class="muted"></p>
          <p class="price-tag" id="sum-price"></p>
          <p class="muted" id="sum-meta"></p>
        </aside>
      </div>
    `;

    const serviceSelect = root.querySelector("#service");
    const slotList = root.querySelector("#slot-list");
    const form = root.querySelector("#booking-form");
    const msg = root.querySelector("#form-msg");

    function fillServices() {
      serviceSelect.innerHTML = catalog
        .map((item) => `<option value="${item.id}">${window.GFS.pick(item.name)}</option>`)
        .join("");
      if (preset && catalog.some((c) => c.id === preset)) serviceSelect.value = preset;
    }

    function currentService() {
      return catalog.find((c) => c.id === serviceSelect.value);
    }

    function optionsFor(service) {
      if (!service) return [];
      if (service.type === "course") {
        return schedule.courseRounds
          .filter((r) => r.serviceId === service.id)
          .map((r) => ({
            id: r.id,
            label: `${window.GFS.pick(r.title)} · ${window.GFS.formatWhen(r.start)}`,
            seats: r.seats,
            start: r.start,
          }));
      }
      return schedule.slots
        .filter((s) => s.serviceId === service.id)
        .map((s) => ({
          id: s.id,
          label: window.GFS.formatWhen(s.start),
          seats: s.seats,
          start: s.start,
        }));
    }

    function paintSlots() {
      const service = currentService();
      const options = optionsFor(service);
      if (!options.length) {
        slotList.innerHTML = `<p class="muted">${
          window.GFS.currentLang() === "en"
            ? "No open slots in config yet. Add them in schedule.json."
            : "設定檔尚無可選時段，請在 schedule.json 新增。"
        }</p>`;
        return;
      }
      slotList.innerHTML = options
        .map((opt, idx) => {
          const left = Math.max(0, opt.seats - takenSeats(opt.id));
          const disabled = left <= 0;
          return `
            <label class="slot-option">
              <input type="radio" name="slotId" value="${opt.id}" ${idx === 0 && !disabled ? "checked" : ""} ${
                disabled ? "disabled" : ""
              } required />
              <span>
                <strong>${opt.label}</strong><br />
                <span class="muted">${
                  window.GFS.currentLang() === "en" ? `Seats left: ${left}` : `剩餘名額：${left}`
                }</span>
              </span>
            </label>
          `;
        })
        .join("");
    }

    function paintSummary() {
      const service = currentService();
      if (!service) return;
      root.querySelector("#sum-title").textContent = window.GFS.pick(service.name);
      root.querySelector("#sum-desc").textContent = window.GFS.pick(service.summary);
      root.querySelector("#sum-price").textContent = window.GFS.formatMoney(service.priceTwd);
      const meta =
        service.type === "course"
          ? window.GFS.currentLang() === "en"
            ? `${service.sessions || "—"} sessions · course registration`
            : `${service.sessions || "—"} 堂 · 課程報名`
          : window.GFS.currentLang() === "en"
            ? `${service.durationMinutes} min · session booking`
            : `${service.durationMinutes} 分鐘 · 療癒預約`;
      root.querySelector("#sum-meta").textContent = `${meta} · ${window.GFS.pick(service.delivery)}`;
    }

    function refresh() {
      fillServices();
      paintSlots();
      paintSummary();
    }

    serviceSelect.addEventListener("change", () => {
      paintSlots();
      paintSummary();
    });
    window.addEventListener("gfs:lang", refresh);
    refresh();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      msg.hidden = true;
      const service = currentService();
      const slotId = new FormData(form).get("slotId");
      if (!service || !slotId) {
        msg.hidden = false;
        msg.className = "notice err";
        msg.textContent =
          window.GFS.currentLang() === "en" ? "Please choose a slot." : "請選擇時段或梯次。";
        return;
      }
      const left =
        (optionsFor(service).find((o) => o.id === slotId)?.seats || 0) - takenSeats(slotId);
      if (left <= 0) {
        msg.hidden = false;
        msg.className = "notice err";
        msg.textContent =
          window.GFS.currentLang() === "en" ? "That slot is full." : "此時段名額已滿。";
        paintSlots();
        return;
      }

      const entry = {
        id: `bk_${Date.now()}`,
        status: "paid",
        paidAt: new Date().toISOString(),
        serviceId: service.id,
        serviceName: window.GFS.pick(service.name),
        slotId,
        amountTwd: service.priceTwd,
        placeholderPayment: true,
        guest: {
          name: form.name.value.trim(),
          email: form.email.value.trim(),
          phone: form.phone.value.trim(),
          note: form.note.value.trim(),
        },
      };
      saveBooking(entry);
      msg.hidden = false;
      msg.className = "notice ok";
      msg.innerHTML =
        window.GFS.currentLang() === "en"
          ? `Payment recorded (demo). Reference <strong>${entry.id}</strong>. Check your email inbox in real life once a PSP is connected.`
          : `已記錄示意付款。訂單編號 <strong>${entry.id}</strong>。接上真實金流後，會再寄確認信。`;
      form.reset();
      if (preset) serviceSelect.value = preset;
      paintSlots();
      paintSummary();
    });
  }

  window.GFS = Object.assign(window.GFS || {}, { initBooking });
})();
