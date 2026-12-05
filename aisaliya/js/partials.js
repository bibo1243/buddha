/** Shared header/footer injection for consistent nav across pages. */
(function () {
  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");

  if (header) {
    header.outerHTML = `
<header class="site-header">
  <div class="header-inner">
    <a class="brand-mark" href="index.html" aria-label="Aisaliya 愛莎莉亞 首頁">
      <img src="assets/motif.svg" alt="" width="42" height="42" />
      <span class="brand-text">
        <span class="en">Aisaliya</span>
        <span class="zh">愛莎莉亞</span>
      </span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">選單</button>
    <nav id="site-nav" class="site-nav" aria-label="主要">
      <a href="index.html" data-page="index.html">首頁</a>
      <a href="about.html" data-page="about.html">關於我</a>
      <a href="growth.html" data-page="growth.html">自我成長</a>
      <a href="explore.html" data-page="explore.html">自我探索</a>
      <a href="fengshui.html" data-page="fengshui.html">空間風水</a>
      <a href="free.html" data-page="free.html">免費服務</a>
      <a href="products.html" data-page="products.html">產品</a>
      <a href="shop.html" data-page="shop.html">購物系統 <span class="cart-badge" data-cart-count hidden>0</span></a>
    </nav>
  </div>
</header>`;
  }

  if (footer) {
    footer.outerHTML = `
<footer class="site-footer">
  <div class="brand">Aisaliya · 愛莎莉亞</div>
  <p>身心靈陪伴｜預約與洽詢請透過 LINE</p>
  <p><a class="btn btn-ghost" href="#line-placeholder">加入 LINE（佔位連結）</a></p>
</footer>`;
  }
})();
