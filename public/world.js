// Nhà của Hà Phương và bản đồ phiêu lưu. Quà, đồ ăn và cảnh vật đều tính ra từ những bài bé đã học,
// nên tiến độ có từ trước cũng được thưởng, và nghỉ học bao lâu cũng không mất gì.
const World = (() => {
  'use strict';

  const { $, $$, esc, pic, bip, scene, speak, speakVi, sfx, show, today, WEAR, byEn } = App;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const reach = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* Quà: mỗi bài học xong được một món, theo đúng thứ tự này. "cảnh:" là phong cảnh mới cho nhà của Hà Phương. */
  const GIFTS = `cap, teddy bear, balloon, plant, cảnh:beach, sunglasses, ball, chair, ribbon, lantern, cảnh:farm, hat, cat, picture, flag, cảnh:forest, robot, medal, sofa, unicorn, cảnh:sky, crown, dog, drum, magic, cảnh:snow,
    clock, glasses, rabbit, kite, cảnh:sea, top hat, train, light, sunflower, cảnh:street, bell, piano, turtle, fountain, cảnh:night, umbrella, puzzle, parrot, pumpkin, cảnh:castle, helmet, doll, snow, trumpet, cảnh:desert,
    dinosaur, telescope, ice cream, globe, carousel, graduation cap, rocket, palm tree, guitar, trophy, Christmas tree, Ferris wheel, cảnh:space`.split(',').map(g => g.trim());
  const FOODS = ['apple', 'cookie', 'banana', 'milk', 'strawberry', 'cake', 'carrot', 'watermelon', 'pizza', 'grapes', 'cheese', 'donut', 'juice', 'corn'];
  const VIEWS = { room: ['room', 'Phòng của Hà Phương', 'sofa'], meadow: ['meadow', 'Đồng cỏ', 'flower'], beach: ['beach', 'Bãi biển', 'beach'], farm: ['farm', 'Nông trại', 'tractor'], forest: ['forest', 'Khu rừng', 'tree'], sky: ['sky', 'Trên mây', 'cloud'], snow: ['snow', 'Xứ tuyết', 'snowflake'],
    sea: ['sea', 'Đáy biển', 'octopus'], street: ['street', 'Phố xá', 'city'], night: ['night', 'Đêm sao', 'moon'], castle: ['castle', 'Lâu đài', 'castle'], desert: ['desert', 'Sa mạc', 'cactus'], space: ['space', 'Vũ trụ', 'planet'] };
  const NEW = { ribbon: 'cái nơ', 'top hat': 'mũ ảo thuật', 'graduation cap': 'mũ tốt nghiệp', sunglasses: 'kính râm', helmet: 'mũ bảo hộ', plant: 'chậu cây', lantern: 'đèn lồng', fountain: 'đài phun nước', carousel: 'ngựa gỗ xoay', 'Ferris wheel': 'đu quay', unicorn: 'kỳ lân', pumpkin: 'quả bí ngô', 'Christmas tree': 'cây thông Noel', medal: 'huy chương' };
  const viOf = name => NEW[name] || byEn.get(name)?.vi || name;
  const viewOf = gift => (gift.startsWith('cảnh:') ? gift.slice(5) : '');
  const FULL = 5; // mỗi ngày Hà Phương ăn từng này món là no
  const ROOM = 10; // số đồ bày cùng lúc

  /* Bé đã học được bao nhiêu */
  const size = o => Object.keys(o).length;
  const lessons = () => { const { saved } = App; return [...Course.ALL.values()].filter(it => Course.data().steps[it.id] && Course.isDone(it)).length + size(saved.done) + Math.floor(size(saved.tiny.done) / 3); };
  const earned = () => { const { saved } = App; return Object.values(Course.data().steps).reduce((n, s) => n + (isObj(s) ? size(s) : 1), 0) + size(saved.done) * 3 + size(saved.stories) + Object.values(saved.tiny.done).reduce((n, k) => n + (Number(k) || 0), 0); };
  const giftCount = () => Math.min(GIFTS.length, lessons());

  const checked = new WeakSet();
  function data() {
    const h = App.saved.house;
    if (checked.has(h)) return h;
    checked.add(h);
    h.name = typeof h.name === 'string' ? h.name.trim().slice(0, 20) : '';
    h.open = reach(Math.floor(Number(h.open)) || 0, 0, GIFTS.length);
    for (const k of ['ate', 'wear', 'put']) if (!isObj(h[k])) h[k] = {};
    for (const [k, v] of Object.entries(h.put)) if (!GIFTS.includes(k) || WEAR[k] || !Array.isArray(v) || !v.every(Number.isFinite) || v.length !== 2) delete h.put[k];
    if (!Array.isArray(h.fed)) h.fed = [0, 0];
    if (!Object.hasOwn(VIEWS, h.view)) h.view = 'room';
    return h;
  }
  const opened = () => GIFTS.slice(0, Math.min(data().open, giftCount()));
  const waiting = () => Math.max(0, giftCount() - data().open);
  // Món thứ n kiếm được là FOODS[n % số món], trừ đi những món đã ăn.
  const larder = () => { const n = earned(); return FOODS.map((f, i) => [f, Math.max(0, Math.ceil((n - i) / FOODS.length) - (Number(data().ate[f]) || 0))]).filter(([, k]) => k > 0); };
  const fedToday = () => (data().fed[0] === today() ? Number(data().fed[1]) || 0 : 0);
  // Buổi học hôm nay đã xong chưa: theo chương trình nếu có, không thì theo mục tiêu điểm.
  function dayOver() {
    const { tasks } = Course.todayTasks();
    return Course.program() ? tasks.length > 0 && tasks.every(t => t.done) : App.dayLog().xp >= App.saved.goal;
  }
  const child = (cap = false) => esc(data().name) || (cap ? 'Bé' : 'bé');
  const away = () => App.saved.last > 0 && today() - App.saved.last > 1;
  const hello = () => (away() ? `${child(true)} về rồi! Hà Phương vui quá!` : `Chào ${child()}, Hà Phương đây!`);

  /* Phần vừa kiếm được, để khoe ở màn hình kết thúc */
  let before = null;
  const tally = () => ({ p: land() && Course.program().id, awake: land() ? new Set(landsOf(Course.program()).flatMap(l => l.friends.filter(awake))) : new Set(), food: earned(), gifts: giftCount() });
  const land = () => !!Course.program();
  function gain() {
    const now = tally();
    const was = before || now;
    before = now;
    const same = was.p === now.p && now.food >= was.food;
    const woke = same ? [...now.awake].filter(f => !was.awake.has(f)) : [];
    return { food: same ? Array.from({ length: Math.min(6, now.food - was.food) }, (_, i) => FOODS[(was.food + i) % FOODS.length]) : [], gift: now.gifts > was.gifts, woke, where: woke[0]?.land };
  }
  function note() {
    const { food, gift, woke, where } = gain();
    return `${gift ? `<a class="note" href="#nha-ha-phuong">${pic('ui-gift')}<span><b>Hà Phương có quà mới!</b>Về nhà Hà Phương mở quà nhé.</span></a>` : ''}
      ${woke.length ? `<a class="note" href="#vung-${where.id}"><span class="woke">${woke.slice(0, 4).map(f => pic(f.img)).join('')}</span><span><b>${woke.length > 1 ? `${woke.length} bạn mới` : 'Một bạn mới'} vừa thức dậy</b>ở ${where.name}</span></a>` : ''}
      ${food.length ? `<p class="won-food">${food.map(f => pic(f, viOf(f))).join('')}<span>Đồ ăn mới cho Hà Phương</span></p>` : ''}`;
  }

  /* Bản đồ: mỗi học phần là một vùng đất, mỗi bài học đánh thức vài người bạn ở đó. [tên, cảnh] */
  const PLACES = {
    A: [['Phố Xin Chào', 'street'], ['Trời Chữ Cái', 'sky'], ['Đồng Cỏ Số Đếm', 'meadow'], ['Xứ Tuyết Sắc Màu', 'snow'], ['Nông Trại Vui Vẻ', 'farm'], ['Đảo Trái Cây', 'beach'], ['Lâu Đài Gia Đình', 'castle'], ['Khu Rừng Tí Hon', 'forest'], ['Căn Phòng Đồ Chơi', 'room'], ['Đáy Biển Nhảy Múa', 'sea'], ['Đồi Sao Vui Buồn', 'night'], ['Vũ Trụ Vui Chơi', 'space']],
    B: [['Trời Chữ Cái', 'sky'], ['Xứ Tuyết Số Đếm', 'snow'], ['Rừng Muông Thú', 'forest'], ['Lâu Đài Gia Đình', 'castle'], ['Đảo Trái Cây', 'beach'], ['Ngôi Nhà Tí Hon', 'room'], ['Đồng Cỏ Khỏe Mạnh', 'meadow'], ['Sa Mạc Nắng Gió', 'desert'], ['Nông Trại Một Ngày', 'farm'], ['Thành Phố Xe Cộ', 'street'], ['Đáy Biển Câu Hỏi', 'sea'], ['Vũ Trụ Biết Nói', 'space']],
    C: [['Khu Rừng Âm Thanh', 'forest'], ['Phố Làm Quen', 'street'], ['Lâu Đài Cổ Tích', 'castle'], ['Ngôi Trường Trên Mây', 'sky'], ['Nông Trại Ngon Lành', 'farm'], ['Căn Nhà Chăm Chỉ', 'room'], ['Sa Mạc Tìm Đường', 'desert'], ['Đảo Thể Thao', 'beach'], ['Thảo Nguyên Xanh', 'meadow'], ['Đáy Biển Bí Ẩn', 'sea'], ['Xứ Tuyết Ghép Câu', 'snow'], ['Vũ Trụ Khám Phá', 'space']],
  };
  // Bạn đi kèm từng cảnh, dành cho bài kiểm tra và bài không có từ dễ vẽ.
  const LOCALS = { street: 'bus, taxi, cat, dog, bike, balloon, bird, tree', sky: 'bird, rainbow, plane, helicopter, kite, butterfly, sun, eagle', meadow: 'butterfly, flower, rabbit, ladybug, bee, tree, snail, sunflower', snow: 'penguin, snow, snowflake, bear, deer, seal, wolf, fox', farm: 'cow, tractor, chick, goat, rooster, sheep, horse, corn',
    beach: 'crab, palm tree, shell, boat, turtle, dolphin, coconut, parrot', castle: 'dragon, king, queen, unicorn, crown, fairy, wizard, horse', forest: 'owl, squirrel, deer, mushroom, hedgehog, fox, bear, tree', room: 'teddy bear, robot, cat, plant, ball, clock, doll, drum', sea: 'octopus, fish, dolphin, whale, turtle, crab, shark, shell, seal', night: 'owl, moon, star, bat, fox, hedgehog, mouse, wolf', desert: 'camel, cactus, snake, sun, eagle, rock, spider, ant', space: 'rocket, planet, astronaut, moon, star, robot, earth, telescope' };
  const DULL = new Set('Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December left right straight near far always usually never half late time today tomorrow week month size cheap expensive from name live this that sick headache scared angry sad cry gray empty dirty dangerous dark sour bad same different broken thirsty good twenty eighty fever toothache stomachache yesterday year hour minute question answer test'.split(' '));
  const TODDLER_WORDS = new Set(TODDLER.flatMap(u => (u.words || []).map(w => (Array.isArray(w) ? w[0] : w))));
  const lands = new Map();
  function landsOf(p) {
    if (!lands.has(p)) lands.set(p, p.modules.map((m, k) => {
      const [name, view] = PLACES[p.id][k];
      // Bạn của bài học thêm đứng sau cùng, chưa học thì chưa có mặt: vùng đất bé đã thắp sáng vẫn sáng đủ.
      const all = [];
      const here = { id: m.id, m, p, name, view, n: k + 1, get friends() { return all.filter(f => !Course.isExtra(f.it)); } };
      const used = new Set();
      const add = (it, list, most) => list.filter(w => !used.has(w.img)).slice(0, most).forEach(w => { used.add(w.img); all.push({ ...w, it, land: here }); });
      const locals = LOCALS[view].split(', ').map(w => ({ img: w, say: w }));
      const most = m.items.filter(it => !it.plus).length > 7 ? 1 : 2;
      const drawn = it => Course.vocab(it).map(w => (it.u === 'abc' ? App.LETTERS.find(l => l.letter === w)?.en : w)).filter(w => w && !DULL.has(w) && (byEn.get(w)?.topic || TODDLER_WORDS.has(w))).map(w => ({ img: w, say: w, word: w }));
      m.items.filter(it => !it.plus).forEach(it => {
        const words = drawn(it);
        const had = all.length;
        if (!it.test) add(it, words, most);
        if (all.length === had) add(it, locals, 1);
        if (all.length === had && words.length) add(it, words, 1);
      });
      m.items.filter(it => it.plus).forEach(it => { if (all.length < SPOTS.length) add(it, drawn(it), 1); });
      return here;
    }));
    return lands.get(p);
  }
  // Tỉnh dậy khi bé học xong bài, hoặc đã gặp từ đó trong các bài học và góc 3–4 tuổi từ trước.
  function awake(f) {
    const { it } = f;
    if (Course.isDone(it) || (f.word && App.saved.words[f.word])) return true;
    if (!it.u || it.plus) return false;
    const same = it.p.items.filter(x => x.u === it.u && !x.plus);
    return TODDLER.find(u => u.id === it.u).acts.filter(a => App.saved.tiny.done[`${it.u}.${a}`]).length > same.indexOf(it);
  }
  const lit = l => l.friends.filter(awake).length;
  const landNow = p => { const next = Course.nextItem(p); return landsOf(p).find(l => l.m === next?.m) || null; };
  const SPOTS = [[4, 5, 15], [80, 6, 15], [28, 27, 13], [60, 26, 13], [54, 3, 15], [29, 4, 15], [84, 32, 12], [8, 33, 12], [44, 45, 11], [20, 54, 10], [69, 53, 10], [92, 58, 8]];
  const friendAt = (f, i, tap) => { const [x, y, w] = SPOTS[i % SPOTS.length]; const on = awake(f); return [tap ? `<button type="button" class="friend ${on ? 'on' : ''}" data-i="${i}" aria-label="${on ? esc(viOf(f.say)) : 'Một bạn đang ngủ'}">${pic(f.img)}</button>` : `<span class="friend ${on ? 'on' : ''}">${pic(f.img)}</span>`, x, y, w]; };
  const landScene = (l, tap = false) => `<div class="land-art" style="--p:${(lit(l) / l.friends.length).toFixed(2)}">${scene(l.view, l.friends.map((f, i) => friendAt(f, i, tap)), tap ? 'land-big' : '')}</div>`;

  const kid = () => App.saved.age === 3;
  // Góc 3–4 tuổi dùng khung riêng: không thanh điều hướng, nút to.
  function frame(html, title, { back = '', name = '', hue = 205 } = {}) {
    if (kid()) Tiny.page(html, title, { back: back || '#be', hue, cls: 'world' });
    else show(`<div class="page narrow world"><a class="back" href="${back || '#lo-trinh'}">${name || 'Về trang chủ'}</a><h1>${title}</h1>${html}</div>`, title);
  }

  let pick = 'B';
  function map(rest) {
    const own = Course.program();
    if (rest && 'ABC'.includes(rest)) pick = rest;
    const p = own || PROGRAMS.find(x => x.id === pick);
    const list = landsOf(p);
    const now = landNow(p);
    const awakeAll = list.reduce((n, l) => n + lit(l), 0);
    const all = list.reduce((n, l) => n + l.friends.length, 0);
    frame(`${kid() ? '' : `<p>Mỗi bài học đánh thức vài người bạn. ${awakeAll ? `Bé đã gọi dậy <b>${awakeAll}/${all}</b> bạn.` : 'Bé học bài đầu tiên để gọi các bạn dậy nhé!'}</p>`}
      ${own ? '' : `<div class="row start" role="group" aria-label="Chọn bản đồ">${PROGRAMS.map(x => `<a class="btn small ${x === p ? '' : 'line'}" href="#ban-do-${x.id}"${x === p ? ' aria-current="true"' : ''}>${x.title.replace('Chương trình ', '')}</a>`).join('')}</div>`}
      <ol class="map">${list.map(l => { const n = lit(l); const full = n === l.friends.length; return `<li class="${l === now ? 'now' : ''}"><a href="#vung-${l.id}" aria-label="${l.name}, ${n} trên ${l.friends.length} bạn đã thức${l === now ? ', Hà Phương đang ở đây' : ''}">${landScene(l)}<span class="sign"><b>${l.name}</b><small>${full ? pic('ui-star') : ''}${n}/${l.friends.length} bạn</small></span></a>${l === now ? bip('happy', 'HERE!') : ''}</li>`; }).join('')}</ol>`, 'Bản đồ phiêu lưu', { hue: 190 });
    if (kid()) speakVi(GUIDE.atlas);
    const spot = $('.map .now');
    if (spot && now.n > 1) requestAnimationFrame(() => spot.scrollIntoView({ block: 'center' }));
  }

  function landPage(id) {
    const p = PROGRAMS.find(x => x.modules.some(m => m.id === id));
    if (!p) { location.hash = 'ban-do'; return; }
    const l = landsOf(p).find(x => x.id === id);
    const own = Course.program();
    const it = Course.counted(l.m.items).find(x => !Course.isDone(x));
    const canGo = it && own === p && Course.isOpen(it);
    const step = canGo && it.need.find(i => !Course.doneDay(it.id, i));
    const over = own === p && dayOver();
    const n = lit(l);
    const go = !it || own !== p ? '' : over ? ['#nha-ha-phuong', 'Mai mình đi tiếp nhé', 'house'] : canGo ? [`#lam-${it.id}.${step}`, `Học bài “${it.title}”`, Course.imgOf(it)] : '';
    const text = own !== p ? (it ? 'Ba mẹ chọn tuổi của bé để học theo bản đồ này.' : '') : !it ? 'Bé đã đi hết vùng đất này. Giỏi quá!' : over ? 'Hôm nay bé học đủ rồi. Các bạn còn lại đợi bé ngày mai.' : canGo ? 'Học tiếp để gọi các bạn còn ngủ dậy.' : 'Bé đi hết các vùng đất phía trước là tới đây.';
    frame(`${kid() ? '' : `<p>${n}/${l.friends.length} bạn đã thức. Chạm vào từng bạn để nghe tên.</p>`}${landScene(l, true)}<p class="told" role="status"></p>
      ${kid() ? (go ? `<div class="acts"><a class="act now" href="${go[0]}" aria-label="${over ? 'Về nhà' : 'Học tiếp'}">${pic(go[2])}</a></div>` : '') : `<p>${text}</p>${go ? `<div class="row start"><a class="btn" href="${go[0]}">${go[1]}</a><a class="btn line" href="#mo-${it.id}">Xem bài học</a></div>` : own !== p && it ? '<div class="row start"><a class="btn line" href="#chon-tuoi">Chọn tuổi</a></div>' : ''}`}`, l.name, { back: '#ban-do', name: 'Bản đồ phiêu lưu', hue: 190 });
    if (kid()) speakVi(GUIDE.land);
    $$('.friend').forEach(b => b.addEventListener('click', () => {
      const f = l.friends[b.dataset.i];
      hop(b);
      if (awake(f)) { if (!kid()) $('.told').innerHTML = `<b lang="en">${esc(f.say)}</b>, ${esc(viOf(f.say))}`; speak(f.say); } else if (kid()) speakVi(GUIDE.asleep); else $('.told').textContent = `Bạn này còn ngủ. Học bài “${f.it.title}” để gọi bạn dậy nhé.`;
    }));
  }
  const hop = el => { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); };

  /* Nhà của Hà Phương */
  const TABS = [['food', 'cookie', 'Đồ ăn'], ['wear', 'crown', 'Quần áo'], ['put', 'teddy bear', 'Trang trí'], ['view', 'picture', 'Phong cảnh']];
  const PLACE = [[4, 6], [80, 5], [20, 3], [66, 3], [5, 42], [81, 40], [22, 40], [66, 42], [36, 62], [54, 64]];
  let tab = 'food';
  function house() {
    App.warmUnit('nha');
    const h = data();
    let mood = 'happy';
    let line = '';
    let asleep = false;
    const over = dayOver();
    const askName = !kid() && !h.name && !h.skip;
    frame(`<div class="home"></div><p class="says" role="status"></p><div class="bye-box"></div>
      <div class="cupboard"></div>
      ${askName ? `<form class="callme"><label for="callme">Hà Phương gọi bé là gì nhỉ?</label><input class="field" id="callme" maxlength="20" autocomplete="off" placeholder="Tên ở nhà của bé"><button class="btn small">Xong</button><button type="button" class="btn small line" id="skip-name">Để sau</button><small class="mute">Tên chỉ lưu trong trình duyệt này, không gửi đi đâu.</small></form>` : ''}`, 'Nhà của Hà Phương', { hue: 30 });

    const say = text => { line = text; if (!kid()) $('.says').innerHTML = line; };
    function free() { const at = Object.values(h.put); return PLACE.find(([x, y]) => !at.some(([a, b]) => Math.abs(a - x) < 9 && Math.abs(b - y) < 14)) || [reach(10 + Math.random() * 75, 0, 85), 20 + Math.random() * 40]; }
    function room() {
      const n = waiting();
      $('.home').innerHTML = `${scene(asleep ? 'night' : h.view, [], 'nest')}`;
      const box = $('.nest');
      box.insertAdjacentHTML('beforeend', `${asleep ? '' : Object.entries(h.put).map(([name, [x, y]]) => `<button type="button" class="thing" data-name="${esc(name)}" style="left:${x}%;bottom:${y}%" aria-label="${esc(viOf(name))}">${pic(name)}</button>`).join('')}
        <button type="button" class="me" aria-label="Hà Phương">${bip(asleep ? 'sleepy' : mood, asleep ? 'ZZZ' : mood === 'cheer' ? 'YUMMY' : 'HELLO')}</button>
        ${n && !asleep ? `<button type="button" class="present" aria-label="Mở quà, còn ${n} hộp">${pic('ui-gift')}${n > 1 ? `<b>${n}</b>` : ''}</button>` : ''}`);
      $('.me').addEventListener('click', e => { hop(e.currentTarget); speak(asleep ? 'good night' : 'hello'); });
      $('.present')?.addEventListener('click', unwrap);
      $$('.thing').forEach(move);
    }
    // Kéo để bày chỗ khác, chạm để nghe tên, dùng phím mũi tên cũng được.
    function move(b) {
      const { name } = b.dataset;
      let from = null;
      let moved = false;
      const place = (x, y) => { h.put[name] = [Math.round(reach(x, 0, 86)), Math.round(reach(y, 0, 74))]; b.style.left = `${h.put[name][0]}%`; b.style.bottom = `${h.put[name][1]}%`; };
      b.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY, ...h.put[name]]; moved = false; b.setPointerCapture(e.pointerId); });
      b.addEventListener('pointermove', e => {
        if (!from) return;
        const dx = e.clientX - from[0];
        const dy = e.clientY - from[1];
        if (!moved && Math.hypot(dx, dy) < 8) return;
        moved = true;
        const { width, height } = b.parentNode.getBoundingClientRect();
        place(from[2] + dx / width * 100, from[3] - dy / height * 100);
      });
      const drop = () => { if (from && moved) App.save(); from = null; };
      b.addEventListener('pointerup', drop);
      b.addEventListener('pointercancel', drop);
      b.addEventListener('click', () => { if (moved) { moved = false; return; } hop(b); tell(name); });
      b.addEventListener('keydown', e => {
        const step = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key];
        if (!step) return;
        e.preventDefault();
        place(h.put[name][0] + step[0], h.put[name][1] + step[1]);
        App.save();
      });
    }
    const tell = name => { say(`<b lang="en">${esc(name)}</b>, ${esc(viOf(name))}`); return speak(name); };

    function unwrap() {
      const gift = GIFTS[h.open];
      const view = viewOf(gift);
      h.open += 1;
      mood = 'cheer';
      if (view) { h.view = view; tab = 'view'; } else if (WEAR[gift]) { h.wear[WEAR[gift][0]] = gift; tab = 'wear'; } else { if (size(h.put) < ROOM) h.put[gift] = free(); tab = 'put'; }
      App.save();
      room();
      shelf();
      sfx.win();
      App.confetti();
      if (view) { say(`Cảnh mới: <b>${VIEWS[view][1]}</b>`); speak(view); } else { const found = $$('.thing').find(b => b.dataset.name === gift); if (found) hop(found); tell(gift); }
      ($('.present') || $('.me')).focus({ preventScroll: true });
    }

    function shelf() {
      const box = $('.cupboard');
      if (asleep) { box.innerHTML = ''; return; }
      const mine = opened();
      const cell = (name, on, extra = '', label = viOf(name), img = name) => `<li><button type="button" data-pick="${esc(name)}" ${on === null ? '' : `aria-pressed="${on}"`} aria-label="${esc(label)}">${pic(img)}${extra}</button></li>`;
      const lists = {
        food: () => larder().map(([f, n]) => cell(f, null, n > 1 ? `<i>${n}</i>` : '', `Cho Hà Phương ăn ${viOf(f)}, còn ${n}`)),
        wear: () => mine.filter(g => WEAR[g]).map(g => cell(g, h.wear[WEAR[g][0]] === g)),
        put: () => mine.filter(g => !WEAR[g] && !viewOf(g)).map(g => cell(g, g in h.put)),
        view: () => ['room', 'meadow', ...mine.map(viewOf).filter(Boolean)].map(v => cell(v, h.view === v, '', VIEWS[v][1], VIEWS[v][2])),
      };
      const items = lists[tab]();
      box.innerHTML = `<div class="shelf-tabs" role="group" aria-label="Tủ đồ của Hà Phương">${TABS.map(([id, img, t]) => `<button type="button" data-tab="${id}" aria-pressed="${id === tab}" aria-label="${t}">${pic(img)}<span>${t}</span></button>`).join('')}</div>
        ${items.length ? `<ul class="shelf">${items.join('')}</ul>` : `<div class="shelf none">${pic(tab === 'food' ? 'cookie' : 'ui-gift')}${kid() ? '' : `<p>${tab === 'food' ? 'Mỗi hoạt động học xong, bé kiếm được một món ăn cho Hà Phương.' : 'Học xong một bài là có quà mới cho Hà Phương.'}</p>`}</div>`}`;
      $$('[data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; shelf(); $(`[data-tab="${tab}"]`).focus({ preventScroll: true }); }));
      $$('[data-pick]').forEach(b => b.addEventListener('click', () => use(b.dataset.pick, b)));
    }
    async function use(name, b) {
      const again = () => { room(); shelf(); $$('[data-pick]').find(x => x.dataset.pick === name)?.focus({ preventScroll: true }); };
      if (tab === 'food') {
        if (fedToday() >= FULL) { mood = 'cheer'; room(); say('Hà Phương no căng bụng rồi! Để dành mai ăn tiếp nhé.'); if (kid()) speakVi(GUIDE.full); return; }
        fly(b);
        h.ate[name] = (Number(h.ate[name]) || 0) + 1;
        h.fed = [today(), fedToday() + 1];
        App.save();
        mood = 'cheer';
        again();
        hop($('.me'));
        if (!b.isConnected) document.activeElement === document.body && $('[data-pick]')?.focus({ preventScroll: true });
        sfx.right();
        await tell(name);
        if (fedToday() >= FULL && $('.nest')) { say('Hà Phương no rồi! Cảm ơn bé!'); if (kid()) speakVi(GUIDE.full); }
        return;
      }
      if (tab === 'view') h.view = name;
      else if (tab === 'wear') { const [slot] = WEAR[name]; if (h.wear[slot] === name) delete h.wear[slot]; else h.wear[slot] = name; } else if (name in h.put) delete h.put[name];
      else {
        if (size(h.put) >= ROOM) delete h.put[Object.keys(h.put)[0]]; // nhà đầy thì cất món bày lâu nhất vào tủ
        h.put[name] = free();
      }
      App.save();
      again();
      sfx.tap();
      if (tab === 'view') { say(`<b>${VIEWS[name][1]}</b>`); speak(name); } else tell(name);
    }
    function fly(b) {
      const a = b.getBoundingClientRect();
      const z = $('.me').getBoundingClientRect();
      const el = b.querySelector('.pic').cloneNode();
      el.className = 'fly';
      el.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;--x:${z.left + z.width / 2 - a.left - a.width / 2}px;--y:${z.top + z.height * .6 - a.top - a.height / 2}px`;
      document.body.append(el);
      setTimeout(() => el.remove(), 700);
    }

    // Học xong buổi hôm nay thì Hà Phương chào tạm biệt, bé không phải chơi thêm.
    function goodbye() {
      const box = $('.bye-box');
      if (!over) { box.innerHTML = ''; return; }
      const exit = kid() ? '' : '<a class="btn line" href="#lo-trinh">Về trang chủ</a>';
      box.innerHTML = asleep ? `<div class="row">${exit}</div>` : `<button type="button" class="${kid() ? 'act' : 'btn'}" id="night" aria-label="Chúc Hà Phương ngủ ngon">${kid() ? pic('good night') : 'Chúc Hà Phương ngủ ngon'}</button>`;
      $('#night')?.addEventListener('click', () => { asleep = true; room(); shelf(); goodbye(); say(`Tạm biệt ${child()}, hẹn gặp lại nhé!`); speak('good night'); $('.me').focus({ preventScroll: true }); });
    }

    room();
    shelf();
    goodbye();
    say(over ? `${child(true)} học xong hôm nay rồi, giỏi quá! ${waiting() ? 'Mở quà rồi' : 'Chơi một chút rồi'} chào Hà Phương nhé.` : waiting() ? `${hello()} Có quà cho ${child()} này, chạm vào hộp quà nhé.` : hello());
    if (kid()) speakVi(over ? GUIDE.bye : waiting() ? GUIDE.gift : away() ? GUIDE.back : GUIDE.nest);
    const form = $('.callme');
    form?.addEventListener('submit', e => { e.preventDefault(); h.name = $('#callme').value.trim().slice(0, 20); if (!h.name) h.skip = true; App.save(); form.remove(); mood = 'cheer'; room(); say(h.name ? `Chào ${child()}! Hà Phương nhớ tên rồi nhé.` : hello()); $('.me').focus({ preventScroll: true }); });
    $('#skip-name')?.addEventListener('click', () => { h.skip = true; App.save(); form.remove(); $('.me').focus({ preventScroll: true }); });
  }

  // Hai lối vào ở trang chủ.
  function doors() {
    const p = Course.program();
    const now = p && landNow(p);
    const n = waiting();
    return `<nav class="worlds" aria-label="Thế giới của Hà Phương"><a class="to-house" href="#nha-ha-phuong">${bip(n ? 'cheer' : 'happy', 'HOME')}<span><b>Nhà của Hà Phương</b>${n ? `${n} hộp quà đang chờ mở` : 'Cho Hà Phương ăn, mặc đồ, bày nhà'}</span>${n ? pic('ui-gift', '', 'peek') : ''}</a>
      <a class="to-map" href="#ban-do">${now ? landScene(now) : scene('beach')}<span><b>Bản đồ phiêu lưu</b>${now ? `Hà Phương đang ở ${now.name}` : 'Học bài để gọi các bạn thức dậy'}</span></a></nav>`;
  }

  before = tally();
  // Mỗi học phần là một vùng đất: tên và khung cảnh của nó.
  const placeAt = m => PLACES[m.id[0]][m.n - 1];
  return { house, map, land: landPage, note, gain, doors, hello, child, waiting, dayOver, data, lessons, lit, GIFTS, NEW, VIEWS, FOODS, LOCALS, lands: landsOf, viewOf: m => (m ? placeAt(m)[1] : 'meadow'), placeOf: m => (m ? placeAt(m)[0] : '') };
})();
