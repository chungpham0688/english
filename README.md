# Chung Pham English

App web dạy tiếng Anh cho bé 4 đến 8 tuổi: 18 chủ đề, 290 từ có hình và giọng đọc, bảng chữ cái, video, truyện tranh, 10 trò chơi, góc phụ huynh. HTML, CSS và JavaScript thuần, không cần build.

Nội dung (`public/`):

- `topics.js`: từ vựng theo chủ đề, bảng chữ cái, câu đố con vật. Mỗi chủ đề tự chia thành các bài khoảng 4 đến 5 từ.
- `lessons.js`: 12 bài hội thoại.
- `stories.js`, `videos.js`: truyện tranh và danh sách video YouTube.
- `img/<từ>.webp`: hình của từng từ, tên file là chữ tiếng Anh viết thường, dấu cách đổi thành `-`.
- `audio/`, `audio.js`: giọng đọc thu sẵn, do `tools/audio.py` tạo ra. Câu chưa có đoạn thu thì trình duyệt tự đọc.

Mã chạy: `core.js` (tiến độ, âm thanh, mảnh giao diện), `play.js` (bài luyện và trò chơi), `pages.js` (các trang), `app.js` (điều hướng).

Chạy thử: `npx wrangler dev`. Đưa lên Cloudflare: `npx wrangler deploy` (mỗi lần đẩy lên `main` cũng tự deploy).

Tiến độ học lưu trong `localStorage`, khóa `english-progress`. Không đổi `id` của bài và chủ đề, thứ tự từ trong chủ đề, hay chữ tiếng Anh của từ đã có, vì tiến độ gắn với chúng.

Thêm từ mới: thêm dòng vào `topics.js`, thêm hình vào `img/` (`tools/draw.js`, `tools/images.py`), rồi chạy lại `tools/audio.py`.

Nguồn: hình Fluent Emoji của Microsoft (MIT), giọng đọc tạo bằng Kokoro-82M (Apache-2.0), phông Baloo 2 (SIL OFL).
