// Chương trình học: 3 chương trình, mỗi chương trình 3 chặng, 12 học phần. Chỉ có dữ liệu, phần chạy nằm ở course.js.
// Bài học: t: tên, g: điều bé làm được sau bài (để trống thì app tự ghi theo từ mới), w: từ mới, x: hoạt động riêng của bài.
// Bài 3–4 tuổi: u: id chủ đề trong toddler.js, w: từ mới (hoặc các chữ cái), mix: ôn nhiều chủ đề.
// x: letters:<n> (bài chữ cái n), phonics:<id>, grammar:<id>, text:<id> (đọc), hear:<id> (nghe), talk:<id trong lessons.js>, story:<id>, frame:<id> (viết theo mẫu), song:<id>, blend.
// video: chủ đề trong videos.js; mỗi bài lấy lần lượt một video, là phần không bắt buộc.
const PROGRAMS = [
  {
    id: 'A', age: 3, title: 'Chương trình 3–4 tuổi', en: 'Toddler Explorer', level: 'Cấp 1', cover: 'teddy bear', hue: 45, mins: 10, days: [1, 2, 3, 4, 5], advice: '5 đến 10 phút mỗi ngày, 5 ngày mỗi tuần. Nhạc, tranh, nghe và trò chơi nhẹ.',
    goals: ['Quen với âm thanh tiếng Anh', 'Nhận ra đồ vật, con vật và màu sắc quen thuộc', 'Hiểu các từ đơn giản hằng ngày', 'Nghe và bắt chước theo', 'Thấy thoải mái khi nghe tiếng Anh'],
    phases: ['Làm quen', 'Thế giới quanh con', 'Con lớn rồi'],
    modules: [
      { title: 'Xin chào và tạm biệt', en: 'Hello, Goodbye & Greetings', cover: 'hello', goals: ['Vẫy tay chào và tạm biệt khi nghe từ', 'Nói theo hello, goodbye, thank you'], lessons: [
        { t: 'Xin chào', u: 'chao', w: 'hello, goodbye' }, { t: 'Buổi sáng và buổi tối', u: 'chao', w: 'good morning, good night' }, { t: 'Cảm ơn', u: 'chao', w: 'thank you', x: ['song:twinkle'] }] },
      { title: 'Bài hát và chữ cái', en: 'Alphabet Songs & Letter Recognition', cover: 'ui-abc', goals: ['Hát theo bài ABC', 'Nhận ra vài chữ cái in hoa'], lessons: [
        { t: 'Chữ A đến E', u: 'abc', w: 'A, B, C, D, E', x: ['song:abc'] }, { t: 'Chữ F đến J', u: 'abc', w: 'F, G, H, I, J' }, { t: 'Chữ K đến O', u: 'abc', w: 'K, L, M, N, O', x: ['song:abc'] },
        { t: 'Chữ P đến T', u: 'abc', w: 'P, Q, R, S, T' }, { t: 'Chữ U đến Z', u: 'abc', w: 'U, V, W, X, Y, Z', x: ['song:abc'] }] },
      { title: 'Đếm từ 1 đến 5', en: 'Numbers 1–5', cover: 'three', goals: ['Đếm theo từ 1 đến 5', 'Chọn đúng số khi nghe'], lessons: [
        { t: 'Một và hai', u: 'so', w: 'one, two' }, { t: 'Ba, bốn, năm', u: 'so', w: 'three, four, five' }, { t: 'Đếm vịt cùng Hà Phương', u: 'so', w: '', x: ['count'] }] },
      { title: 'Màu sắc', en: 'Basic Colors', cover: 'rainbow', goals: ['Chỉ đúng 8 màu khi nghe tên'], lessons: [
        { t: 'Đỏ và xanh dương', u: 'mau', w: 'red, blue' }, { t: 'Vàng và xanh lá', u: 'mau', w: 'yellow, green' }, { t: 'Cam và hồng', u: 'mau', w: 'orange, pink' }, { t: 'Đen và trắng', u: 'mau', w: 'black, white' }] },
      { title: 'Con vật và tiếng kêu', en: 'Animals & Animal Sounds', cover: 'cow', goals: ['Nhận ra 10 con vật', 'Đoán con vật qua tiếng kêu'], lessons: [
        { t: 'Mèo, chó và chim', u: 'con-vat', w: 'cat, dog, bird' }, { t: 'Bò, lợn và vịt', u: 'con-vat', w: 'cow, pig, duck', x: ['song:macdonald'] }, { t: 'Cừu và ngựa', u: 'con-vat', w: 'sheep, horse', x: ['song:mary'] }, { t: 'Ếch và khỉ', u: 'con-vat', w: 'frog, monkey' }] },
      { title: 'Trái cây và món ăn', en: 'Fruits & Food', cover: 'strawberry', goals: ['Gọi tên trái cây quen thuộc', 'Nhận ra món ăn hằng ngày'], lessons: [
        { t: 'Táo, chuối và dâu', u: 'trai-cay', w: 'apple, banana, strawberry' }, { t: 'Nho, dưa hấu và xoài', u: 'trai-cay', w: 'grapes, watermelon, mango' }, { t: 'Cơm, trứng và bánh mì', u: 'do-an', w: 'rice, egg, bread' }, { t: 'Sữa, nước và bánh ngọt', u: 'do-an', w: 'milk, water, cake' }] },
      { title: 'Gia đình của con', en: 'My Family', cover: 'family', goals: ['Chỉ và gọi tên người thân'], lessons: [
        { t: 'Bố, mẹ và em bé', u: 'gia-dinh', w: 'mother, father, baby' }, { t: 'Ông và bà', u: 'gia-dinh', w: 'grandmother, grandfather' }, { t: 'Anh chị em', u: 'gia-dinh', w: 'brother, sister' }] },
      { title: 'Cơ thể của con', en: 'My Body', cover: 'hand', goals: ['Chạm đúng bộ phận cơ thể khi nghe'], lessons: [
        { t: 'Mắt, mũi, miệng', u: 'co-the', w: 'eye, nose, mouth' }, { t: 'Tai và tay', u: 'co-the', w: 'ear, hand' }, { t: 'Chân và cánh tay', u: 'co-the', w: 'foot, leg, arm' }] },
      { title: 'Đồ chơi và đồ vật', en: 'Toys & Everyday Objects', cover: 'ball', goals: ['Nhận ra đồ chơi và đồ dùng quanh nhà'], lessons: [
        { t: 'Bóng, gấu bông và bóng bay', u: 'do-choi', w: 'ball, teddy bear, balloon' }, { t: 'Người máy, trống và diều', u: 'do-choi', w: 'robot, drum, kite' }, { t: 'Cốc, thìa và sách', u: 'do-vat', w: 'cup, spoon, book' }, { t: 'Giường, ghế và đồng hồ', u: 'do-vat', w: 'bed, chair, clock' }] },
      { title: 'Bé làm gì?', en: 'Simple Actions', cover: 'dance', goals: ['Làm theo lời nói đơn giản'], lessons: [
        { t: 'Ăn, uống và ngủ', u: 'hanh-dong', w: 'eat, drink, sleep' }, { t: 'Chạy, nhảy múa và vỗ tay', u: 'hanh-dong', w: 'run, dance, clap', x: ['song:row'] }, { t: 'Đi bộ, bơi và hát', u: 'hanh-dong', w: 'walk, swim, sing', x: ['song:rain'] }] },
      { title: 'Vui buồn của con', en: 'Feelings & Emotions', cover: 'happy', goals: ['Chọn đúng khuôn mặt cảm xúc', 'Nói theo I am happy'], lessons: [
        { t: 'Vui và buồn', u: 'cam-xuc', w: 'happy, sad' }, { t: 'Giận và sợ', u: 'cam-xuc', w: 'angry, scared' }, { t: 'Ngạc nhiên và buồn ngủ', u: 'cam-xuc', w: 'surprised, sleepy', x: ['song:twinkle'] }] },
      { title: 'Ôn tập và vui chơi', en: 'Revision & Fun Activities', cover: 'ui-gift', goals: ['Nhớ lại những từ đã học', 'Tự tin nghe và chọn'], lessons: [
        { t: 'Ôn con vật và màu sắc', mix: ['con-vat: cat, dog, cow, duck', 'mau: red, blue, yellow'], x: ['song:macdonald'] }, { t: 'Ôn món ăn và số đếm', mix: ['trai-cay: apple, banana', 'do-an: milk, egg', 'so: one, two, three'] },
        { t: 'Ôn gia đình và cơ thể', mix: ['gia-dinh: mother, father, baby', 'co-the: eye, nose, hand'], x: ['song:row'] }, { t: 'Ôn đồ chơi, việc làm và cảm xúc', mix: ['do-choi: ball, robot', 'hanh-dong: eat, run, sleep', 'cam-xuc: happy, sad'], x: ['song:abc'] }] },
    ],
  },
  {
    id: 'B', age: 5, title: 'Chương trình 5–6 tuổi', en: 'Little Learner', level: 'Cấp 2', cover: 'ui-abc', hue: 205, mins: 15, days: [1, 2, 3, 4, 5], advice: '10 đến 15 phút mỗi ngày, 5 ngày mỗi tuần. Từ vựng, âm chữ cái, nghe và trò chơi.',
    goals: ['Nhận ra 26 chữ cái và âm cơ bản', 'Ghép âm thành từ ngắn', 'Quen khoảng 300 đến 500 từ (mục tiêu, không bắt buộc)', 'Hiểu và dùng câu đơn giản', 'Bắt đầu đọc từ ngắn', 'Trả lời câu hỏi đơn giản'],
    phases: ['Chữ, số và thế giới quanh bé', 'Nhà, trường và sức khỏe', 'Bé nói tiếng Anh'],
    modules: [
      { title: 'Chữ cái và âm', en: 'Alphabet & Phonics', cover: 'ui-abc', video: 'chu-cai', goals: ['Đọc tên và âm của 26 chữ cái', 'Ghép ba âm thành một từ'], lessons: [
        { t: 'Chữ A đến D', x: ['letters:0'] }, { t: 'Chữ E đến I', x: ['letters:1'] }, { t: 'Chữ J đến M', x: ['letters:2'] }, { t: 'Chữ N đến Q', x: ['letters:3'] }, { t: 'Chữ R đến V', x: ['letters:4'] }, { t: 'Chữ W đến Z', x: ['letters:5'] },
        { t: 'Âm a và e ngắn', x: ['phonics:a', 'phonics:e', 'blend'] }, { t: 'Âm i và o ngắn', x: ['phonics:i', 'phonics:o', 'blend'] }, { t: 'Âm u ngắn và ghép âm', x: ['phonics:u', 'blend'] }] },
      { title: 'Số, hình và màu', en: 'Numbers, Shapes & Colors', cover: 'three', video: 'so-dem', goals: ['Đếm đến 20', 'Gọi tên hình khối và màu sắc'], lessons: [
        { t: 'Màu sắc quen thuộc', w: 'red, orange, yellow, green, blue, pink' }, { t: 'Thêm màu mới', w: 'purple, brown, black, white, gray, gold', x: ['grammar:color'] }, { t: 'Đếm từ 1 đến 5', w: 'one, two, three, four, five' }, { t: 'Đếm từ 6 đến 10', w: 'six, seven, eight, nine, ten' },
        { t: 'Đếm từ 11 đến 15', w: 'eleven, twelve, thirteen, fourteen, fifteen' }, { t: 'Đếm từ 16 đến 20', w: 'sixteen, seventeen, eighteen, nineteen, twenty' }, { t: 'Hình khối', w: 'circle, square, triangle, rectangle, star' }, { t: 'Thêm hình khối', w: 'heart, oval, diamond, hexagon, crescent' }] },
      { title: 'Con vật và thiên nhiên', en: 'Animals & Nature', cover: 'lion', video: 'dong-vat', goals: ['Gọi tên 25 con vật', 'Kể vài thứ trong thiên nhiên'], lessons: [
        { t: 'Thú cưng', w: 'cat, dog, bird, fish, rabbit' }, { t: 'Ở nông trại', w: 'cow, pig, horse, sheep, duck', x: ['text:farm'] }, { t: 'Trong rừng rậm', w: 'monkey, elephant, lion, tiger, snake' }, { t: 'Động vật khắp nơi', w: 'bear, giraffe, penguin, butterfly, frog' }, { t: 'Bạn mới trong rừng', w: 'fox, zebra, turtle, whale, owl' },
        { t: 'Bầu trời', w: 'sun, moon, cloud, rainbow, rain' }, { t: 'Thiên nhiên kỳ thú', w: 'volcano, island, fire, lightning, cactus' }, { t: 'Cây và núi', w: 'tree, flower, leaf, mountain, sea', x: ['story:tho-doi-bung'] }] },
      { title: 'Gia đình và bạn bè', en: 'Family & Friends', cover: 'family', video: 'nguoi-than', goals: ['Giới thiệu người trong nhà', 'Chào hỏi bạn bè'], lessons: [
        { t: 'Bố mẹ và anh chị em', w: 'family, mother, father, brother, sister' }, { t: 'Ông bà và em bé', w: 'grandmother, grandfather, baby, boy, girl', x: ['text:family'] }, { t: 'Chào bạn', w: 'hello, goodbye, friend, thank you, please', x: ['talk:chao-hoi'] }, { t: 'Những người giúp đỡ em', w: 'teacher, doctor, farmer, firefighter, police officer', x: ['grammar:who'] }] },
      { title: 'Đồ ăn và thức uống', en: 'Food & Drinks', cover: 'pizza', video: 'mon-an', goals: ['Nói món mình thích', 'Gọi tên trái cây, rau củ'], lessons: [
        { t: 'Trái cây', w: 'apple, banana, grapes, strawberry, watermelon' }, { t: 'Thêm trái cây', w: 'pineapple, mango, lemon, peach, coconut' }, { t: 'Rau củ', w: 'carrot, tomato, potato, corn, broccoli', x: ['grammar:like'] }, { t: 'Bữa cơm', w: 'rice, noodles, soup, egg, chicken' },
        { t: 'Trong bếp', w: 'cucumber, onion, mushroom, honey, cup, spoon' }, { t: 'Thức uống', w: 'water, milk, juice, bread, cheese' }, { t: 'Món ngọt', w: 'cake, ice cream, candy, cookie, chocolate' }, { t: 'Bữa trưa vui vẻ', w: 'pizza, burger, sandwich, popcorn, donut', x: ['story:chiec-mu-bay'] }] },
      { title: 'Nhà và trường của em', en: 'My Home & School', cover: 'house', video: 'ngoi-nha', goals: ['Kể tên đồ vật trong nhà và lớp học', 'Nói đồ vật ở đâu'], lessons: [
        { t: 'Ngôi nhà', w: 'house, door, window, kitchen, bedroom' }, { t: 'Đồ trong phòng', w: 'bed, table, chair, sofa, light' }, { t: 'Đồ dùng trong nhà', w: 'TV, key, bath, mirror, basket', x: ['story:qua-bong-dau-roi'] }, { t: 'Phòng tắm và khu vườn', w: 'bathroom, toilet, phone, toothbrush, garden' }, { t: 'Cặp sách của em', w: 'school, book, pencil, pen, bag' },
        { t: 'Trong lớp học', w: 'ruler, scissors, crayon, notebook, clock', x: ['grammar:where'] }, { t: 'Đồ chơi của em', w: 'ball, doll, robot, kite, teddy bear' }, { t: 'Thêm đồ chơi', w: 'puzzle, drum, balloon, piano, guitar' }, { t: 'Chơi ngoài sân', w: 'scooter, skateboard, yo-yo, dice, game' }] },
      { title: 'Cơ thể và sức khỏe', en: 'Body & Health', cover: 'hand', video: 'co-the', goals: ['Gọi tên bộ phận cơ thể', 'Nói mình thấy thế nào'], lessons: [
        { t: 'Khuôn mặt', w: 'face, eye, ear, nose, mouth' }, { t: 'Tay và chân', w: 'hand, foot, leg, arm, finger' }, { t: 'Giữ sạch sẽ', w: 'tooth, tongue, soap, brush, shower' }, { t: 'Em thấy thế nào?', w: 'happy, sad, angry, scared, sleepy' }, { t: 'Bên trong cơ thể', w: 'brain, bone, thumb, mask, thermometer' }, { t: 'Khi bị ốm', w: 'sick, headache, medicine, bandage, sneeze' }] },
      { title: 'Quần áo và thời tiết', en: 'Clothes & Weather', cover: 'dress', video: 'quan-ao', goals: ['Nói mình mặc gì', 'Nói về nắng, mưa, nóng, lạnh'], lessons: [
        { t: 'Quần áo hằng ngày', w: 'shirt, pants, dress, shoe, sock' }, { t: 'Đồ mùa lạnh', w: 'hat, scarf, coat, glove, boots' }, { t: 'Đồ đi chơi', w: 'shorts, cap, glasses, umbrella, watch' }, { t: 'Đồ thật đặc biệt', w: 'ring, crown, tie, swimsuit, sandals' }, { t: 'Thời tiết hôm nay', w: 'weather, sunny, wind, snow, hot, cold', x: ['story:ngay-mua-cua-mai'] }] },
      { title: 'Một ngày của em', en: 'Daily Routines', cover: 'brush', video: 'moi-ngay', goals: ['Kể việc mình làm mỗi ngày'], lessons: [
        { t: 'Buổi sáng', w: 'wake up, eat, drink, wash, good morning' }, { t: 'Ở trường', w: 'read, write, draw, sing, cut' }, { t: 'Giờ chơi', w: 'run, walk, swim, dance, clap' }, { t: 'Buổi tối', w: 'cook, sleep, play, watch TV, hug', x: ['text:day', 'story:gau-con-di-ngu'] }] },
      { title: 'Nơi chốn và xe cộ', en: 'Places & Transportation', cover: 'car', video: 'xe-co', goals: ['Gọi tên xe cộ', 'Nói nơi mình đến'], lessons: [
        { t: 'Xe trên đường', w: 'car, bus, bike, truck, motorbike' }, { t: 'Máy bay và tàu thuyền', w: 'plane, boat, train, helicopter, ship' }, { t: 'Xe cứu hộ', w: 'fire truck, ambulance, police car, taxi, rocket' }, { t: 'Những chiếc xe lạ', w: 'tractor, van, canoe, cable car, race car' }, { t: 'Đi chơi', w: 'park, zoo, farm, beach, playground', x: ['story:xe-buyt-ra-bien'] }, { t: 'Trong thành phố', w: 'hospital, shop, street, city, bridge' }] },
      { title: 'Hỏi và trả lời', en: 'Simple Questions & Answers', cover: 'speak', video: 'loi-chao', goals: ['Trả lời What, Who, Where, How many', 'Hỏi lại bạn một câu ngắn'], lessons: [
        { t: 'Đây là cái gì?', g: 'Trả lời được câu “What is this?”', x: ['grammar:what'] }, { t: 'Màu gì vậy?', g: 'Trả lời được câu “What color is it?”', x: ['grammar:color'] }, { t: 'Có mấy cái?', g: 'Trả lời được câu “How many?”', x: ['grammar:many'] },
        { t: 'Bạn thích gì?', g: 'Trả lời được “Yes, I do” và “No, I don’t”', x: ['grammar:like'] }, { t: 'Ở đâu nhỉ?', g: 'Trả lời được câu “Where is it?”', x: ['grammar:where'] }, { t: 'Ai đấy?', g: 'Trả lời được câu “Who is this?”', x: ['grammar:who'] }] },
      { title: 'Ôn tập và luyện nói', en: 'Revision & Speaking Practice', cover: 'ui-cup', video: 'loi-chao', goals: ['Nhớ lại từ của cả cấp', 'Nói vài câu về mình'], lessons: [
        { t: 'Ôn con vật và món ăn', g: 'Nhớ lại từ đã học và nói thành câu', old: 'lion, elephant, rabbit, apple, pizza, milk, banana, penguin', x: ['text:farm'] }, { t: 'Ôn nhà, trường và quần áo', g: 'Nhớ lại từ đã học và nói thành câu', old: 'house, bed, book, pencil, shirt, hat, shoe, chair', x: ['story:sinh-nhat-voi-con'] },
        { t: 'Ôn việc làm và xe cộ', g: 'Nhớ lại từ đã học và nói thành câu', old: 'run, eat, sleep, read, bus, plane, train, bike', x: ['text:day'] }, { t: 'Bé giới thiệu mình', g: 'Nói được tên và điều mình thích', old: 'hello, friend, happy, family, thank you, goodbye', x: ['talk:chao-hoi'] }] },
    ],
  },
  {
    id: 'C', age: 7, title: 'Chương trình 7–8 tuổi', en: 'Young English Explorer', level: 'Cấp 3', cover: 'rocket', hue: 265, mins: 20, days: [1, 2, 3, 4, 5], advice: '15 đến 25 phút mỗi ngày, 5 đến 6 ngày mỗi tuần. Từ vựng, đọc, nghe, nói và viết.',
    goals: ['Mở rộng vốn từ lên khoảng 600 từ (mục tiêu, không bắt buộc)', 'Nghe và nói tốt hơn', 'Đọc hiểu câu và đoạn ngắn', 'Học ngữ pháp cơ bản qua ví dụ', 'Viết từ và câu đơn giản', 'Tham gia hội thoại ngắn'],
    phases: ['Đọc và giới thiệu bản thân', 'Cuộc sống hằng ngày', 'Ngữ pháp, câu và dự án'],
    modules: [
      { title: 'Âm và tập đọc', en: 'Phonics & Reading', cover: 'read', video: 'chu-cai', goals: ['Đọc các nhóm chữ sh, ch, th, ee, oo, ai', 'Đọc từ có e câm'], lessons: [
        { t: 'sh và ch', x: ['phonics:sh', 'phonics:ch'] }, { t: 'th và ck', x: ['phonics:th', 'phonics:ck'] }, { t: 'ee và ea', x: ['phonics:ee', 'phonics:ea'] }, { t: 'oo và ai', x: ['phonics:oo', 'phonics:ai'] }, { t: 'Chữ e câm', x: ['phonics:a_e', 'phonics:i_e', 'phonics:o_e'] }, { t: 'Tập đọc đoạn ngắn', g: 'Đọc trơn một đoạn 5 câu', x: ['text:cat', 'text:farm'] }] },
      { title: 'Giới thiệu bản thân', en: 'Personal Information', cover: 'student', video: 'noi-chuyen', goals: ['Nói tên, tuổi, nơi ở', 'Viết vài câu về mình'], lessons: [
        { t: 'Tên và nơi ở', w: 'name, country, city, live, student, from', x: ['talk:gioi-thieu'] }, { t: 'Ngôn ngữ và am, is, are', w: 'language, speak, fine, sorry', x: ['grammar:be'] }, { t: 'Tâm trạng của em', w: 'tired, bored, shy, excited, worried, proud, surprised' }, { t: 'Bài viết đầu tiên', g: 'Viết được 5 câu về mình', x: ['text:nam', 'frame:me'] }] },
      { title: 'Gia đình và mọi người', en: 'Family & Relationships', cover: 'family', video: 'nguoi-than', goals: ['Kể về nghề nghiệp của người thân', 'Dùng my, your, his, her'], lessons: [
        { t: 'Gia đình lớn', w: 'children, husband, wife, king, queen', x: ['talk:gia-dinh'] }, { t: 'Của ai?', g: 'Dùng đúng my, your, his, her', x: ['grammar:my'] }, { t: 'Nghề nghiệp', w: 'chef, scientist, singer, judge, mechanic, builder' }, { t: 'Thêm nghề nghiệp', w: 'worker, detective, guard, pilot, astronaut', x: ['text:jobs'] }, { t: 'Nhân vật truyện cổ', w: 'wizard, superhero, fairy, dragon, castle', x: ['story:canh-dieu-tren-cay'] }] },
      { title: 'Trường học và việc học', en: 'School & Learning', cover: 'school', video: 'truong-hoc', goals: ['Nói thời khóa biểu theo thứ', 'Gọi tên đồ dùng học tập'], lessons: [
        { t: 'Thứ trong tuần', w: 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday', x: ['grammar:on'] }, { t: 'Đồ dùng học tập', w: 'computer, paintbrush, globe, picture, bell, paper' }, { t: 'Phòng thí nghiệm', w: 'flag, magnet, microscope, calendar, telescope, compass' }, { t: 'Các tháng đầu năm', w: 'January, February, March, April, May, June' }, { t: 'Các tháng cuối năm', w: 'July, August, September, October, November, December' },
        { t: 'Thời gian', w: 'time, today, tomorrow, week, month, half, late', x: ['talk:thoi-gian', 'text:week'] }] },
      { title: 'Món ăn và mua sắm', en: 'Food & Shopping', cover: 'price', video: 'mon-an', goals: ['Hỏi giá và mua đồ', 'Gọi món đơn giản'], lessons: [
        { t: 'Món em thích', w: 'salad, fries, hot dog, spaghetti, pancake, waffle, pie' }, { t: 'Đi chợ', w: 'meat, bacon, shrimp, vegetable, lettuce, eggplant, pepper' }, { t: 'Trái cây lạ', w: 'avocado, kiwi, blueberry, melon, peanut, pear, cherry' }, { t: 'Gia vị và bánh kẹo', w: 'butter, salt, garlic, sweet potato, cupcake, lollipop, dumpling, sushi' }, { t: 'Trên bàn ăn', w: 'teapot, fork, knife, plate, bowl, chopsticks, bottle', x: ['talk:an-uong'] },
        { t: 'Ở cửa hàng', w: 'buy, price, cheap, expensive, size, money, pay', x: ['talk:mua-sam', 'grammar:much'] }] },
      { title: 'Việc hằng ngày', en: 'Daily Activities', cover: 'alarm clock', video: 'moi-ngay', goals: ['Kể một ngày bằng câu đầy đủ', 'Dùng always, usually, never'], lessons: [
        { t: 'Bao lâu một lần?', w: 'always, usually, never, work, study, breakfast, coffee', x: ['talk:hang-ngay'] }, { t: 'Việc em làm', w: 'think, look, listen, stand, open, call, help, alarm clock' }, { t: 'Dọn nhà cùng mẹ', w: 'broom, bucket, sponge, trash, clean, dirty', x: ['talk:nha-cua'] }, { t: 'Vận động', w: 'throw, lift, row, juggle, climb, ride, win', x: ['grammar:can'] }, { t: 'Chuyện vui buồn', w: 'kiss, shout, dream, cry, laugh', x: ['text:sunday'] }] },
      { title: 'Nơi chốn và chỉ đường', en: 'Places & Directions', cover: 'map', video: 'xe-co', goals: ['Hỏi và chỉ đường', 'Gọi tên nơi trong thành phố'], lessons: [
        { t: 'Trong phố', w: 'bank, library, restaurant, cinema, stadium, post office' }, { t: 'Trên đường đi', w: 'traffic light, bus stop, gas station, factory, station, village' }, { t: 'Rẽ trái, rẽ phải', w: 'left, right, straight, near, far, map', x: ['talk:hoi-duong', 'grammar:turn'] }, { t: 'Đi du lịch', w: 'airport, ticket, passport, hotel, trip, visit, luggage', x: ['talk:du-lich'] }, { t: 'Đường đến thư viện', g: 'Đọc hiểu một đoạn chỉ đường', old: 'library, left, right, park, traffic light, bridge', x: ['text:library'] }] },
      { title: 'Sở thích và thể thao', en: 'Hobbies & Sports', cover: 'soccer', video: 'do-choi', goals: ['Nói về sở thích của mình và của bạn'], lessons: [
        { t: 'Môn thể thao với bóng', w: 'soccer, basketball, baseball, tennis, volleyball, table tennis' }, { t: 'Vận động khắp nơi', w: 'badminton, bowling, boxing, karate, skiing, surfing, ice skating' }, { t: 'Sở thích', w: 'fishing, camping, tent, chess, painting, yoga, magic, trophy', x: ['grammar:doing'] }, { t: 'Nhạc cụ và đồ chơi', w: 'trumpet, slide, bubbles, frisbee, roller skates' }, { t: 'Sở thích của em', g: 'Viết và nói về sở thích', x: ['text:hobby', 'frame:hobby'] }] },
      { title: 'Động vật và môi trường', en: 'Animals & Environment', cover: 'earth', video: 'thien-nhien', goals: ['Tả con vật và nơi chúng sống', 'Nói cách giữ môi trường sạch'], lessons: [
        { t: 'Thú hoang dã', w: 'wolf, deer, kangaroo, panda, koala, camel, gorilla' }, { t: 'Những bạn to lớn', w: 'dinosaur, rhino, buffalo, goat, hippo' }, { t: 'Dưới nước', w: 'crocodile, dolphin, shark, octopus, crab, seal' }, { t: 'Côn trùng và thú nhỏ', w: 'snail, bee, ant, spider, ladybug, mouse, squirrel, hedgehog' }, { t: 'Các loài chim', w: 'parrot, eagle, peacock, swan, bat, rooster, chick, feather' },
        { t: 'Cảnh thiên nhiên', w: 'desert, forest, river, wave, rock, wood, shell, sky, palm tree' }, { t: 'Bốn mùa', w: 'spring, summer, autumn, winter, storm, fog, snowflake, tornado', x: ['talk:thoi-tiet'] }, { t: 'Giữ trái đất sạch', w: 'earth, planet, recycle, grass, rose, sunflower, seed', x: ['text:earth'] }] },
      { title: 'Ngữ pháp cơ bản', en: 'Basic Grammar', cover: 'ui-bulb', video: 'noi-chuyen', goals: ['Dùng đúng a, an, số nhiều, this, that', 'Nói việc đang làm bằng -ing'], lessons: [
        { t: 'a và an', g: 'Chọn đúng a hoặc an', x: ['grammar:an'] }, { t: 'Một hay nhiều', g: 'Thêm s cho danh từ số nhiều', x: ['grammar:plural'] }, { t: 'this, that, these, those', g: 'Chỉ đồ vật ở gần và ở xa', x: ['grammar:this'] }, { t: 'have và has', g: 'Nói mình có gì', x: ['grammar:have'] }, { t: 'Đang làm gì?', g: 'Nói việc đang xảy ra với -ing', x: ['grammar:ing'] }, { t: 'in, on, under', g: 'Nói vị trí của đồ vật', x: ['grammar:prep'] }, { t: 'there is, there are', g: 'Nói có gì ở một nơi', x: ['grammar:there'] }] },
      { title: 'Xây câu', en: 'Sentence Building', cover: 'write', video: 'noi-chuyen', goals: ['Dùng từ miêu tả trong câu', 'Xếp và viết câu đúng thứ tự'], lessons: [
        { t: 'To, nhỏ, cao, thấp', w: 'big, small, tall, short, long' }, { t: 'Nhanh, chậm, mới, cũ', w: 'fast, slow, new, old, empty, full' }, { t: 'Ồn ào hay yên lặng', w: 'loud, quiet, dark, bright, wet, heavy' }, { t: 'Mùi vị và vẻ đẹp', w: 'sweet, sour, strong, beautiful, cute, dangerous, delicious, hungry', x: ['grammar:adj'] }, { t: 'Đồ dùng hữu ích', w: 'camera, radio, printer, keyboard, headphones, battery, flashlight' }, { t: 'Hộp dụng cụ', w: 'hammer, ladder, saw, rope, lock, box, needle, yarn' }, { t: 'Gửi thư cho bạn', w: 'letter, gift, newspaper, coin, purse, vase, candle, fan', x: ['text:letter'] }] },
      { title: 'Dự án nghe, đọc và nói', en: 'Listening, Reading & Speaking Projects', cover: 'ui-cup', video: 'noi-chuyen', goals: ['Nghe hiểu một đoạn ngắn', 'Đọc và kể lại', 'Tự giới thiệu trọn vẹn'], lessons: [
        { t: 'Dự án nghe: bản tin thời tiết', g: 'Nghe và nắm ý chính', old: 'sunny, rain, wind, cold, storm, umbrella', x: ['hear:news'] }, { t: 'Dự án đọc: chú rồng nhỏ', g: 'Đọc truyện ngắn và trả lời', old: 'dragon, castle, king, fire, scared, happy', x: ['text:dragon'] }, { t: 'Dự án nói: ở nơi làm việc', w: 'job, office, meeting, email, boss, busy, finish', x: ['talk:cong-viec'] },
        { t: 'Dự án viết: ngày của em', g: 'Viết một đoạn về ngày của mình', old: 'wake up, breakfast, school, soccer, read, sleep', x: ['frame:day'] }, { t: 'Dự án cuối: em kể về em', g: 'Nói một bài giới thiệu 6 câu', old: 'name, family, friend, soccer, happy, live', x: ['hear:nam', 'frame:me'] }] },
    ],
  },
];

// Âm và cách viết. words lấy từ kho từ có sẵn. Dạng a_e là nguyên âm dài với chữ e câm ở cuối.
const PHONICS = {
  a: { title: 'a ngắn', about: 'Chữ a trong cat đọc như “e” mở miệng rộng.', words: 'cat, hat, bag, bat, map, fan' },
  e: { title: 'e ngắn', about: 'Chữ e trong bed đọc ngắn, gần giống “e”.', words: 'bed, red, ten, pen, leg, egg' },
  i: { title: 'i ngắn', about: 'Chữ i trong pig đọc ngắn và nhẹ, ở giữa “i” và “ê”.', words: 'pig, six, big, ring, king, milk' },
  o: { title: 'o ngắn', about: 'Chữ o trong dog đọc mở miệng, gần giống “o”.', words: 'dog, box, sock, frog, fox, hot' },
  u: { title: 'u ngắn', about: 'Chữ u trong sun đọc gần giống “ă”.', words: 'sun, bus, run, cup, drum, hug' },
  sh: { title: 'sh', about: 'Hai chữ sh đọc thành một âm, như khi mình suỵt cho im lặng.', words: 'ship, sheep, shoe, fish, shark, shell' },
  ch: { title: 'ch', about: 'Hai chữ ch đọc thành một âm, bật hơi ở đầu lưỡi.', words: 'chair, cheese, cherry, chicken, beach, peach' },
  th: { title: 'th', about: 'Đặt lưỡi giữa hai hàm răng rồi thổi nhẹ.', words: 'three, think, tooth, mouth, thumb, throw' },
  ck: { title: 'ck', about: 'Hai chữ ck ở cuối từ đọc thành một âm /k/.', words: 'sock, duck, clock, truck, rock, lock' },
  ee: { title: 'ee', about: 'Hai chữ ee đọc thành âm i dài.', words: 'tree, bee, sheep, green, queen, seed' },
  ea: { title: 'ea', about: 'Hai chữ ea thường đọc thành âm i dài, giống ee.', words: 'sea, leaf, read, eat, meat, clean' },
  oo: { title: 'oo', about: 'Hai chữ oo thường đọc thành âm u dài.', words: 'moon, spoon, broom, boots, school, zoo' },
  ai: { title: 'ai', about: 'Hai chữ ai đọc thành âm “ây”.', words: 'rain, train, snail, email' },
  a_e: { title: 'a và e câm', about: 'Chữ e ở cuối không đọc, nhưng làm chữ a đọc thành “ây”.', words: 'cake, game, plate, snake, face, wave' },
  i_e: { title: 'i và e câm', about: 'Chữ e ở cuối không đọc, nhưng làm chữ i đọc thành “ai”.', words: 'bike, kite, five, nine, slide, white' },
  o_e: { title: 'o và e câm', about: 'Chữ e ở cuối không đọc, nhưng làm chữ o đọc thành “âu”.', words: 'nose, rose, phone, bone, rope, globe' },
};
