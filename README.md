# The Viet Times

Website báo điện tử The Viet Times. Trang chạy trên Netlify, còn bài viết được soạn qua trang quản trị `/admin` (Decap CMS). Mỗi bài lưu thành một file trong kho GitHub này. Khi bấm Đăng, Netlify tự build lại và bài lên trang sau khoảng 1 phút.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Toàn bộ giao diện trang báo |
| `content/bai-viet/*.md` | Mỗi bài viết là một file (do trang admin tạo) |
| `data/site.json` | Thông tin tòa soạn, chủ đề nóng, thăm dò, ảnh nền, thư viện ảnh |
| `data/taichinh.json` | Giá vàng, tỷ giá, chứng khoán |
| `data/articles.json` | File tự sinh khi build, **không sửa tay** |
| `admin/` | Trang quản trị viết bài |
| `img/` | Logo; ảnh tải lên từ admin nằm trong `img/uploads`. Ảnh bài mẫu dùng link trực tiếp từ Pexels |
| `build.js` | Gom các bài `.md` thành `data/articles.json` |

---

## Bước 1. Đưa code lên GitHub

1. Đăng nhập GitHub, bấm **New repository**. Đặt tên `the-viet-times`, chọn **Private** hoặc Public tùy ý, rồi bấm **Create repository**.
2. Trong kho vừa tạo, bấm **uploading an existing file** và kéo toàn bộ nội dung thư mục này vào (dưới 100 file nên chỉ cần kéo một lần). Bấm **Commit changes**.
3. (Đã làm sẵn) `admin/config.yml` trỏ tới kho `duonghaiphong142-ops/the-viet-times`.

## Bước 2. Tạo trang trên Netlify

1. Vào app.netlify.com và đăng nhập bằng tài khoản GitHub.
2. Bấm **Add new project → Import an existing project → GitHub**, rồi chọn kho `the-viet-times`.
3. Netlify tự đọc cấu hình trong `netlify.toml` (lệnh build `npm run build`, thư mục xuất bản `.`). Bấm **Deploy**.
4. Sau khi deploy xong, vào **Project configuration → Change project name** và đặt `theviettimes`. Địa chỉ trang sẽ là `https://theviettimes.netlify.app`.
   Nếu tên này đã có người dùng, hãy chọn tên khác rồi sửa `site_url` và `display_url` trong `admin/config.yml` cho khớp.

## Bước 3. Bật đăng nhập trang admin bằng GitHub

Trang admin dùng tài khoản GitHub để đăng nhập. Netlify Identity và Git Gateway không còn được khuyến nghị nên ở đây không dùng.

1. **Tạo OAuth App trên GitHub.** Vào GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App** và điền:
   - Application name: `The Viet Times CMS`
   - Homepage URL: `https://theviettimes.netlify.app`
   - Authorization callback URL: `https://api.netlify.com/auth/done`

   Bấm **Register application**. Ghi lại **Client ID**, sau đó bấm **Generate a new client secret** và ghi lại **Client secret**.
2. **Gắn vào Netlify.** Vào **Project configuration → Access & security → OAuth → Install provider**. Chọn **GitHub**, dán Client ID và Client secret, rồi bấm **Install**.
3. Mở `https://theviettimes.netlify.app/admin/` và bấm **Đăng nhập bằng GitHub**.

**Cho phóng viên khác cùng viết bài:** trong kho GitHub vào **Settings → Collaborators → Add people** và mời tài khoản GitHub của họ với quyền **Write**.

## Bước 4. Gắn tên miền riêng

Vào **Domain management → Add a domain** trên Netlify và nhập tên miền, ví dụ `theviettimes.vn`. Sau đó chọn một trong hai cách:

- **Cách A (đơn giản nhất): dùng DNS của Netlify.** Netlify cho 4 nameserver. Vào trang quản lý tên miền nơi bạn mua (Mắt Bão, PA Vietnam, Tenten, GoDaddy…) và đổi nameserver sang 4 địa chỉ đó.
- **Cách B: giữ DNS ở nhà cung cấp hiện tại.** Thêm 2 bản ghi:

  | Loại | Tên | Giá trị |
  |---|---|---|
  | A | `@` | `75.2.60.5` |
  | CNAME | `www` | `theviettimes.netlify.app` |

  Nếu nhà cung cấp có loại bản ghi ALIAS, ANAME hoặc CNAME flattening, nên dùng loại đó cho `@` và trỏ tới `apex-loadbalancer.netlify.com` thay cho bản ghi A.

DNS có thể mất từ vài phút đến 24 giờ để cập nhật. Netlify tự cấp chứng chỉ HTTPS miễn phí khi tên miền đã trỏ đúng.

Khi đã dùng tên miền riêng, sửa `site_url` và `display_url` trong `admin/config.yml` thành tên miền mới. Callback của OAuth App vẫn giữ là `https://api.netlify.com/auth/done`.

---

## Cách viết bài

1. Vào `/admin`, chọn **Bài viết → + Bài viết**.
2. Điền tiêu đề, sapo, chuyên mục, tác giả và ngày giờ (bấm **Ngay lúc này**). Tải ảnh đại diện lên và viết nội dung.
   - Thanh công cụ có **Tiêu đề 2** dùng cho tiêu đề phụ, **Trích dẫn** dùng cho câu nói nổi bật, và nút chèn ảnh.
   - Các ô bật/tắt:
     - **Tiêu điểm**: đưa bài lên khối ảnh lớn đầu trang.
     - **Phóng sự**: đưa bài vào dải ảnh lớn giữa trang.
     - **Góc nhìn**: đưa bài vào khung bình luận bên phải.
     - **Multimedia**: đưa bài vào dải Video/Ảnh.
3. Bấm **Lưu**. Trang admin đang bật quy trình duyệt nên bài sẽ đi qua 3 cột trong mục **Biên tập**: *Nháp → Chờ duyệt → Sẵn sàng*. Bấm **Xuất bản** để đăng.
   Nếu muốn bấm là đăng ngay, xóa dòng `publish_mode: editorial_workflow` trong `admin/config.yml`.
4. Khoảng 1 phút sau, bài xuất hiện trên trang.

**Bài mẫu:** 39 bài có sẵn đều là nội dung mẫu và có nhãn "Bài mẫu". Khi có bài thật, hãy xóa dần các bài mẫu trong admin, sau đó xóa dòng **Ghi chú cuối trang** trong **Cài đặt → Thông tin tòa soạn**.

## Bình luận và đăng ký bản tin

Hai form này dùng **Netlify Forms**. Nội dung gửi về nằm ở **Netlify → Forms** (gói miễn phí nhận được một số lượng giới hạn mỗi tháng). Bình luận không tự hiện lên trang. Tòa soạn đọc và duyệt trong Netlify.

## Cập nhật giá vàng, tỷ giá, chứng khoán

Vào **Cài đặt → Giá vàng · Tỷ giá · Chứng khoán** trong admin, sửa các số, rồi bấm **Lưu** và **Xuất bản**.

## Chạy thử trên máy

```bash
npm install
npm run build
npx serve .      # hoặc: python3 -m http.server
```

Ảnh mẫu lấy từ Pexels theo giấy phép Pexels.
