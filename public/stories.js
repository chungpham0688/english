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
  { id: 'chiec-mu-bay', title: 'Chiếc mũ biết bay', en: 'The Flying Hat', level: 1, cover: 'hat', hue: 25, pages: [
    ['meadow', 'The girl has a new hat.', 'Cô bé có chiếc mũ mới.', [['girl', 34, 6, 30], ['hat', 35, 50, 28]]],
    ['meadow', 'Oh no! Here comes the wind.', 'Ôi không! Gió thổi tới rồi.', [['wind', 6, 40, 26], ['hat', 42, 52, 20], ['girl', 66, 6, 26]]],
    ['sky', 'The hat can fly, like a bird!', 'Chiếc mũ biết bay như chim!', [['hat', 38, 38, 28], ['bird', 12, 24, 18], ['cloud', 70, 60, 20]]],
    ['farm', 'Look! The hat is on the cow.', 'Nhìn kìa! Chiếc mũ ở trên bò.', [['cow', 38, 6, 38], ['hat', 35, 50, 18]]],
    ['farm', 'Thank you, cow! says the girl.', 'Cảm ơn bò nhé! Cô bé nói.', [['cow', 56, 6, 34], ['girl', 20, 6, 24], ['hat', 21, 42, 22], ['heart', 48, 58, 11]]],
  ], ask: [
    ['What can fly in the story?', 'Trong truyện, cái gì biết bay?', 'hat', ['shoe', 'cow', 'bag']],
    ['Who has the hat?', 'Ai đang giữ chiếc mũ?', 'cow', ['dog', 'horse', 'cat']],
  ] },
  { id: 'sinh-nhat-voi-con', title: 'Sinh nhật voi con', en: 'A Party for Elephant', level: 2, cover: 'elephant', hue: 325, pages: [
    ['meadow', 'It is a big day for the little elephant.', 'Hôm nay là ngày vui của voi con.', [['elephant', 32, 6, 36], ['sun', 76, 66, 18]]],
    ['meadow', 'The monkey has two yellow bananas.', 'Khỉ có hai quả chuối vàng.', [['monkey', 10, 6, 26], ['banana', 38, 6, 13], ['banana', 49, 10, 13], ['elephant', 64, 6, 32]]],
    ['meadow', 'The penguin has a red balloon.', 'Chim cánh cụt có quả bóng bay đỏ.', [['penguin', 14, 6, 24], ['balloon', 36, 32, 16], ['elephant', 62, 6, 32]]],
    ['meadow', 'The rabbit has a sweet cake.', 'Thỏ có chiếc bánh ngọt.', [['rabbit', 12, 6, 24], ['cake', 38, 6, 20], ['elephant', 62, 6, 32]]],
    ['meadow', 'They sing and dance all day.', 'Các bạn hát và nhảy cả ngày.', [['monkey', 3, 6, 20], ['penguin', 25, 6, 18], ['elephant', 44, 8, 30], ['rabbit', 76, 6, 20], ['ui-note', 30, 62, 10], ['ui-note', 72, 62, 10]]],
    ['night', 'Thank you, my friends! says the elephant.', 'Cảm ơn các bạn của tớ! Voi con nói.', [['elephant', 32, 6, 34], ['heart', 66, 46, 12], ['moon', 78, 64, 16]]],
  ], ask: [
    ['Who has the bananas?', 'Ai có chuối?', 'monkey', ['rabbit', 'penguin', 'elephant']],
    ['What does the rabbit have?', 'Thỏ có gì?', 'cake', ['balloon', 'banana', 'pizza']],
    ['Who is the party for?', 'Bữa tiệc dành cho ai?', 'elephant', ['monkey', 'penguin', 'rabbit']],
  ] },
  { id: 'canh-dieu-tren-cay', title: 'Cánh diều trên cây', en: 'The Kite in the Tree', level: 3, cover: 'kite', hue: 100, pages: [
    ['meadow', 'It is a windy day. A girl and a boy fly a kite.', 'Hôm nay trời nhiều gió. Hai bạn nhỏ thả diều.', [['girl', 10, 6, 22], ['boy', 36, 6, 22], ['kite', 66, 48, 24]]],
    ['meadow', 'The kite goes up and up. Then it stops in a tall tree.', 'Diều bay cao, cao mãi. Rồi nó mắc trên một cây cao.', [['tree', 46, 8, 46], ['kite', 56, 54, 20], ['girl', 6, 6, 18], ['boy', 26, 6, 18]]],
    ['meadow', 'The boy is sad. The tree is too tall for him.', 'Cậu bé buồn. Cái cây cao quá so với cậu.', [['sad', 16, 6, 24], ['tree', 50, 8, 44], ['kite', 60, 54, 18]]],
    ['meadow', 'The girl sees a giraffe. Can you help us, please?', 'Cô bé thấy bạn hươu cao cổ. Bạn giúp chúng tớ nhé?', [['girl', 14, 6, 24], ['giraffe', 52, 6, 38]]],
    ['meadow', 'The giraffe has a long neck. He gets the kite for them.', 'Hươu cao cổ có cái cổ dài. Bạn ấy lấy diều xuống giúp.', [['tree', 56, 8, 42], ['giraffe', 26, 6, 38], ['kite', 50, 52, 18]]],
    ['meadow', 'Now three friends play in the sun.', 'Giờ thì ba người bạn cùng chơi dưới nắng.', [['girl', 8, 6, 22], ['giraffe', 32, 6, 34], ['boy', 70, 6, 22], ['kite', 8, 58, 16], ['sun', 76, 66, 17]]],
  ], ask: [
    ['Where does the kite stop?', 'Cánh diều mắc ở đâu?', 'tree', ['house', 'car', 'sea']],
    ['How does the boy feel?', 'Cậu bé cảm thấy thế nào?', 'sad', ['happy', 'sleepy', 'angry']],
    ['Who gets the kite?', 'Ai lấy được cánh diều?', 'giraffe', ['monkey', 'elephant', 'bird']],
  ] },
  { id: 'ngay-mua-cua-mai', title: 'Ngày mưa của Mai', en: 'Mai and the Rainy Day', level: 3, cover: 'umbrella', hue: 200, pages: [
    ['room', 'Mai wakes up early. She wants to go to the beach.', 'Mai dậy sớm. Bạn ấy muốn đi biển.', [['bed', 44, 4, 50], ['girl', 14, 6, 24]]],
    ['room', 'She looks out of the window. It is raining!', 'Bạn ấy nhìn ra cửa sổ. Trời đang mưa!', [['window', 48, 34, 30], ['rain', 55, 44, 16], ['girl', 14, 6, 26]]],
    ['room', 'Mai is sad, but her father has an idea.', 'Mai buồn, nhưng bố có một ý hay.', [['sad', 16, 6, 24], ['father', 50, 6, 30], ['ui-bulb', 78, 52, 12]]],
    ['room', 'Today the sofa is a boat, and the room is the sea.', 'Hôm nay ghế sofa là con thuyền, căn phòng là biển.', [['sofa', 34, 4, 48], ['girl', 46, 32, 15], ['father', 60, 32, 15], ['boat', 6, 8, 20]]],
    ['room', 'They eat watermelon and drink juice on the boat.', 'Hai bố con ăn dưa hấu và uống nước ép trên thuyền.', [['girl', 8, 6, 22], ['watermelon', 34, 6, 18], ['juice', 53, 6, 14], ['father', 70, 6, 24]]],
    ['meadow', 'Then the rain stops. Look, a rainbow in the sky!', 'Rồi mưa tạnh. Nhìn kìa, cầu vồng trên trời!', [['rainbow', 50, 46, 32], ['girl', 10, 6, 22], ['father', 34, 6, 24]]],
  ], ask: [
    ['Where does Mai want to go?', 'Mai muốn đi đâu?', 'beach', ['school', 'mountain', 'shop']],
    ['What is the boat in the story?', 'Trong truyện, cái gì làm con thuyền?', 'sofa', ['bed', 'table', 'chair']],
    ['What do they eat?', 'Hai bố con ăn gì?', 'watermelon', ['banana', 'cake', 'pizza']],
    ['What do they see in the sky?', 'Họ thấy gì trên trời?', 'rainbow', ['moon', 'kite', 'plane']],
  ] },
];
