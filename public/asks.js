// Lời đề của từng kiểu câu hỏi, có thu sẵn giọng Việt trong audio/cau-hoi.mp3.
const ASKS = {
  listen: 'Nghe rồi chọn hình đúng', pic: 'Hình này là từ nào?', meaning: 'Từ này nghĩa là gì?', word: 'Từ này trong tiếng Anh là gì?',
  hear: 'Bé nghe thấy từ nào?', find: 'Tìm hình đúng', sent: 'Nghe câu rồi chọn hình đúng', read: 'Đọc câu rồi chọn hình đúng', fill: 'Điền từ còn thiếu', order: 'Xếp thành câu đúng',
  spell: 'Điền chữ còn thiếu', missing: 'Chọn chữ còn thiếu', scramble: 'Xếp chữ thành từ đúng', keys: 'Nghe và đánh vần từ này',
  lname: 'Nghe tên rồi chọn chữ', lsound: 'Nghe âm rồi chọn chữ', lfirst: 'Từ này bắt đầu bằng chữ nào?', lcase: 'Chữ thường nào là bạn của chữ này?',
  choose: 'Chọn câu trả lời đúng', gap: 'Chọn từ đúng cho chỗ trống', pattern: 'Từ này viết thế nào?', write: 'Nghe rồi viết lại câu',
  blend: 'Ghép các âm lại, rồi chọn hình đúng', reply: 'Chọn câu trả lời hợp nhất',
  animal: 'Đoán xem tôi là con gì?', riddle: 'Đoán xem tôi là gì?', odd: 'Hình nào khác nhóm?', story: 'Bé nhớ truyện không?',
  match: 'Chạm vào hình, rồi chạm vào từ của hình đó', hide: 'Tìm giúp Hà Phương hình này nhé', memory: 'Lật hai thẻ để tìm một cặp hình và từ', race: 'Từ này có đúng với hình không?',
  recall: 'Bé nhìn hình, tự nói câu rồi nghe lại nhé',
  fetch: 'Nghe hết rồi lấy đủ các hình', gone: 'Nhìn thật kỹ và nhớ các hình này nhé', lost: 'Hình nào biến mất rồi? Bé nói to tên của hình đó nhé', bridge: 'Xếp các từ thành câu để xây cầu', almost: 'Thử từ khác nhé', place: 'Nghe rồi đặt đồ vào đúng chỗ',
};
