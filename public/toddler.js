// Chương trình cho bé 3 đến 4 tuổi: 13 chủ đề chỉ nhìn, nghe và chạm.
// words: chữ tiếng Anh đã có trong topics.js hoặc lessons.js, hoặc [tiếng Anh, nghĩa] nếu là từ riêng của góc này.
// acts: book (chạm khám phá), film (phim ngắn), find (nghe rồi chọn), same (tìm hình giống), pop (bong bóng), count (đếm), say (nói theo), song:<id bài hát>.
const TODDLER = [
  { id: 'chao', title: 'Xin chào', en: 'Hello and goodbye', cover: 'hello', hue: 45, scene: 'street', words: ['hello', 'goodbye', 'good morning', ['good night', 'chúc ngủ ngon'], 'thank you'], acts: ['film', 'book', 'say', 'find'] },
  { id: 'abc', title: 'Chữ cái', en: 'ABC', cover: 'ui-abc', hue: 265, scene: 'sky', letters: true, acts: ['song:abc', 'book', 'find', 'same', 'pop'] },
  { id: 'so', title: 'Đếm từ một đến năm', en: 'Numbers 1 to 5', cover: 'three', hue: 215, scene: 'meadow', words: ['one', 'two', 'three', 'four', 'five'], acts: ['count', 'film', 'book', 'find', 'pop'] },
  { id: 'mau', title: 'Màu sắc', en: 'Colors', cover: 'rainbow', hue: 330, scene: 'meadow', words: ['red', 'blue', 'yellow', 'green', 'orange', 'pink'], acts: ['book', 'film', 'find', 'same', 'pop'] },
  { id: 'con-vat', title: 'Con vật', en: 'Animals', cover: 'cow', hue: 110, scene: 'farm', words: ['cat', 'dog', 'cow', 'pig', 'duck', 'sheep', 'horse', 'frog', 'bird', 'monkey'], acts: ['book', 'song:macdonald', 'find', 'film', 'same', 'pop'] },
  { id: 'trai-cay', title: 'Trái cây', en: 'Fruits', cover: 'strawberry', hue: 0, scene: 'meadow', words: ['apple', 'banana', 'strawberry', 'grapes', 'watermelon', 'mango'], acts: ['book', 'film', 'find', 'same', 'pop'] },
  { id: 'do-an', title: 'Món ăn', en: 'Food', cover: 'egg', hue: 30, scene: 'room', words: ['rice', 'egg', 'bread', 'milk', 'water', 'cake'], acts: ['book', 'film', 'find', 'same', 'pop'] },
  { id: 'gia-dinh', title: 'Gia đình', en: 'Family', cover: 'family', hue: 280, scene: 'room', words: ['mother', 'father', 'baby', 'grandmother', 'grandfather'], acts: ['film', 'book', 'say', 'find', 'same'] },
  { id: 'co-the', title: 'Cơ thể', en: 'My body', cover: 'hand', hue: 190, scene: 'meadow', words: ['eye', 'nose', 'mouth', 'ear', 'hand', 'foot'], acts: ['book', 'film', 'find', 'same', 'say'] },
  { id: 'do-vat', title: 'Đồ vật quanh bé', en: 'Things around me', cover: 'cup', hue: 25, scene: 'room', words: [['cup', 'cái cốc'], ['spoon', 'cái thìa'], 'book', 'bed', 'chair', 'clock', 'key'], acts: ['book', 'film', 'find', 'same', 'pop'] },
  { id: 'do-choi', title: 'Đồ chơi', en: 'Toys', cover: 'teddy bear', hue: 300, scene: 'room', words: ['ball', 'teddy bear', 'balloon', 'robot', 'drum', 'kite'], acts: ['book', 'film', 'find', 'same', 'pop'] },
  { id: 'hanh-dong', title: 'Bé làm gì?', en: 'Actions', cover: 'dance', hue: 200, scene: 'meadow', words: ['eat', 'drink', 'sleep', 'run', 'dance', ['clap', 'vỗ tay']], acts: ['film', 'book', 'song:row', 'find', 'say'] },
  { id: 'cam-xuc', title: 'Vui buồn', en: 'Feelings', cover: 'happy', hue: 55, scene: 'sky', words: [['happy', 'vui'], ['sad', 'buồn'], ['angry', 'giận'], ['scared', 'sợ'], ['surprised', 'ngạc nhiên'], ['sleepy', 'buồn ngủ']], acts: ['film', 'book', 'find', 'same', 'say'] },
];
const ANIMAL_SAYS = { cat: 'meow', dog: 'woof', cow: 'moo', pig: 'oink', duck: 'quack', sheep: 'baa', horse: 'neigh', frog: 'ribbit', bird: 'tweet', monkey: 'ooh ooh ah ah' };

