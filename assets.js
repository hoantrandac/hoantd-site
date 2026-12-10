/* =========================================================
   CHỈNH SỬA NỘI DUNG TRANG Ở ĐÂY
   - SITE: thông tin chung (tên, link shop itch.io, mạng xã hội)
   - ASSETS: mỗi asset là một khối { ... }. Thêm asset mới = copy một khối.
   ========================================================= */

window.SITE = {
  name: "HoanTD",
  tagline: "Pixel art & game assets cho indie dev",
  intro:
    "Mình làm sprite, tileset, UI kit và hiệu ứng cho game 2D. " +
    "Tất cả asset đều dùng được cho dự án thương mại, cập nhật miễn phí trọn đời.",
  // Link trang shop itch.io của bạn, ví dụ: "https://hoantd.itch.io"
  itchShop: "https://itch.io",
  email: "contact@hoantd.io.vn",
  socials: [
    // { label: "Twitter / X", url: "https://x.com/..." },
    { label: "itch.io", url: "https://itch.io" },
    // { label: "Facebook", url: "https://facebook.com/..." },
    // { label: "Discord", url: "https://discord.gg/..." },
  ],
};

window.ASSETS = [
  {
    title: "Forest Tileset 16x16",
    description: "Hơn 300 tile rừng: cỏ, đá, cây, nước động, kèm file Tiled mẫu.",
    price: "$4.99",
    tags: ["Tileset", "16x16", "Platformer"],
    // Ảnh bìa: đường dẫn file trong thư mục img/ hoặc link ảnh. Để trống = ảnh màu tự tạo.
    cover: "",
    itchUrl: "https://itch.io",
    // Tuỳ chọn: ID để nhúng widget itch.io (lấy trong Edit game > Distribute > Embed)
    itchEmbedId: "",
  },
  {
    title: "Hero Character Pack",
    description: "Nhân vật chính 8 hướng: idle, run, attack, hurt, death. Có file Aseprite.",
    price: "$6.99",
    tags: ["Character", "Animation", "Top-down"],
    cover: "",
    itchUrl: "https://itch.io",
    itchEmbedId: "",
  },
  {
    title: "Fantasy UI Kit",
    description: "Khung, nút, thanh máu, icon item, font pixel — đủ để dựng menu RPG.",
    price: "$3.99",
    tags: ["UI", "Icons", "RPG"],
    cover: "",
    itchUrl: "https://itch.io",
    itchEmbedId: "",
  },
  {
    title: "Magic VFX Bundle",
    description: "40 hiệu ứng phép: lửa, băng, sét, hồi máu. Sprite sheet sẵn dùng.",
    price: "Free",
    tags: ["VFX", "Spritesheet", "Free"],
    cover: "",
    itchUrl: "https://itch.io",
    itchEmbedId: "",
  },
];
