# Hà Phương English

App web dạy tiếng Anh cho bé 3 đến 8 tuổi: góc 3–4 tuổi chỉ nhìn, nghe và chạm (13 chủ đề, 6 bài hát), 46 chủ đề cho bé 5–8, 774 từ có hình và giọng đọc, bảng chữ cái, video, 8 truyện tranh, đóng vai hội thoại, 19 trò chơi, chương trình học theo tuổi có lịch học, bài đánh giá và báo cáo tuần, góc phụ huynh. HTML, CSS và JavaScript thuần, không cần build.

Nội dung (`public/`):

- `more.js`: từ thêm cho từng chủ đề (thành bài mới nằm sau các bài cũ), câu đố cho mọi chủ đề, danh sách tránh nhầm của trò chơi.
- `topics2.js`: 11 chủ đề cấp 3 thêm vào sau `topics.js`.
- `topics3.js`: 17 chủ đề từ gần gũi hằng ngày. Từ mới thêm vào đây.
- `curriculum.js`: 3 chương trình học (3–4, 5–6, 7–8 tuổi), mỗi chương trình 12 học phần, và từ mẫu của bài âm và chữ. Chỉ có dữ liệu; mã `x` của mỗi bài được giải thích ở đầu file.
- `practice.js`: mẫu câu, đoạn đọc, bài viết theo mẫu, lệnh của trò Nghe và đặt đồ dùng trong chương trình.
- `topics.js`: từ vựng theo chủ đề, bảng chữ cái, câu đố con vật. Mỗi chủ đề tự chia thành các bài khoảng 4 đến 5 từ.
- `lessons.js`: 12 bài hội thoại.
- `toddler.js`, `songs.js`: 13 chủ đề và lời dẫn của góc 3–4 tuổi, thời gian lời bài hát (`songs.js` do `tools/songs.py` tạo ra).
- `asks.js`: câu hỏi tiếng Việt của bài luyện và trò chơi.
- `stories.js`, `videos.js`: truyện tranh và danh sách video YouTube.
- `img/<từ>.webp`: hình của từng từ, tên file là chữ tiếng Anh viết thường, dấu cách đổi thành `-`.
- `audio/`, `audio.js`: giọng đọc thu sẵn, do `tools/audio.py` tạo ra. Câu chưa có đoạn thu thì trình duyệt tự đọc.

Mã chạy: `core.js` (tiến độ, âm thanh, mảnh giao diện), `play.js` (bài luyện và trò chơi), `quest.js` (trò luyện nhớ: từ bé quên quay lại sau vài lượt), `tiny.js` (góc 3–4 tuổi), `course.js` (dựng bài từ `curriculum.js`, xếp lịch, dời bài lỡ, lưu kết quả đánh giá), `world.js` (nhà của Hà Phương và bản đồ), `pages.js` (các trang), `plan.js` (các trang của chương trình và lịch học), `app.js` (điều hướng).

Chạy thử: `npx wrangler dev`. Đưa lên Cloudflare: `npx wrangler deploy` (mỗi lần đẩy lên `main` cũng tự deploy).

Tiến độ học lưu trong `localStorage`, khóa `english-progress`. Không đổi `id` của bài và chủ đề, thứ tự từ trong chủ đề, hay chữ tiếng Anh của từ đã có, vì tiến độ gắn với chúng. Chương trình học lưu trong mục `course` theo mã bài như `B3.2` (chương trình B, học phần 3, bài 2) và số thứ tự hoạt động, nên không đổi thứ tự bài, học phần hay hoạt động đã có; bài mới thêm vào cuối học phần và ghi `plus: 1`, để bé đã qua bài kiểm tra của học phần không bị kéo lại (bài đó hiện là bài học thêm).

Nhà của Hà Phương và bản đồ (`world.js`): số quà, đồ ăn và cảnh sống dậy đều tính từ bài đã học, không lưu riêng. Mục `house` chỉ lưu tên ở nhà của bé, số hộp đã mở, món đã ăn, đồ đang mặc và chỗ bày. Quà mới thêm vào cuối `GIFTS`, đừng đổi thứ tự.

Thêm từ mới: mở chủ đề mới ở cuối `topics3.js` và ghi `id` vào `KINDS` trong `more.js` nếu hình dễ phân nhóm (thêm vào chủ đề cũ sẽ chia lại bài cũ), từ nào có hình giống nhau thì ghi vào `SIMILAR`, thêm hình vào `img/` (`tools/draw.js`, `tools/images.py`), rồi chạy lại `tools/audio.py`.

Lộ trình theo tuổi nằm ở `PATHS` trong `core.js`; tuổi lưu trong tiến độ (`age`), đổi ở góc phụ huynh.

Nguồn: hình Fluent Emoji của Microsoft (MIT), giọng Anh và bài hát tạo bằng Kokoro-82M (Apache-2.0), giọng Việt Piper với dữ liệu VAIS-1000 (CC BY 4.0), tiếng con vật CC0, phông Baloo 2 (SIL OFL).
