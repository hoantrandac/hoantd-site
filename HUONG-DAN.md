# Hướng dẫn đưa hoantd.io.vn lên mạng

## 1. Nội dung tự động từ itch.io
- Danh sách asset (tên, mô tả, ảnh bìa, giá, % giảm giá) được **tự lấy từ https://hoantdz.itch.io**
  vào file `itch-data.js`. Đừng sửa tay file này.
- Sau khi đưa lên GitHub, **GitHub Actions tự chạy mỗi ngày lúc 7h sáng** (giờ VN): có asset mới
  hoặc đổi giá thì tự commit, trang tự cập nhật. Không có gì thay đổi thì không commit.
- Muốn cập nhật ngay: GitHub → tab **Actions** → "Cập nhật asset từ itch.io" → **Run workflow**.
- Hoặc chạy tay trên máy: `node scripts/fetch-itch.mjs` rồi commit + push.
- Thông tin chung (tên, câu giới thiệu, email, mạng xã hội) sửa trong `assets.js`.

## Nền item bay
- Hai ảnh `img/bg-near.webp` và `img/bg-far.webp` ghép từ 22 icon của bộ **Wuxia Life Professions 6000**
  (thu nhỏ còn 96–128px, nên không lộ file gốc). Danh sách icon nằm trong `scripts/make-bg.py`.
- Đổi icon: sửa danh sách `NEAR` / `FAR` trong script rồi chạy
  `/tmp/imgvenv/bin/python scripts/make-bg.py` (cần Pillow).

## 2. Trạng thái hiện tại (đã làm xong)
- Repo: https://github.com/hoantrandac/hoantd-site (public), GitHub Pages bật từ branch `main`.
- Tên miền `hoantd.io.vn` đã gắn vào Pages; Actions có quyền ghi để tự commit dữ liệu mới.
- DNS ở P.A: 4 bản ghi A (185.199.108–111.153) cho `@` và CNAME `www` → `hoantrandac.github.io`.
- Xem lịch sử tự cập nhật: https://github.com/hoantrandac/hoantd-site/actions

## 3. Nếu workflow báo lỗi
GitHub sẽ gửi email khi lần chạy hằng ngày thất bại. Dữ liệu cũ trên trang vẫn giữ nguyên.
Thường do itch.io đổi giao diện — mở log trong tab Actions, phần "Lấy dữ liệu từ itch.io".

## Cập nhật sau này
Sửa file rồi chạy:
```bash
git add -A && git commit -m "Cập nhật asset" && git push
```
Khoảng 1 phút sau trang sẽ đổi.
