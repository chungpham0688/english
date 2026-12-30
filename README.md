# Chuyến xe tiếng Anh

App web dạy tiếng Anh cơ bản cho người Việt. HTML, CSS và JavaScript thuần, không cần build.

- `public/lessons.js`: nội dung bài học. Muốn thêm bài thì thêm một phần tử vào `LESSONS`.
- `public/app.js`: điều hướng, bài luyện tập, lịch ôn từ.
- `wrangler.jsonc`: cấu hình Cloudflare Worker `english` (chỉ phục vụ file tĩnh).

Chạy thử: `npx wrangler dev`. Đưa lên Cloudflare: `npx wrangler deploy`.

Tiến độ học lưu trong `localStorage` của trình duyệt. Không đổi `id` của bài hay chữ tiếng Anh của từ đã có, vì tiến độ gắn với chúng.
