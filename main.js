// Hiển thị nội dung từ assets.js + itch-data.js. Thường không cần sửa file này.
(function () {
  const site = window.SITE || {};
  const itch = window.ITCH || null;
  const assets = (itch && itch.assets) || window.ASSETS || [];

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Thông tin chung
  document.querySelectorAll("[data-site]").forEach((el) => {
    const v = site[el.dataset.site];
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-site-href]").forEach((el) => {
    const v = site[el.dataset.siteHref];
    if (v) el.href = v;
  });

  // Số liệu nhanh ở hero
  const stats = document.getElementById("stats");
  if (stats && assets.length) {
    const free = assets.filter((a) => a.free).length;
    const maxSale = Math.max(0, ...assets.map((a) => parseInt(String(a.sale || "").replace(/\D/g, "")) || 0));
    stats.innerHTML = [
      `<b>${assets.length}</b> gói asset`,
      free ? `<b>${free}</b> gói miễn phí` : "",
      maxSale ? `Đang sale đến <b>-${maxSale}%</b>` : "",
    ].filter(Boolean).map((s) => `<span>${s}</span>`).join("");
  }

  // Lưới asset
  const grid = document.getElementById("grid");
  function card(a) {
    const url = a.url || a.itchUrl;
    const cover = a.cover
      ? `<img src="${esc(a.cover)}" alt="${esc(a.title)}" loading="lazy" ${a.gif ? `data-still="${esc(a.cover)}" data-gif="${esc(a.gif)}"` : ""} />`
      : `<div class="no-cover">${esc(a.title)}</div>`;
    const price = a.free
      ? `<span class="now">Miễn phí</span><span class="badge free">FREE</span>`
      : `<span class="now">${esc(a.price)}</span>${a.originalPrice ? `<s>${esc(a.originalPrice)}</s>` : ""}${a.sale ? `<span class="badge sale">${esc(a.sale)}</span>` : ""}`;
    return `
      <article class="card">
        <a class="cover" href="${esc(url)}" target="_blank" rel="noopener">${cover}</a>
        <div class="card-body">
          <h3><a href="${esc(url)}" target="_blank" rel="noopener">${esc(a.title)}</a></h3>
          <p>${esc(a.description)}</p>
          <div class="tags">${(a.categories || []).filter((c) => c !== "Free").map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <div class="buy">
            <div class="price">${price}</div>
            <a class="btn btn-primary" href="${esc(url)}" target="_blank" rel="noopener">${a.free ? "Tải về" : "Mua"}</a>
          </div>
        </div>
      </article>`;
  }
  function render(filter) {
    grid.innerHTML = assets.filter((a) => !filter || (a.categories || []).includes(filter)).map(card).join("");
  }

  // GIF chỉ chạy khi rê chuột (đỡ tốn băng thông)
  grid.addEventListener("mouseover", (e) => {
    const img = e.target.closest(".card")?.querySelector("img[data-gif]");
    if (img && img.src !== img.dataset.gif) img.src = img.dataset.gif;
  });
  grid.addEventListener("mouseout", (e) => {
    const c = e.target.closest(".card");
    if (!c || c.contains(e.relatedTarget)) return;
    const img = c.querySelector("img[data-gif]");
    if (img) img.src = img.dataset.still;
  });

  // Bộ lọc theo nhóm
  const filters = document.getElementById("filters");
  const order = ["Icons", "Characters & Monsters", "UI & Visual Novel", "Maps & Backgrounds", "Free", "Khác"];
  const cats = [...new Set(assets.flatMap((a) => a.categories || []))].sort((x, y) => order.indexOf(x) - order.indexOf(y));
  let active = "";
  function renderFilters() {
    filters.innerHTML = ["", ...cats]
      .map((t) => {
        const n = t ? assets.filter((a) => (a.categories || []).includes(t)).length : assets.length;
        return `<button type="button" class="${t === active ? "on" : ""}" data-tag="${esc(t)}">${t ? esc(t) : "Tất cả"} <small>${n}</small></button>`;
      })
      .join("");
  }
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    active = b.dataset.tag;
    renderFilters();
    render(active);
  });
  renderFilters();
  render("");

  // Thời điểm cập nhật dữ liệu
  const upd = document.getElementById("updated");
  if (upd && itch && itch.updated) {
    upd.textContent = "Dữ liệu từ itch.io, cập nhật " + new Date(itch.updated).toLocaleString("vi-VN", { dateStyle: "medium", timeStyle: "short" });
  }

  // Liên hệ
  const email = document.getElementById("email");
  if (site.email) {
    email.textContent = site.email;
    email.href = "mailto:" + site.email;
  } else email.remove();
  document.getElementById("socials").innerHTML = (site.socials || [])
    .map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`)
    .join("");
  document.getElementById("year").textContent = new Date().getFullYear();
})();
