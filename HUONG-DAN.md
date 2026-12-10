# Hướng dẫn đưa hoantd.io.vn lên mạng

## 1. Nội dung tự động từ itch.io
- Danh sách asset (tên, mô tả, ảnh bìa, giá, % giảm giá) được **tự lấy từ https://hoantdz.itch.io**
  vào file `itch-data.js`. Đừng sửa tay file này.
- Sau khi đưa lên GitHub, **GitHub Actions tự chạy mỗi ngày lúc 7h sáng** (giờ VN): có asset mới
  hoặc đổi giá thì tự commit, trang tự cập nhật. Không có gì thay đổi thì không commit.
- Muốn cập nhật ngay: GitHub → tab **Actions** → "Cập nhật asset từ itch.io" → **Run workflow**.
- Hoặc chạy tay trên máy: `node scripts/fetch-itch.mjs` rồi commit + push.
- Thông tin chung (tên, câu giới thiệu, email, mạng xã hội) sửa trong `assets.js`.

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
6. Repo → **Settings** → **Actions** → **General** → mục *Workflow permissions* chọn
   **Read and write permissions** → **Save** (để bot được phép tự commit dữ liệu mới).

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
