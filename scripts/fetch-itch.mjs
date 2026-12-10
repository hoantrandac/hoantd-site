#!/usr/bin/env node
// Tự lấy danh sách asset từ shop itch.io và ghi ra itch-data.js cho trang web.
// Chạy: node scripts/fetch-itch.mjs [https://ten.itch.io]
// Không cần cài thư viện (Node 18+).

import { writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const SHOP = (process.argv[2] || process.env.ITCH_SHOP || "https://hoantdz.itch.io").replace(/\/$/, "");
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "itch-data.js");
const UA = "Mozilla/5.0 (compatible; hoantd-site-updater)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, { json = false, tries = 4 } = {}) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return json ? res.json() : res.text();
    if (res.status === 429 || res.status >= 500) {
      await sleep(3000 * (i + 1)); // itch.io giới hạn tốc độ -> chờ rồi thử lại
      continue;
    }
    throw new Error(`${url} -> HTTP ${res.status}`);
  }
  throw new Error(`${url} -> hết lượt thử lại`);
}

const decode = (s = "") =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
const pick = (s, re) => (s.match(re) || [])[1];

// Nhóm asset giống các mục trên trang shop
const RULES = [
  ["Icons", /\bicons?\b|weapons|artifacts/],
  ["Characters & Monsters", /character|chars\b|portrait|npc|mobs?\b|monster|battler/],
  ["UI & Visual Novel", /\bui\b|\bgui\b|\bhud\b|\bvn\b|visual.?novel|maker/],
  ["Maps & Backgrounds", /\bmaps?\b|battlemap|atlas|battleback|landmark|background/],
];
function categorize(title, tags) {
  // Ưu tiên tên gói; chỉ dùng tag khi tên không khớp nhóm nào
  const byTitle = RULES.filter(([, re]) => re.test(title.toLowerCase())).map(([c]) => c);
  if (byTitle.length) return byTitle;
  const byTags = RULES.filter(([, re]) => re.test(tags.join(" "))).map(([c]) => c);
  return byTags.length ? byTags : ["Other"];
}

// Đọc thuộc tính của một thẻ HTML, không phụ thuộc thứ tự thuộc tính
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) out[m[1]] = m[2] ?? m[3];
  return out;
}
// Tìm thẻ đầu tiên có class chứa `cls`, trả về { attrs, inner }
function findTag(html, cls) {
  for (const m of html.matchAll(/<(\w+)(\s[^>]*)?>/g)) {
    const a = attrs(m[2] || "");
    if (!(a.class || "").split(/\s+/).includes(cls)) continue;
    const start = m.index + m[0].length;
    const end = html.indexOf(`</${m[1]}>`, start);
    return { attrs: a, inner: end < 0 ? "" : html.slice(start, end) };
  }
  return null;
}

export function parseShop(html) {
  // Mỗi ô sản phẩm bắt đầu bằng một thẻ có data-game_id
  const starts = [...html.matchAll(/<\w+\s[^>]*data-game_id="(\d+)"[^>]*>/g)];
  return starts.map((m, i) => {
    const c = html.slice(m.index, starts[i + 1]?.index ?? html.length);
    const titleTag = findTag(c, "title");
    const img = [...c.matchAll(/<img\s[^>]*>/g)].map((x) => attrs(x[0]))[0] || {};
    const gifTag = findTag(c, "gif_overlay");
    return {
      id: +m[1],
      title: decode(titleTag?.inner || ""),
      url: titleTag?.attrs.href || "",
      price: decode(findTag(c, "price_value")?.inner || "") || "Free",
      sale: decode(findTag(c, "sale_tag")?.inner || ""),
      description: decode(findTag(c, "game_text")?.inner || ""),
      cover: img["data-lazy_src"] || img.src || "",
      gif: gifTag?.attrs["data-gif"] || "",
    };
  });
}

async function main() {
  console.log(`Đọc shop ${SHOP} ...`);
  // itch.io đôi khi trả về biến thể trang không có lưới sản phẩm -> thử lại vài lần
  let html = "", items = [];
  for (let attempt = 1; attempt <= 3 && !items.length; attempt++) {
    if (attempt > 1) {
      console.warn(`  Lần ${attempt - 1} không thấy asset, thử lại sau 10 giây...`);
      await sleep(10000);
    }
    html = await get(SHOP + "/");
    items = parseShop(html).filter((a) => a.id && a.url && a.title);
  }
  if (!items.length) {
    const title = pick(html, /<title>([\s\S]*?)<\/title>/) || "(không có title)";
    console.error(`Trang shop trả về ${html.length} ký tự, title: ${decode(title)}`);
    const i = html.search(/game_cell|game_grid|data-game_id/);
    console.error(`data-game_id xuất hiện ${(html.match(/data-game_id/g) || []).length} lần; vị trí game_cell/grid: ${i}`);
    console.error(html.replace(/\s+/g, " ").slice(Math.max(0, i - 200), i + 1200));
    throw new Error("Không tìm thấy asset nào — có thể itch.io đã đổi giao diện hoặc chặn máy chủ này.");
  }
  console.log(`Tìm thấy ${items.length} asset. Lấy chi tiết từng gói (chậm để tránh bị chặn)...`);

  for (const a of items) {
    try {
      const d = await get(a.url + "/data.json", { json: true });
      a.tags = d.tags || [];
      if (d.original_price && d.original_price !== d.price) a.originalPrice = d.original_price;
      if (d.price) a.price = d.price;
      if (d.sale?.end_date) a.saleEnds = d.sale.end_date;
      if (d.cover_image && !a.cover) a.cover = d.cover_image;
    } catch (e) {
      console.warn(`  ! ${a.title}: ${e.message} (dùng dữ liệu trang shop)`);
      a.tags = [];
    }
    a.free = /^free$|^\$?0(\.00)?$/i.test(a.price);
    if (a.free) a.price = "Free";
    a.categories = categorize(a.title, a.tags);
    if (a.free) a.categories.push("Free");
    console.log(`  ✓ ${a.title} — ${a.price}${a.sale ? " " + a.sale : ""}`);
    await sleep(1500);
  }

  const data = { shop: SHOP, updated: new Date().toISOString(), assets: items };
  const js =
    "// FILE TỰ SINH bởi scripts/fetch-itch.mjs — đừng sửa tay, sẽ bị ghi đè.\n" +
    "window.ITCH = " + JSON.stringify(data, null, 2) + ";\n";
  await writeFile(OUT, js);
  console.log(`Đã ghi ${path.relative(process.cwd(), OUT)} (${items.length} asset).`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error("Lỗi:", e.message);
    process.exit(1);
  });
}
