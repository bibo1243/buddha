(function () {
  const PRODUCTS = [
    {
      id: "essence-rose",
      name: "玫瑰光花精",
      desc: "溫柔安撫情緒波動，適合自我探索後的整合陪伴。",
      price: 1280,
      visual: "Rose",
    },
    {
      id: "lotus-oil",
      name: "金蓮護心精油滾珠",
      desc: "粉金調香氣，日常提醒自己回到身體與呼吸。",
      price: 980,
      visual: "Lotus",
    },
    {
      id: "blanket-mini",
      name: "療癒毯迷你版（佔位）",
      desc: "攜帶式療癒毯概念商品，細節與規格將再更新。",
      price: 2680,
      visual: "Blanket",
    },
    {
      id: "card-deck",
      name: "阿卡莎花卡練習組",
      desc: "居家自我對話練習組，含引導卡與簡要說明。",
      price: 1580,
      visual: "Cards",
    },
  ];

  const catalog = document.querySelector("[data-product-catalog]");
  const cartItemsEl = document.querySelector("[data-cart-items]");
  const cartEmptyEl = document.querySelector("[data-cart-empty]");
  const cartTotalEl = document.querySelector("[data-cart-total]");
  const checkoutForm = document.querySelector("[data-checkout-form]");

  if (catalog) {
    catalog.innerHTML = PRODUCTS.map(
      (p) => `
      <article class="product" data-product-id="${p.id}">
        <div class="product-visual" aria-hidden="true">${p.visual}</div>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="price">NT$ ${p.price.toLocaleString("zh-TW")}</div>
        <button type="button" class="btn btn-primary" data-add="${p.id}">加入購物車</button>
      </article>`
    ).join("");

    catalog.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-add]");
      if (!btn) return;
      const product = PRODUCTS.find((p) => p.id === btn.getAttribute("data-add"));
      if (product) window.AisaliyaCart.addToCart(product);
      renderCart();
    });
  }

  function renderCart() {
    if (!cartItemsEl) return;
    const cart = window.AisaliyaCart.getCart();
    if (!cart.length) {
      cartItemsEl.innerHTML = "";
      if (cartEmptyEl) cartEmptyEl.hidden = false;
      if (cartTotalEl) cartTotalEl.textContent = "NT$ 0";
      return;
    }
    if (cartEmptyEl) cartEmptyEl.hidden = true;
    cartItemsEl.innerHTML = cart
      .map(
        (item) => `
      <div class="cart-item" data-id="${item.id}">
        <div>
          <strong>${item.name}</strong>
          <div class="note">NT$ ${item.price.toLocaleString("zh-TW")} × ${item.qty}</div>
        </div>
        <div>
          <span>NT$ ${(item.price * item.qty).toLocaleString("zh-TW")}</span>
          <button type="button" data-remove="${item.id}" aria-label="移除 ${item.name}">移除</button>
        </div>
      </div>`
      )
      .join("");
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (cartTotalEl) cartTotalEl.textContent = `NT$ ${total.toLocaleString("zh-TW")}`;
  }

  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove]");
      if (!btn) return;
      const next = window.AisaliyaCart.getCart().filter(
        (item) => item.id !== btn.getAttribute("data-remove")
      );
      window.AisaliyaCart.saveCart(next);
      renderCart();
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const cart = window.AisaliyaCart.getCart();
      if (!cart.length) {
        window.AisaliyaCart.showToast("購物車是空的，請先選購產品");
        return;
      }
      const data = new FormData(checkoutForm);
      const name = String(data.get("name") || "").trim();
      if (!name) {
        window.AisaliyaCart.showToast("請留下姓名，方便後續確認");
        return;
      }
      window.AisaliyaCart.saveCart([]);
      renderCart();
      checkoutForm.reset();
      window.AisaliyaCart.showToast("訂單已記錄（模擬）。請透過 LINE 完成確認與付款。");
      setTimeout(() => {
        window.location.href = "#line-placeholder";
      }, 900);
    });
  }

  renderCart();
})();
