// Hiển thị nội dung từ assets.js. Thường không cần sửa file này.
(function () {
  const site = window.SITE || {};
  const assets = window.ASSETS || [];

  // Điền thông tin chung
  document.querySelectorAll("[data-site]").forEach((el) => {
    const v = site[el.dataset.site];
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-site-href]").forEach((el) => {
    const v = site[el.dataset.siteHref];
    if (v) el.href = v;
  });
  if (site.name) document.title = `${site.name} — ${site.tagline || "Game assets"}`;

  // Ảnh bìa tự tạo khi chưa có ảnh: khối pixel màu theo tên asset
  const palettes = [
    ["#2b1e3f", "#7b4dff", "#ff5fa2", "#ffd166"],
    ["#10302a", "#1fa37a", "#8be04e", "#f4f1bb"],
    ["#1b2540", "#3a6df0", "#5ad1ff", "#e8f4ff"],
    ["#3a1a14", "#e0502b", "#ffb347", "#fff1c1"],
  ];
  function hash(s) {
    let h = 0;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h;
  }
  function placeholder(title, i) {
    const p = palettes[i % palettes.length];
    let h = hash(title);
    const cells = [];
    const n = 12;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < n; x++) {
        h = (h * 1103515245 + 12345) >>> 0;
        const r = (h >>> 16) % 100;
        if (r < 40 + y * 6) {
          const color = p[1 + (r % 3)];
          cells.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${color}" opacity="${(0.35 + (r % 60) / 100).toFixed(2)}"/>`);
        }
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} 8" shape-rendering="crispEdges"><rect width="${n}" height="8" fill="${p[0]}"/>${cells.join("")}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Lưới asset
  const grid = document.getElementById("grid");
  function render(filter) {
    grid.innerHTML = assets
      .map((a, i) => ({ a, i }))
      .filter(({ a }) => !filter || (a.tags || []).includes(filter))
      .map(({ a, i }) => {
        const cover = a.cover || placeholder(a.title, i);
        const isFree = /^free$|^0|miễn phí/i.test(a.price || "");
        const embed = a.itchEmbedId
          ? `<iframe class="embed" src="https://itch.io/embed/${encodeURIComponent(a.itchEmbedId)}" width="100%" height="167" frameborder="0" loading="lazy" title="${esc(a.title)} trên itch.io"></iframe>`
          : "";
        return `
        <article class="card">
          <a class="cover" href="${esc(a.itchUrl)}" target="_blank" rel="noopener">
            <img src="${esc(cover)}" alt="${esc(a.title)}" loading="lazy" />
            <span class="price ${isFree ? "free" : ""}">${esc(a.price)}</span>
          </a>
          <div class="card-body">
            <h3>${esc(a.title)}</h3>
            <p>${esc(a.description)}</p>
            <div class="tags">${(a.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
            ${embed}
            <a class="btn btn-primary btn-block" href="${esc(a.itchUrl)}" target="_blank" rel="noopener">
              ${isFree ? "Tải trên itch.io" : "Mua trên itch.io"}
            </a>
          </div>
        </article>`;
      })
      .join("");
  }

  // Bộ lọc theo thẻ
  const filters = document.getElementById("filters");
  const tags = [...new Set(assets.flatMap((a) => a.tags || []))];
  let active = "";
  function renderFilters() {
    filters.innerHTML = ["", ...tags]
      .map((t) => `<button type="button" class="${t === active ? "on" : ""}" data-tag="${esc(t)}">${t ? esc(t) : "Tất cả"}</button>`)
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
