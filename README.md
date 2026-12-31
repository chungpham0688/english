# Chung Pham English

App web dạy tiếng Anh cho bé 3 đến 8 tuổi: góc 3–4 tuổi chỉ nhìn, nghe và chạm (12 chủ đề, 6 bài hát), 18 chủ đề cho bé 5–8, 346 từ có hình và giọng đọc, bảng chữ cái, video, 8 truyện tranh, đóng vai hội thoại, 15 trò chơi, góc phụ huynh. HTML, CSS và JavaScript thuần, không cần build.

Nội dung (`public/`):

- `more.js`: từ thêm cho từng chủ đề (thành bài mới nằm sau các bài cũ), câu đố cho mọi chủ đề, danh sách tránh nhầm của trò chơi.
- `topics.js`: từ vựng theo chủ đề, bảng chữ cái, câu đố con vật. Mỗi chủ đề tự chia thành các bài khoảng 4 đến 5 từ.
- `lessons.js`: 12 bài hội thoại.
- `toddler.js`, `songs.js`: 12 chủ đề và lời dẫn của góc 3–4 tuổi, thời gian lời bài hát (`songs.js` do `tools/songs.py` tạo ra).
- `asks.js`: câu hỏi tiếng Việt của bài luyện và trò chơi.
- `stories.js`, `videos.js`: truyện tranh và danh sách video YouTube.
- `img/<từ>.webp`: hình của từng từ, tên file là chữ tiếng Anh viết thường, dấu cách đổi thành `-`.
- `audio/`, `audio.js`: giọng đọc thu sẵn, do `tools/audio.py` tạo ra. Câu chưa có đoạn thu thì trình duyệt tự đọc.

Mã chạy: `core.js` (tiến độ, âm thanh, mảnh giao diện), `play.js` (bài luyện và trò chơi), `tiny.js` (góc 3–4 tuổi), `pages.js` (các trang), `app.js` (điều hướng).

Chạy thử: `npx wrangler dev`. Đưa lên Cloudflare: `npx wrangler deploy` (mỗi lần đẩy lên `main` cũng tự deploy).

Tiến độ học lưu trong `localStorage`, khóa `english-progress`. Không đổi `id` của bài và chủ đề, thứ tự từ trong chủ đề, hay chữ tiếng Anh của từ đã có, vì tiến độ gắn với chúng.

Thêm từ mới: thêm dòng vào cuối chủ đề trong `more.js` (thêm vào `topics.js` sẽ chia lại bài cũ), thêm hình vào `img/` (`tools/draw.js`, `tools/images.py`), rồi chạy lại `tools/audio.py`.

Lộ trình theo tuổi nằm ở `PATHS` trong `core.js`; tuổi lưu trong tiến độ (`age`), đổi ở góc phụ huynh.

Nguồn: hình Fluent Emoji của Microsoft (MIT), giọng Anh và bài hát tạo bằng Kokoro-82M (Apache-2.0), giọng Việt Piper với dữ liệu VAIS-1000 (CC BY 4.0), tiếng con vật CC0, phông Baloo 2 (SIL OFL).