// Câu ngắn nói sau mỗi từ, và câu hỏi của trò tìm hình.
const TODDLER_LINE = (unit, w) => ({
  chao: () => `${w[0].toUpperCase()}${w.slice(1)}!`,
  so: () => ({ one: 'One duck!', two: 'Two ducks!', three: 'Three ducks!', four: 'Four ducks!', five: 'Five ducks!' })[w],
  mau: () => `It is ${w}.`,
  'con-vat': () => `The ${w} says ${ANIMAL_SAYS[w]}!`,
  'trai-cay': () => (w === 'grapes' ? 'Yummy grapes!' : `A yummy ${w}!`),
  'do-an': () => `Yummy ${w}!`,
  'gia-dinh': () => (w === 'baby' ? 'Hello, baby!' : `I love my ${w}.`),
  'co-the': () => `Touch your ${w}!`,
  'do-vat': () => `This is ${['sun', 'moon', 'rain'].includes(w) ? 'the' : /^[aeiou]/.test(w) ? 'an' : 'a'} ${w}.`,
  'do-choi': () => `Play with the ${w}!`,
  'hanh-dong': () => `I can ${w}!`,
  'cam-xuc': () => `I am ${w}.`,
  abc: () => `${w} is for `,
})[unit]();
const TODDLER_ASK = (unit, w) => (unit === 'abc' ? `Find the letter ${w}.` : unit === 'mau' ? `Where is ${w}?`
  : ['chao', 'so', 'hanh-dong', 'cam-xuc'].includes(unit) ? `Show me ${w}!` : `Where ${w === 'grapes' ? 'are' : 'is'} the ${w}?`);
const TODDLER_YAY = ['Good job!', 'Well done!', 'You did it!'];

// Lời dẫn tiếng Việt, thu sẵn trong audio/loi-dan.mp3.
const GUIDE = {
  home: 'Chào con! Hôm nay mình chơi gì nào?', book: 'Con chạm vào hình để nghe nhé!', film: 'Mình cùng xem phim nào!', find: 'Con nghe rồi chạm vào hình đúng nhé!',
  same: 'Con tìm hình giống hình này nhé!', pop: 'Con chạm cho bong bóng nổ nhé!', count: 'Con chạm vào từng con vịt, mình cùng đếm nào!', say: 'Con nói theo Hà Phương nhé!',
  turn: 'Đến lượt con nào!', song: 'Mình cùng hát nào!', yay1: 'Con giỏi quá!', yay2: 'Hoan hô!', yay3: 'Tuyệt vời!', sticker: 'Con được một hình dán mới này!',
  stickers: 'Hình dán của con đây!', rest: 'Mình nghỉ mắt một chút rồi chơi tiếp nhé!', songs: 'Bài hát', videos: 'Phim hoạt hình',
  // Nhà của Hà Phương và bản đồ: nói bằng "mình", không nhắc tên.
  nest: 'Đây là nhà của mình! Con cho mình ăn nhé!', gift: 'Con có quà mới này! Con chạm vào hộp quà nhé!', full: 'Mình no rồi! Cảm ơn con!', back: 'Con về rồi! Mình vui quá!',
  bye: 'Hôm nay con học xong rồi! Hẹn gặp lại con nhé!', atlas: 'Bản đồ phiêu lưu đây! Con muốn đến đâu nào?', land: 'Con chạm vào từng bạn để nghe nhé!', asleep: 'Bạn này đang ngủ. Con học bài để gọi bạn dậy nhé!',
  basket: 'Mình cần mấy thứ này. Con nghe rồi lấy giúp mình nhé!', hide: 'Các bạn trốn vào hộp rồi! Con nhớ bạn nào ở đâu không?',
  today: 'Bài hôm nay', done: 'Con học xong bài hôm nay rồi! Giỏi quá!',
};
