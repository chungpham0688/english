// Góc bé 3 đến 4 tuổi: như một cuốn sách tranh biết nói. Không chữ phải đọc, không điểm, không báo sai.
const Tiny = (() => {
  'use strict';

  const { $, $$, esc, shuffle, pic, icon, bip, scene, speak, speakVi, sfx, show, LETTERS, byEn } = App;
  const wait = ms => new Promise(done => { setTimeout(done, ms); });
  const any = list => list[Math.floor(Math.random() * list.length)];
  const guide = key => speakVi(GUIDE[key]);
  const ACTS = { book: ['ui-search', 'Khám phá'], film: ['ui-film', 'Xem phim'], find: ['ui-ear', 'Nghe và tìm'], same: ['puzzle', 'Hình giống nhau'], pop: ['balloon', 'Bong bóng'], count: ['duck', 'Đếm vịt'], say: ['speak', 'Nói theo Hà Phương'], song: ['ui-note', 'Hát'] };
  const STICKERS = ['cat', 'dog', 'rabbit', 'lion', 'elephant', 'penguin', 'butterfly', 'giraffe', 'monkey', 'octopus', 'fox', 'zebra', 'rocket', 'train', 'boat', 'helicopter', 'fire truck', 'plane', 'ice cream', 'cake', 'strawberry', 'watermelon', 'pizza', 'cookie', 'rainbow', 'star', 'sun', 'moon', 'flower', 'snow', 'robot', 'teddy bear', 'kite', 'guitar', 'balloon', 'queen'];

  // Mỗi món: hình (face), tiếng Anh, câu ngắn, câu hỏi.
  // Bài của chương trình học là chủ đề thu gọn: ít từ hơn (words, only) hoặc trộn nhiều chủ đề (mix).
  const itemsOf = u => (u.mix ? u.mix.flatMap(itemsOf) : u.letters
    ? LETTERS.filter(l => !u.only || u.only.includes(l.letter)).map(l => ({ id: l.letter, vi: `chữ ${l.letter}`, face: `<b class="letter" lang="en">${l.letter}</b>`, say: l.letter, line: `${l.letter} is for ${l.en}.`, img: l.en, ask: TODDLER_ASK(u.id, l.letter) }))
    : u.words.map(w => {
      const [en, vi] = Array.isArray(w) ? w : [w, byEn.get(w).vi];
      return { id: en, vi, face: pic(en), say: en, line: TODDLER_LINE(u.id, en), img: en, ask: TODDLER_ASK(u.id, en), cry: u.id === 'con-vat' ? `keu:${en}` : '' };
    }));
  const card = (it, cls = '') => `<button type="button" class="toy ${cls}" data-id="${esc(it.id)}" aria-label="${esc(it.vi)}">${it.face}</button>`;
  const twins = new Set(['scared', 'surprised']); // hai mặt cười này khá giống nhau nên không đặt cạnh nhau
  // Hình của từ cử động theo nghĩa, còn lại thì nhún.
  const bounce = el => { if (el.dataset?.id && byEn.has(el.dataset.id)) { App.enliven(el, el.dataset.id); return; } el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); };
  // Nói tên, tiếng kêu rồi câu ngắn. Trả về false nếu bé đã chạm sang chỗ khác.
  const tell = async (it, line = true) => await speak(it.say) && (!it.cry || await speak(it.cry)) && (!line || await speak(it.line));

  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  function page(html, title, { back = '#be', hue = 205, cls = '' } = {}) {
    show(`<div class="stage tiny ${cls}" style="--h:${hue}"><div class="tiny-bar">${back ? `<a class="round ret" href="${back}" aria-label="Quay về"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5l-7 7 7 7M7.5 12H20"/></svg></a>` : `<a class="exit" href="#chon-tuoi">${pic('ui-home')}<span>Về trang chủ</span></a>`}
      <h1 class="sr">${title}</h1><a class="round" href="#be-dan" aria-label="Hình dán của bé">${pic('ui-gift')}</a></div>${html}</div>`, title, () => { timers.forEach(clearTimeout); timers = []; });
  }
  // Bé ngồi yên một lúc thì đọc lại câu hỏi và cho đáp án nhún nhảy.
  function nudge(target, again) {
    let t = 0;
    const arm = () => { clearTimeout(t); t = later(() => { const el = target(); if (!el) return; el.classList.add('hint'); again(); arm(); }, 7000); };
    arm();
    return arm;
  }

  let greeted = false;
  let rested = Date.now();
  function tired(then) {
    if (Date.now() - rested < 6e5) return false;
    rested = Date.now();
    page(`<div class="rest">${bip('sleepy', 'ZZZ')}</div><button type="button" class="go" id="go" aria-label="Chơi tiếp">▶</button>`, 'Nghỉ một chút');
    guide('rest');
    $('#go').addEventListener('click', then);
    return true;
  }

  function home() {
    Pages.lock();
    if (tired(home)) return;
    const { done } = App.saved.tiny;
    const next = TODDLER.find(u => !u.acts.some(a => done[`${u.id}.${a}`])) || TODDLER.find(u => !u.acts.every(a => done[`${u.id}.${a}`]));
    const tile = (h, img, label, hue, cls = '') => `<li><a class="tile-big ${cls}" href="${h}" data-title="${label}" style="--h:${hue}">${pic(img)}<b>${label}</b></a></li>`;
    page(`<button type="button" class="hi" aria-label="Hà Phương chào bé">${bip('happy')}</button><ul class="tiny-home">${tile('#be-hoc', 'ui-target', GUIDE.today, 50, 'first')}${tile('#nha-ha-phuong', 'house', 'Nhà của Hà Phương', 20, World.waiting() ? 'now' : '')}${tile('#ban-do', 'map', 'Bản đồ', 160)}${TODDLER.map(u => tile(`#be-${u.id}`, u.cover, u.title, u.hue, u === next ? 'now' : '')).join('')}${tile('#be-nhac', 'ui-note', GUIDE.songs, 235)}${App.saved.tinyVideo ? tile('#be-phim', 'ui-film', GUIDE.videos, 5) : ''}</ul>`, 'Bé 3–4 tuổi', { back: '' });
    $('.hi').addEventListener('click', e => { bounce(e.currentTarget); speak('hello'); });
    if (!greeted) guide('home'); // chỉ chào một lần, để bé ra vào nhiều lần không phải nghe lại
    greeted = true;
    ['be-khen', 'loi-dan'].forEach(name => App.warmUnit(name));
  }
  const actName = a => a.split(':');
  function unitPage(u) {
    if (tired(() => unitPage(u))) return;
    const { done } = App.saved.tiny;
    page(`<div class="cover">${scene(u.scene, [[pic(u.cover), 34, 12, 32]])}</div>
      <ul class="acts">${u.acts.map((a, i) => { const [kind] = actName(a); return `<li><a class="act ${!done[`${u.id}.${a}`] && u.acts.findIndex(x => !done[`${u.id}.${x}`]) === i ? 'now' : ''}" href="#be-${u.id}.${a}" aria-label="${ACTS[kind][1]}">${pic(ACTS[kind][0])}${done[`${u.id}.${a}`] ? `<i>${pic('ui-star')}</i>` : ''}</a></li>`; }).join('')}</ul>`, u.title, { hue: u.hue, cls: 'unit-tiny' });
    speakVi(u.title);
    App.warmUnit(`be-${u.id}`);
    if (u.id === 'con-vat') App.warmUnit('tieng-keu');
    u.acts.filter(a => a.startsWith('song:')).forEach(a => App.warmSong(a.slice(5)));
  }

  function finish(u, act) {
    const { tiny } = App.saved;
    const { course } = u || {};
    const key = `${u ? u.id : 'nhac'}.${act}`;
    if (course) course.done(); else tiny.done[key] = (Number(tiny.done[key]) || 0) + 1;
    const fresh = any(STICKERS.filter(s => !tiny.stickers.includes(s)).length ? STICKERS.filter(s => !tiny.stickers.includes(s)) : STICKERS);
    if (!tiny.stickers.includes(fresh)) tiny.stickers.push(fresh);
    App.reward(3);
    const next = u && !course && (u.acts.find((a, i) => i > u.acts.indexOf(act) && !tiny.done[`${u.id}.${a}`]) || u.acts[(u.acts.indexOf(act) + 1) % u.acts.length]);
    const up = u ? u.back || `#be-${u.id}` : '#be-nhac';
    const go = course?.next();
    const { gift } = World.gain();
    page(`<div class="won">${bip('cheer', 'YAY!')}<button type="button" class="sticker" data-say="${esc(fresh)}" aria-label="Hình dán ${esc(byEn.get(fresh)?.vi ?? fresh)}">${pic(fresh)}</button></div>
      <div class="acts">${act ? '<button type="button" class="act" id="again" aria-label="Chơi lại">↻</button>' : ''}${go ? `<a class="act now" href="${go.href}" aria-label="Hoạt động tiếp theo">${go.img ? pic(go.img) : '▶'}</a>` : ''}${gift && go?.href !== '#nha-ha-phuong' ? `<a class="act" href="#nha-ha-phuong" aria-label="Quà mới">${pic('ui-gift')}</a>` : ''}${next ? `<a class="act now" href="${up}.${next}" aria-label="Trò tiếp theo">${pic(ACTS[actName(next)[0]][0])}</a>` : ''}<a class="act" href="${up}" aria-label="Chọn trò khác">${pic(u ? u.cover : 'ui-note')}</a></div>`, 'Bé giỏi quá', { back: up, hue: u?.hue ?? 235 });
    $('#again')?.addEventListener('click', () => play(u, act));
    App.confetti();
    sfx.win();
    const spot = $('.sticker');
    later(async () => { if (await speak(any(TODDLER_YAY)) && spot.isConnected) guide('sticker'); }, 700);
  }

  /* Khám phá tranh: chạm gì cũng có tiếng, chạm hết thì hộp quà hiện ra. */
  const SPOTS = [[5, 48, 25], [38, 54, 24], [70, 47, 25], [7, 4, 26], [38, 3, 25], [69, 5, 26]];
  const STAND = [[3, 8, 30], [36, 15, 29], [68, 7, 30]]; // ít hình thì cho đứng dưới đất, to hơn
  function book(u, act) {
    const all = itemsOf(u);
    const pages = [];
    for (let i = 0; i < all.length; i += 6) pages.push(all.slice(i, i + 6));
    let at = 0;
    const paint = () => {
      const set = pages[at];
      const touched = new Set();
      const last = at === pages.length - 1;
      page(`${scene(u.scene, set.map((it, i) => [card(it), ...(set.length < 4 ? STAND : SPOTS)[i]]), set.length < 4 ? 'explore few' : 'explore')}<div class="acts">${at ? '<button type="button" class="act small" id="prev" aria-label="Trang trước">◀</button>' : ''}<button type="button" class="act small ${last ? 'gift' : ''}" id="next" aria-label="${last ? 'Mở quà' : 'Trang sau'}">${last ? pic('ui-gift') : '▶'}</button></div>`, `${u.title}: khám phá`, { back: u.back || `#be-${u.id}`, hue: u.hue });
      const arm = nudge(() => $$('.toy').find(b => !touched.has(b.dataset.id)), () => {});
      $$('.toy').forEach(b => b.addEventListener('click', () => {
        const it = set.find(x => x.id === b.dataset.id);
        b.classList.remove('hint');
        bounce(b);
        touched.add(it.id);
        if (u.letters) { b.innerHTML = touched.size && b.querySelector('.letter') ? pic(it.img) : it.face; speak(it.say).then(ok => ok && speak(it.line)); } else tell(it);
        if (touched.size === set.length) $('#next').classList.add('now');
        arm();
      }));
      $('#prev')?.addEventListener('click', () => { at--; paint(); });
      $('#next').addEventListener('click', () => { if (last) finish(u, act); else { at++; paint(); } });
    };
    paint();
    guide('book');
  }

  /* Phim ngắn: từng nhân vật bước ra, tự nói tên. Tạm dừng được. */
  async function film(u, act) {
    page(`<div class="film">${scene(u.scene)}<div class="actor"></div>${bip('happy')}</div><div class="acts"><button type="button" class="act small" id="pause" aria-label="Tạm dừng">⏸</button></div>`, `${u.title}: phim ngắn`, { back: u.back || `#be-${u.id}`, hue: u.hue });
    const stage = $('.actor');
    let paused = false;
    let wake = null;
    $('#pause').addEventListener('click', e => {
      paused = !paused;
      e.currentTarget.textContent = paused ? '▶' : '⏸';
      e.currentTarget.setAttribute('aria-label', paused ? 'Xem tiếp' : 'Tạm dừng');
      stage.parentNode.classList.toggle('paused', paused);
      if (paused) App.hush(); else wake?.();
    });
    const alive = () => stage.isConnected;
    // Nói một câu; nếu bị tạm dừng giữa chừng thì đợi rồi nói lại câu đó.
    const voice = async text => {
      while (alive()) {
        if (paused) await new Promise(done => { wake = done; });
        if (!alive()) return;
        if (await speak(text)) return;
        if (!paused) return;
      }
    };
    await guide('film');
    const all = itemsOf(u);
    for (let i = 0; i < all.length && alive(); i++) {
      const it = all[i];
      const n = u.id === 'so' ? ['one', 'two', 'three', 'four', 'five'].indexOf(it.id) + 1 : 0;
      stage.className = `actor enter-${i % 3}`;
      stage.innerHTML = n ? `${it.face}<div class="flock">${pic('duck').repeat(n)}</div>` : it.face;
      await wait(700);
      await voice(it.say);
      if (it.cry) { bounce(stage); await voice(it.cry); }
      if (!alive()) return;
      stage.classList.add('dance');
      await voice(it.line);
      await wait(700);
    }
    if (alive()) finish(u, act);
  }

  /* Nghe và tìm: hai hình, rồi ba hình. Chạm nhầm thì chỉ nghe tên hình đó. */
  async function find(u, act) {
    const all = itemsOf(u);
    const goals = shuffle(all).slice(0, 5);
    let at = 0;
    const ask = async first => {
      const it = goals[at];
      const others = shuffle(all.filter(o => o !== it && !(twins.has(o.id) && twins.has(it.id)))).slice(0, at < 2 ? 1 : 2);
      page(`<button type="button" class="hear" id="hear" aria-label="Nghe lại">${bip('think', '?')}${icon.say}</button><div class="pick">${shuffle([it, ...others]).map(o => card(o)).join('')}</div>`, `${u.title}: nghe và tìm`, { back: u.back || `#be-${u.id}`, hue: u.hue });
      const target = () => $(`.toy[data-id="${it.id}"]`);
      const again = () => speak(it.ask);
      let misses = 0;
      let over = false;
      const arm = nudge(() => !over && target(), again);
      $('#hear').addEventListener('click', () => { again(); arm(); });
      $$('.toy').forEach(b => b.addEventListener('click', async () => {
        if (over) return;
        arm();
        bounce(b);
        const got = all.find(o => o.id === b.dataset.id);
        if (got !== it) {
          misses++;
          if (misses > 1) target().classList.add('hint');
          if (await speak(got.say) && !over && b.isConnected) { target().classList.add('hint'); again(); }
          return;
        }
        over = true;
        b.classList.add('yes');
        $$('.toy').forEach(o => { if (o !== b) o.classList.add('shy'); });
        sfx.right();
        await wait(350);
        await tell(it, false);
        await speak(any(TODDLER_YAY));
        if (!b.isConnected) return;
        at++;
        if (at < goals.length) ask(); else finish(u, act);
      }));
      const box = $('.pick');
      if (first) await guide('find');
      if (box.isConnected && !over) again();
    };
    ask(true);
  }

  // Món nào con phải nhờ nhắc thì quay lại sau hai lượt, tới khi tự nghe ra (nhiều nhất hai lần).
  const recall = goals => {
    const queue = goals.map(it => ({ it, back: 0 }));
    return {
      now: () => queue[0]?.it,
      next(helped) { const x = queue.shift(); if (helped && x.back++ < 2) queue.splice(Math.min(2, queue.length), 0, x); return queue.length; },
    };
  };
  const apart = (list, n) => { const out = []; for (const o of list) if (out.length < n && !out.some(x => x.id === o.id || (twins.has(x.id) && twins.has(o.id)))) out.push(o); return out; };

  /* Lấy giúp Hà Phương: bốn hình trên kệ, nghe tên rồi bỏ vào giỏ. */
  async function basket(u, act) {
    const all = itemsOf(u);
    const goals = apart(shuffle(all), 5);
    const line = recall(goals);
    const got = [];
    const ask = async first => {
      const it = line.now();
      const shelf = shuffle(apart([it, ...shuffle(all)], 4));
      page(`<button type="button" class="hear" id="hear" aria-label="Nghe lại">${bip('happy', '?')}${icon.say}</button><div class="pick four">${shelf.map(o => card(o)).join('')}</div>
        <div class="bin" aria-hidden="true">${pic('basket')}${got.map(o => `<span>${o.face}</span>`).join('')}</div>`, `${u.title}: lấy giúp Hà Phương`, { back: u.back || `#be-${u.id}`, hue: u.hue });
      const target = () => $(`.toy[data-id="${it.id}"]`);
      const again = () => speak(it.ask);
      let helped = false;
      let over = false;
      let busy = false;
      const arm = nudge(() => { if (over) return null; helped = true; return target(); }, again);
      $('#hear').addEventListener('click', () => { again(); arm(); });
      $$('.toy').forEach(b => b.addEventListener('click', async () => {
        if (over || busy) return;
        arm();
        bounce(b);
        if (b.dataset.id !== it.id) { // nói tên hình vừa chạm rồi hỏi lại, đợi nghe xong mới chạm tiếp
          helped = true;
          busy = true;
          await speak(all.find(o => o.id === b.dataset.id).say);
          if (!b.isConnected) return;
          target().classList.add('hint');
          await again();
          busy = false;
          return;
        }
        over = true;
        b.classList.add('yes');
        sfx.right();
        await wait(350);
        await tell(it, false);
        if (!b.isConnected) return;
        if (!got.includes(it)) got.push(it);
        if (line.next(helped)) ask(); else { await speak(any(TODDLER_YAY)); if (b.isConnected) finish(u, act); }
      }));
      const box = $('.pick');
      if (first) await guide('basket');
      if (box.isConnected && !over) again();
    };
    ask(true);
  }

  /* Trốn tìm: ba bạn nói tên rồi trốn vào hộp. Con nhớ xem ai ở đâu. */
  async function hide(u, act) {
    const all = itemsOf(u);
    const goals = apart(shuffle(all), 4);
    const line = recall(goals);
    const ask = async first => {
      const it = line.now();
      const set = shuffle(apart([it, ...shuffle(all)], 3));
      page(`<button type="button" class="hear" id="hear" aria-label="Nghe lại" disabled>${bip('think', '?')}${icon.say}</button><div class="pick boxes">${set.map((o, i) => `<button type="button" class="toy" data-id="${esc(o.id)}" aria-label="Hộp ${i + 1}">${o.face}<span class="lid" aria-hidden="true">${pic('ui-gift')}</span></button>`).join('')}</div>`, `${u.title}: trốn tìm`, { back: u.back || `#be-${u.id}`, hue: u.hue });
      const box = $('.pick');
      const target = () => $(`.toy[data-id="${it.id}"]`);
      const again = () => speak(it.ask);
      let helped = false;
      let over = false;
      let busy = true;
      let arm = () => {};
      $('#hear').addEventListener('click', () => { again(); arm(); });
      $$('.toy').forEach(b => b.addEventListener('click', async () => {
        if (over || busy) return;
        arm();
        bounce(b);
        b.classList.add('open');
        if (b.dataset.id !== it.id) {
          helped = true;
          busy = true;
          await speak(all.find(o => o.id === b.dataset.id).say);
          await wait(500);
          if (!b.isConnected) return;
          b.classList.remove('open');
          await again();
          busy = false;
          return;
        }
        over = true;
        b.classList.add('yes');
        sfx.right();
        await wait(350);
        await tell(it, false);
        await wait(300);
        if (!b.isConnected) return;
        if (line.next(helped)) ask(); else { await speak(any(TODDLER_YAY)); if (b.isConnected) finish(u, act); }
      }));
      $$('.toy').forEach(b => b.classList.add('open'));
      for (const o of set) {
        const b = $(`.toy[data-id="${o.id}"]`);
        bounce(b);
        await speak(o.say);
        await wait(300);
        if (!box.isConnected) return;
      }
      $$('.toy').forEach(b => b.classList.remove('open'));
      if (first) await guide('hide');
      if (!box.isConnected) return;
      busy = false;
      $('#hear').disabled = false;
      arm = nudge(() => { if (over) return null; helped = true; return target(); }, again);
      again();
    };
    ask(true);
  }

  /* Đánh giá nhẹ nhàng: giống trò Nghe và tìm, chỉ ghi lại lần chạm đầu tiên, không báo sai. */
  function check(rounds, title, back, done) {
    let at = 0;
    const tally = {};
    const ask = async first => {
      const { it, all, kind } = rounds[at];
      const others = shuffle(all.filter(o => o.id !== it.id && !(twins.has(o.id) && twins.has(it.id)))).slice(0, 2);
      page(`<button type="button" class="hear" id="hear" aria-label="Nghe lại">${bip('happy', '?')}${icon.say}</button><div class="pick">${shuffle([it, ...others]).map(o => card(o)).join('')}</div>`, title, { back, hue: 45 });
      const again = () => speak(kind === 'cry' ? it.cry : kind === 'hear' ? it.line : it.ask);
      let missed = false;
      let over = false;
      $('#hear').addEventListener('click', again);
      $$('.toy').forEach(b => b.addEventListener('click', async () => {
        if (over) return;
        bounce(b);
        if (b.dataset.id !== it.id) { missed = true; $(`.toy[data-id="${it.id}"]`).classList.add('hint'); again(); return; }
        over = true;
        const [r, t] = tally[kind] || [0, 0];
        tally[kind] = [r + (missed ? 0 : 1), t + 1];
        rounds[at].ok = !missed;
        b.classList.add('yes');
        sfx.right();
        await wait(300);
        await speak(it.say);
        if (!b.isConnected) return;
        at++;
        if (at < rounds.length) ask(); else done(tally, rounds);
      }));
      const box = $('.pick');
      if (first) await guide('find');
      if (box.isConnected && !over) again();
    };
    ask(true);
  }

  /* Ghép hình giống nhau */
  async function same(u, act) {
    const all = itemsOf(u);
    const goals = shuffle(all).slice(0, 5);
    let at = 0;
    const ask = async first => {
      const it = goals[at];
      const others = shuffle(all.filter(o => o !== it && !(twins.has(o.id) && twins.has(it.id)))).slice(0, at < 2 ? 1 : 2);
      page(`<div class="model">${it.face}</div><div class="pick">${shuffle([it, ...others]).map(o => card(o)).join('')}</div>`, `${u.title}: hình giống nhau`, { back: u.back || `#be-${u.id}`, hue: u.hue });
      let over = false;
      const arm = nudge(() => !over && $(`.toy[data-id="${it.id}"]`), () => bounce($('.model')));
      $$('.toy').forEach(b => b.addEventListener('click', async () => {
        if (over) return;
        arm();
        bounce(b);
        const got = all.find(o => o.id === b.dataset.id);
        if (got !== it) { speak(got.say); bounce($('.model')); return; }
        over = true;
        b.classList.add('yes');
        $('.model').classList.add('yes');
        sfx.right();
        await wait(350);
        await tell(it, false);
        await wait(300);
        if (!b.isConnected) return;
        at++;
        if (at < goals.length) ask(); else finish(u, act);
      }));
      if (first) guide('same'); else speak(it.say);
    };
    ask(true);
  }

  /* Bong bóng */
  function pop(u, act) {
    App.setView('sky');
    const set = shuffle(itemsOf(u)).slice(0, 6);
    let left = set.length;
    page(`<div class="sky">${scene('sky')}${set.map((it, i) => `<button type="button" class="bub b${i}" data-id="${esc(it.id)}" aria-label="${esc(it.vi)}">${it.face}</button>`).join('')}</div>`, `${u.title}: bong bóng`, { back: u.back || `#be-${u.id}`, hue: u.hue });
    const arm = nudge(() => $('.bub:not(.popped)'), () => {});
    $$('.bub').forEach(b => b.addEventListener('click', async () => {
      if (b.classList.contains('popped')) return;
      arm();
      b.classList.add('popped');
      left--;
      sfx.tap();
      const ok = await tell(set.find(x => x.id === b.dataset.id), false);
      if (!left && ok && b.isConnected) { await wait(400); if (b.isConnected) finish(u, act); }
    }));
    guide('pop');
  }

  /* Đếm vịt từ một đến năm */
  async function count(u, act) {
    const names = u.words;
    App.setView('meadow');
    const round = async n => {
      page(`${scene('meadow', Array.from({ length: n }, (_, i) => [`<button type="button" class="toy duck" aria-label="Con vịt">${pic('duck')}</button>`, [38, 8, 68, 20, 54][i], [12, 16, 14, 50, 50][i], 25]), 'explore')}<div class="tally" aria-live="polite"></div>`, `${u.title}: đếm vịt`, { back: u.back || `#be-${u.id}`, hue: u.hue });
      let got = 0;
      const box = $('.tally');
      const arm = nudge(() => $('.duck:not(.counted)'), () => {});
      $$('.duck').forEach(b => b.addEventListener('click', async () => {
        if (b.classList.contains('counted')) { bounce(b); return; }
        arm();
        b.classList.add('counted');
        bounce(b);
        got++;
        box.innerHTML = pic(names[got - 1], String(got));
        const mine = got;
        await speak(names[mine - 1]);
        if (mine < n || !box.isConnected) return;
        await wait(250);
        if (!box.isConnected) return;
        $$('.duck').forEach(bounce);
        await speak(TODDLER_LINE('so', names[n - 1]));
        await wait(500);
        if (!box.isConnected) return;
        if (n < 5) round(n + 1); else finish(u, act);
      }));
      if (n === 1) guide('count');
    };
    round(1);
  }

  /* Nói theo Hà Phương: không chấm, chỉ khen. */
  async function say(u, act) {
    const set = itemsOf(u).slice(0, 5);
    for (let i = 0; i < set.length; i++) {
      const it = set[i];
      page(`<div class="talker">${bip('happy', 'HI!')}<button type="button" class="toy" aria-label="${esc(it.vi)}">${it.face}</button></div><div class="mic" aria-hidden="true"><i></i><i></i><i></i></div><div class="acts"><button type="button" class="act small" id="skip-say" aria-label="Từ tiếp theo">▶</button></div>`, `${u.title}: nói theo Hà Phương`, { back: u.back || `#be-${u.id}`, hue: u.hue });
      const root = $('.talker');
      let skip = null;
      const skipped = new Promise(done => { skip = done; });
      $('#skip-say').addEventListener('click', () => { App.hush(); skip(true); });
      $('.toy').addEventListener('click', e => bounce(e.currentTarget));
      const turn = (async () => {
        if (!i) await guide('say');
        for (let k = 0; k < 2 && root.isConnected; k++) {
          await speak(it.say);
          if (!root.isConnected) return;
          if (!i && !k) await guide('turn');
          if (!root.isConnected) return;
          $('.mic').classList.add('on');
          await wait(2400);
          if (!root.isConnected) return;
          $('.mic').classList.remove('on');
        }
        sfx.right();
        await guide(any(['yay1', 'yay2', 'yay3']));
      })();
      await Promise.race([turn, skipped]);
      if (!root.isConnected) return;
    }
    finish(u, act);
  }

  /* Bài hát có hình chạy theo lời */
  function songs() {
    if (tired(songs)) return;
    page(`<ul class="tiny-home">${SONGS.map((s, i) => `<li><a class="tile-big" href="#be-nhac.song:${s.id}" style="--h:${i * 57 + 20}">${pic(s.cover)}<b>${s.vi}</b></a></li>`).join('')}</ul>`, 'Bài hát', { hue: 235 });
    speakVi(GUIDE.songs);
  }
  async function song(u, act) {
    const s = SONGS.find(x => x.id === actName(act)[1]);
    App.setView(s.scene);
    page(`<div class="film karaoke">${scene(s.scene)}<div class="actor"></div>${bip('cheer', 'LA LA')}</div><p class="lyric" lang="en"></p><div class="acts"><button type="button" class="act small" id="pause" aria-label="Tạm dừng">⏸</button></div>`, s.vi, { back: u ? u.back || `#be-${u.id}` : '#be-nhac', hue: u?.hue ?? 235 });
    App.warmSong(s.id);
    const stage = $('.actor');
    const lyric = $('.lyric');
    const button = $('#pause');
    let paused = false;
    button.disabled = true;
    button.addEventListener('click', () => {
      paused = !paused;
      button.textContent = paused ? '▶' : '⏸';
      stage.parentNode.classList.toggle('paused', paused);
      App.pauseSong(paused);
    });
    await guide('song');
    if (!stage.isConnected) return;
    button.disabled = false;
    let now = -1;
    const ended = await App.sing(s.id, t => {
      if (!stage.isConnected) return;
      const i = s.lines.findIndex(([a, b]) => t >= a - .1 && t < b);
      if (i < 0) return;
      const [a, b, words, things] = s.lines[i];
      if (i !== now) {
        now = i;
        lyric.textContent = words;
        stage.className = `actor row-${Math.min(things.length, 9)}`;
        stage.innerHTML = things.map(x => (/^[A-Z]$/.test(x) ? `<b class="letter" lang="en">${x}</b>` : pic(x))).join('');
      }
      const on = Math.min(things.length - 1, Math.floor((t - a) / (b - a) * things.length));
      [...stage.children].forEach((el, k) => el.classList.toggle('lit', k === on));
    });
    if (!stage.isConnected) return;
    if (ended) finish(u, act);
    else { lyric.textContent = ''; button.textContent = '▶'; button.onclick = () => song(u, act); } // trình duyệt chặn phát hoặc mất mạng: bấm để thử lại
  }

  function stickers() {
    const got = App.saved.tiny.stickers;
    page(`<ul class="album">${STICKERS.map(s => (got.includes(s) ? `<li class="got"><button type="button" class="toy" data-say="${esc(s)}" aria-label="${esc(byEn.get(s)?.vi ?? s)}">${pic(s)}</button></li>` : '<li aria-hidden="true"></li>')).join('')}</ul>`, 'Hình dán của bé', { hue: 45 });
    $$('.toy').forEach(b => b.addEventListener('click', () => bounce(b)));
    guide('stickers');
  }

  /* Video YouTube, chỉ có khi ba mẹ bật. */
  const clips = () => VIDEOS.filter(v => v.level === 1 && v.kind === 'song');
  function videos(id) {
    if (!App.saved.tinyVideo) { home(); return; }
    const v = clips().find(x => x.id === id);
    if (!v) {
      page(`<ul class="tiny-home films">${clips().map(x => `<li><a class="tile-big" href="#be-phim.${x.id}" aria-label="${esc(x.title)}"><img src="https://i.ytimg.com/vi/${x.id}/mqdefault.jpg" data-spare="${App.src('ui-film')}" alt="" width="320" height="180"></a></li>`).join('')}</ul>`, 'Phim hoạt hình', { hue: 5 });
      speakVi(GUIDE.videos);
      return;
    }
    page('<div class="player"></div>', v.title, { back: '#be-phim', hue: 5 });
    App.tube($('.player'), v.id, v.title, () => { location.hash = 'be-phim'; });
  }

  const PLAY = { book, film, basket, hide, find, same, pop, count, say, song };
  const play = (u, act) => { App.setView(u?.scene || 'meadow'); return PLAY[actName(act)[0]](u, act); };
  function open(rest) {
    const cut = rest.indexOf('.');
    const id = cut < 0 ? rest : rest.slice(0, cut);
    const act = cut < 0 ? '' : rest.slice(cut + 1);
    const u = TODDLER.find(x => x.id === id);
    if (id === 'dan') stickers();
    else if (id === 'hoc') Plan.tinyToday();
    else if (id === 'phim') videos(act);
    else if (id === 'nhac') { if (SONGS.some(s => `song:${s.id}` === act)) song(null, act); else songs(); }
    else if (u && u.acts.includes(act)) play(u, act);
    else if (u) unitPage(u);
    else home();
  }
  return { open, run: play, finish, itemsOf, page, check, STICKERS };
})();
