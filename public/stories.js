// Truyện tranh: mỗi trang có nền `scene`, câu tiếng Anh, nghĩa, và các hình [tên hình, trái %, dưới %, rộng %, lật].
// Câu hỏi cuối truyện: [câu hỏi, nghĩa, đáp án đúng, các đáp án khác] (đều là tên hình).
const STORIES = [
  { id: 'tho-doi-bung', title: 'Chú thỏ đói bụng', en: 'The Hungry Rabbit', level: 1, cover: 'rabbit', hue: 130, pages: [
    ['meadow', 'The rabbit is hungry.', 'Chú thỏ đói bụng.', [['rabbit', 36, 6, 28]]],
    ['meadow', 'He sees an apple. It is too high!', 'Chú thấy một quả táo. Nó ở cao quá!', [['tree', 46, 14, 46], ['apple', 60, 52, 11], ['rabbit', 12, 6, 24]]],
    ['farm', 'He sees some corn. The cow is eating it.', 'Chú thấy bắp ngô. Cô bò đang ăn mất rồi.', [['cow', 46, 8, 36], ['corn', 36, 6, 14], ['rabbit', 6, 6, 22]]],
    ['meadow', 'He sees a carrot. It is big and orange!', 'Chú thấy củ cà rốt. Nó to và có màu cam!', [['carrot', 52, 8, 32], ['rabbit', 14, 6, 26]]],
    ['meadow', 'Thank you, says the rabbit. Yum, yum!', 'Cảm ơn nhé, chú thỏ nói. Ngon quá!', [['rabbit', 30, 8, 34], ['carrot', 58, 6, 18], ['heart', 62, 56, 12]]],
  ], ask: [
    ['Who is hungry?', 'Ai đói bụng?', 'rabbit', ['cow', 'cat', 'dog']],
    ['What does the rabbit eat?', 'Chú thỏ ăn gì?', 'carrot', ['apple', 'corn', 'banana']],
  ] },
  { id: 'qua-bong-dau-roi', title: 'Quả bóng đâu rồi?', en: 'Where Is My Ball?', level: 1, cover: 'ball', hue: 215, pages: [
    ['room', 'The dog has a ball. He plays every day.', 'Chú chó có quả bóng. Ngày nào chú cũng chơi.', [['dog', 26, 6, 30], ['ball', 60, 6, 16]]],
    ['room', 'Oh no! Where is my ball?', 'Ôi không! Bóng của mình đâu rồi?', [['dog', 36, 6, 30]]],
    ['room', 'Is it on the bed? No, it is the cat.', 'Nó ở trên giường à? Không, đó là bạn mèo.', [['bed', 40, 4, 50], ['cat', 52, 30, 20], ['dog', 6, 6, 26]]],
    ['room', 'Is it in the bag? No, it is a book.', 'Nó ở trong cặp à? Không, đó là quyển sách.', [['bag', 48, 6, 32], ['book', 78, 6, 16], ['dog', 10, 6, 26]]],
    ['room', 'Look! The baby has the ball.', 'Nhìn kìa! Em bé đang cầm bóng.', [['baby', 52, 8, 30], ['ball', 44, 4, 16], ['dog', 8, 6, 26]]],
    ['meadow', 'Now they play together.', 'Giờ thì cả hai cùng chơi.', [['baby', 58, 8, 26], ['ball', 44, 22, 13], ['dog', 12, 6, 28], ['sun', 74, 66, 18]]],
  ], ask: [
    ['What is the dog looking for?', 'Chú chó đang tìm gì?', 'ball', ['book', 'bag', 'kite']],
    ['Who has the ball?', 'Ai đang cầm bóng?', 'baby', ['cat', 'mother', 'boy']],
  ] },
  { id: 'xe-buyt-ra-bien', title: 'Xe buýt ra biển', en: 'The Bus Goes to the Beach', level: 2, cover: 'bus', hue: 190, pages: [
    ['street', 'It is a sunny day. The bus is happy.', 'Hôm nay trời nắng. Xe buýt vui lắm.', [['bus', 28, 5, 42], ['sun', 76, 66, 18]]],
    ['street', 'Hello, cat! Come with me.', 'Chào mèo! Đi với tớ nhé.', [['bus', 38, 5, 42], ['cat', 10, 5, 20]]],
    ['street', 'Hello, duck! Come with me.', 'Chào vịt! Đi với tớ nhé.', [['bus', 40, 5, 42], ['duck', 10, 5, 22]]],
    ['meadow', 'They sing a song on the way.', 'Các bạn vừa đi vừa hát.', [['bus', 28, 5, 44], ['cat', 32, 42, 14], ['duck', 48, 42, 14], ['sing', 74, 56, 14]]],
    ['beach', 'They see the big blue sea!', 'Các bạn thấy biển xanh bao la!', [['cat', 14, 6, 20], ['duck', 38, 6, 20], ['ship', 66, 44, 22]]],
    ['beach', 'The duck can swim. The cat has ice cream.', 'Vịt biết bơi. Còn mèo thì ăn kem.', [['duck', 60, 36, 20], ['cat', 14, 6, 24], ['ice cream', 36, 8, 13]]],
  ], ask: [
    ['Where do they go?', 'Các bạn đi đâu?', 'sea', ['school', 'mountain', 'house']],
    ['Who can swim?', 'Ai biết bơi?', 'duck', ['cat', 'bus', 'lion']],
    ['What does the cat have?', 'Mèo có gì?', 'ice cream', ['pizza', 'fish', 'milk']],
  ] },
  { id: 'gau-con-di-ngu', title: 'Gấu con đi ngủ', en: 'Little Bear Goes to Bed', level: 2, cover: 'bear', hue: 255, pages: [
    ['night', 'The moon is in the sky. It is night.', 'Trăng ở trên trời. Đêm đến rồi.', [['moon', 66, 58, 22], ['house', 24, 6, 38]]],
    ['room', 'Little Bear is not sleepy.', 'Gấu con chưa buồn ngủ.', [['bear', 34, 6, 32]]],
    ['room', 'He brushes his teeth.', 'Gấu con đánh răng.', [['bear', 24, 6, 32], ['brush', 56, 16, 18]]],
    ['room', 'Mother reads a story.', 'Mẹ đọc truyện.', [['bear', 46, 8, 38], ['bear', 14, 6, 22], ['book', 36, 4, 16]]],
    ['room', 'He hugs his teddy bear.', 'Gấu con ôm gấu bông.', [['bear', 28, 6, 32], ['teddy bear', 54, 4, 20]]],
    ['night', 'Good night, moon. Good night, Little Bear.', 'Chúc trăng ngủ ngon. Chúc gấu con ngủ ngon.', [['moon', 66, 58, 22], ['bed', 18, 4, 52], ['bear', 24, 28, 18]]],
  ], ask: [
    ['What is in the sky?', 'Trên trời có gì?', 'moon', ['sun', 'rainbow', 'kite']],
    ['What does Little Bear hug?', 'Gấu con ôm gì?', 'teddy bear', ['robot', 'ball', 'doll']],
  ] },
];
