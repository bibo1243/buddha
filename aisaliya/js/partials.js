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
      <div class="nav-item has-dropdown" data-nav-group="growth">
        <button type="button" class="nav-parent" aria-expanded="false" aria-controls="growth-submenu" data-growth-toggle>
          成長跳躍(團課)
          <span class="nav-caret" aria-hidden="true">▾</span>
        </button>
        <div id="growth-submenu" class="nav-dropdown" hidden>
          <a href="growth.html" data-page="growth.html">總覽</a>
          <a href="growth-yu-guang.html" data-page="growth-yu-guang.html">浴光之路</a>
          <a href="growth-love-factory.html" data-page="growth-love-factory.html">愛工廠</a>
          <a href="growth-akasha-chakra.html" data-page="growth-akasha-chakra.html">阿卡莎脈輪花精</a>
        </div>
      </div>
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
