(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const growthPages = new Set([
    "growth.html",
    "growth-yu-guang.html",
    "growth-love-factory.html",
    "growth-akasha-chakra.html",
  ]);

  document.querySelectorAll(".site-nav a[data-page]").forEach((link) => {
    if (link.getAttribute("data-page") === path) {
      link.setAttribute("aria-current", "page");
    }
  });

  const growthGroup = document.querySelector('[data-nav-group="growth"]');
  const growthToggle = document.querySelector("[data-growth-toggle]");
  const growthMenu = document.getElementById("growth-submenu");

  if (growthGroup && growthPages.has(path)) {
    growthGroup.classList.add("is-active");
  }

  function setGrowthOpen(open) {
    if (!growthGroup || !growthToggle || !growthMenu) return;
    growthGroup.classList.toggle("open", open);
    growthToggle.setAttribute("aria-expanded", open ? "true" : "false");
    growthMenu.hidden = !open;
  }

  if (growthToggle && growthMenu) {
    growthToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setGrowthOpen(growthMenu.hidden);
    });

    document.addEventListener("click", (event) => {
      if (!growthGroup.contains(event.target)) {
        setGrowthOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setGrowthOpen(false);
    });
  }

  updateCartBadge();
})();

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("aisaliya-cart") || "[]");
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem("aisaliya-cart", JSON.stringify(items));
  updateCartBadge();
}

function updateCartBadge() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(count);
    el.hidden = count === 0;
  });
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  showToast(`已加入購物車：${product.name}`);
}

window.AisaliyaCart = {
  getCart,
  saveCart,
  updateCartBadge,
  addToCart,
  showToast,
};
