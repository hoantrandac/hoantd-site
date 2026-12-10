# Hướng dẫn đưa hoantd.io.vn lên mạng

## 1. Sửa nội dung
Chỉ cần sửa file `assets.js`:
- `SITE.itchShop`: link shop của bạn, ví dụ `https://hoantd.itch.io`
- `SITE.socials`: các mạng xã hội (bỏ `//` ở đầu dòng để bật)
- `ASSETS`: mỗi khối `{ ... }` là một asset. `itchUrl` là link trang asset trên itch.io.
- Ảnh bìa: bỏ ảnh vào thư mục `img/` rồi ghi `cover: "img/ten-anh.png"`. Để trống thì trang tự tạo ảnh màu.
- Widget itch.io (tuỳ chọn): itch.io → Edit game → Distribute → Embed game, lấy số ID trong link `itch.io/embed/123456` và điền vào `itchEmbedId`.

## 2. Đưa lên GitHub Pages
1. Đăng ký / đăng nhập https://github.com.
2. Bấm **New repository**, đặt tên `hoantd-site`, chọn **Public**, KHÔNG tick tạo README → **Create repository**.
3. Mở Terminal trong thư mục này và chạy (thay `<username>` bằng tên GitHub của bạn):
   ```bash
   git remote add origin https://github.com/<username>/hoantd-site.git
   git push -u origin main
   ```
   Lần đầu GitHub sẽ hỏi đăng nhập — bạn tự đăng nhập trên trình duyệt.
4. Trên GitHub: repo → **Settings** → **Pages** → Source: **Deploy from a branch**, Branch: `main`, thư mục `/ (root)` → **Save**.
5. Cùng trang đó, ô **Custom domain** ghi `hoantd.io.vn` → **Save**.

## 3. Thêm bản ghi DNS ở P.A Việt Nam
Vào trang DNS của hoantd.io.vn → "Cấu hình bản ghi tên miền". Bấm **Thêm bản ghi** cho từng dòng, xong bấm **Lưu cấu hình**:

| Host | Loại  | Giá trị                | TTL  |
|------|-------|------------------------|------|
| @    | A     | 185.199.108.153        | 3600 |
| @    | A     | 185.199.109.153        | 3600 |
| @    | A     | 185.199.110.153        | 3600 |
| @    | A     | 185.199.111.153        | 3600 |
| www  | CNAME | `<username>.github.io` | 3600 |

Nếu ô Host không nhận `@` thì để trống.

## 4. Kiểm tra
- Đợi 5–30 phút (có khi vài giờ), mở https://hoantd.io.vn
- GitHub → Settings → Pages: khi thấy "DNS check successful", tick **Enforce HTTPS**.

## Cập nhật sau này
Sửa file rồi chạy:
```bash
git add -A && git commit -m "Cập nhật asset" && git push
```
Khoảng 1 phút sau trang sẽ đổi.
