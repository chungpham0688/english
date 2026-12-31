// Dữ liệu dùng chung, tiến độ, âm thanh và các mảnh giao diện nhỏ.
const App = (() => {
  'use strict';

  const KEY = 'english-progress';
  const GAPS = [1, 1, 3, 7, 14, 30]; // số ngày chờ ôn lại theo từng mức nhớ
  const main = document.getElementById('main');
  const $ = (sel, root = main) => root.querySelector(sel);
  const $$ = (sel, root = main) => [...root.querySelectorAll(sel)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Từ vựng: mỗi từ là một object dùng chung cho mọi nơi, tiến độ gắn với chữ tiếng Anh. */
  const WORDS = LESSONS.flatMap(talk =>
    talk.words.map(([en, ipa, vi, ex, exVi, order]) => ({ en, ipa, vi, ex, exVi, order: order !== 0, talk })));
  const byEn = new Map(WORDS.map(w => [w.en, w]));
  const TOPIC_WORDS = new Map(TOPICS.map(topic => [topic.id, [...topic.words, ...(MORE[topic.id] || [])].map(row => {
    let w = byEn.get(Array.isArray(row) ? row[0] : row);
    if (!w) {
      const [en, ipa, vi, ex, exVi] = row;
      w = { en, ipa, vi, ex, exVi, order: false };
      WORDS.push(w);
      byEn.set(en, w);
    }
    w.topic = topic;
    return w;
  })]));
  const PICTURED = [...TOPIC_WORDS.values()].flat(); // từ dễ nhận ra bằng hình, dùng cho trò chơi
  const LETTERS = ALPHABET.map(([letter, ipa, sound, en, vi]) => ({ letter, ipa, sound, en, vi }));
  const groupOf = w => (w.topic ? TOPIC_WORDS.get(w.topic.id) : WORDS.filter(o => o.talk === w.talk));

  /* Chương trình học: chủ đề gồm nhiều bài. `key` là khóa lưu trong saved.done. */
  const chunk = (list, size) => {
    const n = Math.ceil(list.length / size);
    return Array.from({ length: n }, (_, i) => list.slice(Math.round(i * list.length / n), Math.round((i + 1) * list.length / n)));
  };
  const talkUnit = (id, title, en, level, cover, hue, scene, talks) =>
    ({ id, title, en, level, cover, hue, scene, lessons: talks.map(t => ({ key: t.id, title: t.title, talk: t, words: WORDS.filter(w => w.talk === t) })) });
  const UNITS = [
    { id: 'chu-cai', title: 'Bảng chữ cái', en: 'Alphabet', level: 1, cover: 'ui-abc', hue: 265, scene: 'sky',
      lessons: chunk(LETTERS, 5).map((letters, i) => ({ key: `chu-cai-${i + 1}`, title: `Chữ ${letters[0].letter} đến ${letters.at(-1).letter}`, letters })) },
    talkUnit('loi-chao', 'Chào hỏi và giới thiệu', 'Greetings and introductions', 1, 'hello', 50, 'street', LESSONS.slice(0, 2)),
    ...TOPICS.map(t => ({ ...t, lessons: [...chunk(TOPIC_WORDS.get(t.id).slice(0, t.words.length), 5), ...chunk(TOPIC_WORDS.get(t.id).slice(t.words.length), 5)].map((words, i) => ({ key: `${t.id}-${i + 1}`, title: `Bài ${i + 1}`, words })) })),
    talkUnit('noi-chuyen', 'Hội thoại cơ bản', 'Basic conversations', 3, 'speak', 175, 'street', LESSONS.slice(2)),
  ];
  UNITS.forEach(u => u.lessons.forEach(l => { l.unit = u; }));
  UNITS.sort((a, b) => a.level - b.level);
  const LESSON_LIST = UNITS.flatMap(u => u.lessons);
  const LEVELS = { 1: 'Cấp 1: Hạt mầm', 2: 'Cấp 2: Chồi xanh', 3: 'Cấp 3: Cây lớn' };

  /* Tiến độ. Các khóa done, words, streak, last có từ bản đầu và được giữ nguyên ý nghĩa. */
  const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  let canSave = true;
  let saved = load();

  function load() {
    let raw = null;
    let s;
    try {
      raw = localStorage.getItem(KEY);
      s = JSON.parse(raw);
    } catch { /* trình duyệt chặn lưu trữ hoặc dữ liệu hỏng */ }
    if (!isObj(s)) s = {};
    // Giữ một bản sao của tiến độ cũ trước khi thêm các mục mới.
    if (raw && !('xp' in s)) try { localStorage.setItem(`${KEY}-v1`, raw); } catch { /* hết chỗ lưu */ }
    const obj = k => (isObj(s[k]) ? s[k] : {});
    return {
      ...s,
      done: obj('done'),     // khóa bài: điểm cao nhất (%)
      words: obj('words'),   // từ: [mức nhớ, ngày ôn tiếp]
      streak: Number(s.streak) || 0,
      last: Number(s.last) || 0,
      xp: Number(s.xp) || 0,
      goal: Number(s.goal) || 30,
      days: obj('days'),     // ngày: { xp, sec, lessons, words }
      best: obj('best'),     // trò chơi: điểm cao nhất
      plays: Number(s.plays) || 0,
      fav: obj('fav'),
      skill: obj('skill'),   // kỹ năng: [đúng, tổng]
      topic: obj('topic'),   // chủ đề: [đúng, tổng]
      badges: obj('badges'), // huy hiệu: ngày đạt
      videos: obj('videos'),
      stories: obj('stories'),
      mute: !!s.mute,
      mic: !!s.mic,
      age: [3, 5, 7].includes(s.age) ? s.age : 0, // 0: chưa chọn tuổi, hiện đủ mọi bài như trước
      tiny: isObj(s.tiny) ? { done: isObj(s.tiny.done) ? s.tiny.done : {}, stickers: Array.isArray(s.tiny.stickers) ? s.tiny.stickers : [] } : { done: {}, stickers: [] },
      tinyVideo: !!s.tinyVideo,
      house: obj('house'), // nhà của Hà Phương: tên bé, đồ đang mặc, đồ trang trí (world.js)
      total: Number(s.total) || Math.max(Number(s.streak) || 0, Object.values(obj('days')).filter(d => d?.xp > 0).length), // số ngày đã học, chỉ tăng
      course: obj('course'), // chương trình học, lịch học và kết quả đánh giá (course.js)
    };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { canSave = false; }
    paintStats();
  }
  function reset() {
    try { localStorage.removeItem(KEY); localStorage.removeItem(`${KEY}-v1`); } catch { /* không lưu được thì cũng không cần xóa */ }
    saved = load();
    paintStats();
  }

  const streak = () => (saved.last >= today() - 1 ? saved.streak : 0);
  const met = w => !!saved.words[w.en];
  const knows = w => saved.words[w.en]?.[0] > 0; // từ sai vẫn nằm trong lịch ôn nhưng chưa tính là thuộc
  const due = () => WORDS.filter(w => met(w) && saved.words[w.en][1] <= today());
  const weak = () => WORDS.filter(w => saved.words[w.en]?.[0] === 0);
  const isDone = lesson => lesson.key in saved.done;
  const stars = lesson => (!isDone(lesson) ? 0 : saved.done[lesson.key] >= 90 ? 3 : saved.done[lesson.key] >= 70 ? 2 : 1);
  // Lộ trình theo tuổi: các chủ đề nên học trước, phần còn lại vẫn mở được.
  const PATHS = {
    5: { name: 'Little Learner', title: 'Lộ trình 5–6 tuổi', about: 'Chữ cái, âm, từ vựng và trò chơi dễ', has: u => u.level < 3, games: ['lay-do', 'bien-mat', 'xay-cau', 'dat-do', 'noi-hinh', 'nghe-chon', 'tim-hinh', 'lat-the', 'chu-thieu', 'doan-thu', 'cau-do', 'khac-nhom', 'nghe-cau'] },
    7: { name: 'Young English Explorer', title: 'Lộ trình 7–8 tuổi', about: 'Đọc, đánh vần, xếp câu và hội thoại', has: u => u.level > 1 || u.id === 'loi-chao', games: ['bien-mat', 'xay-cau', 'lay-do', 'dat-do', 'xep-chu', 'danh-van', 'chu-thieu', 'do-vui', 'xep-cau', 'cau-do', 'nghe-cau', 'the-nhanh'] },
  };
  const path = () => PATHS[saved.age] || null;
  const pathLessons = () => { const p = path(); return p ? [...LESSON_LIST.filter(l => p.has(l.unit)), ...LESSON_LIST.filter(l => !p.has(l.unit))] : LESSON_LIST; };
  const nextLesson = () => pathLessons().find(l => !isDone(l));
  const level = () => Math.floor(saved.xp / 100) + 1;

  function dayLog(n = today()) {
    const d = isObj(saved.days[n]) ? saved.days[n] : {};
    return { xp: Number(d.xp) || 0, sec: Number(d.sec) || 0, lessons: Number(d.lessons) || 0, words: Number(d.words) || 0 };
  }
  function log(field, amount) {
    const d = dayLog();
    d[field] += amount;
    saved.days[today()] = d;
    const old = Object.keys(saved.days).filter(n => n < today() - 120);
    old.forEach(n => delete saved.days[n]);
  }
  function grade(word, right) {
    if (right && !knows(word)) log('words', 1);
    const box = right ? Math.min((saved.words[word.en]?.[0] ?? 0) + 1, GAPS.length - 1) : 0;
    saved.words[word.en] = [box, today() + GAPS[box]];
  }
  const SKILLS = { listen: 'Nghe', read: 'Nhận từ', spell: 'Ghép chữ' };
  const SKILL_OF = { listen: 'listen', find: 'listen', hear: 'listen', sent: 'listen', lname: 'listen', lsound: 'listen', spell: 'spell', keys: 'spell', scramble: 'spell', fill: 'spell', order: 'spell', write: 'spell', pattern: 'spell', read: 'read', blend: 'listen', riddle: 'listen', reply: 'read' };
  function track(type, unitId, right) {
    const add = (bag, key) => { const [r, t] = Array.isArray(bag[key]) ? bag[key] : [0, 0]; bag[key] = [r + (right ? 1 : 0), t + 1]; };
    add(saved.skill, SKILL_OF[type] || 'read');
    if (unitId) add(saved.topic, unitId);
  }

  const doneCount = () => LESSON_LIST.filter(isDone).length;
  const knownCount = () => WORDS.filter(knows).length;
  const BADGES = [
    ['first', 'ui-star', 'Bước đầu tiên', 'Học xong 1 bài', () => doneCount() >= 1],
    ['perfect', 'ui-target', 'Trúng đích', 'Đúng hết một bài', () => Object.values(saved.done).some(p => p >= 100)],
    ['abc', 'ui-abc', 'Vua chữ cái', 'Xong bảng chữ cái', () => UNITS.find(u => u.id === 'chu-cai').lessons.every(isDone)],
    ['streak3', 'ui-fire', 'Chăm chỉ', 'Học 3 ngày liền', () => streak() >= 3],
    ['streak7', 'ui-medal', 'Siêu chăm', 'Học 7 ngày liền', () => streak() >= 7],
    ['word25', 'ui-books', 'Mọt sách', 'Thuộc 25 từ', () => knownCount() >= 25],
    ['word100', 'ui-brain', 'Trí nhớ khủng', 'Thuộc 100 từ', () => knownCount() >= 100],
    ['lesson10', 'ui-cup', 'Nhà vô địch', 'Học xong 10 bài', () => doneCount() >= 10],
    ['game10', 'ui-game', 'Cao thủ', 'Chơi 10 lượt trò chơi', () => saved.plays >= 10],
    ['story', 'read', 'Bạn của sách', 'Đọc hết các truyện', () => STORIES.every(s => saved.stories[s.id])],
    ['video5', 'ui-film', 'Rạp phim nhỏ', 'Xem 5 video', () => Object.keys(saved.videos).length >= 5],
    ['xp500', 'ui-crown', 'Ngôi sao sáng', 'Đạt 500 điểm', () => saved.xp >= 500],
  ].map(([id, img, title, about, test]) => ({ id, img, title, about, test }));

  // Gọi sau mỗi hoạt động hoàn thành. Trả về các huy hiệu vừa đạt.
  function reward(xp) {
    if (saved.last !== today()) {
      saved.streak = streak() + 1;
      saved.last = today();
      saved.total += 1;
    }
    saved.xp += xp;
    log('xp', xp);
    const fresh = BADGES.filter(b => !saved.badges[b.id] && b.test());
    fresh.forEach(b => { saved.badges[b.id] = today(); });
    save();
    return fresh;
  }

  // Thời gian học: chỉ tính khi trang đang mở và bé vừa thao tác (hoặc đang xem video).
  let touched = Date.now();
  ['pointerdown', 'keydown', 'scroll'].forEach(t => addEventListener(t, () => { touched = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    const limit = $('iframe') ? 6e5 : 6e4;
    if (document.hidden || Date.now() - touched > limit) return;
    log('sec', 10);
    save();
  }, 1e4);

  function paintStats() {
    const set = (id, text) => { document.getElementById(id).textContent = text; };
    set('stat-days', saved.total);
    set('stat-xp', saved.xp);
    const n = due().length;
    set('due', n);
    document.getElementById('due').hidden = !n;
  }

  /* Âm thanh: đoạn thu sẵn trong audio/, thiếu thì dùng giọng đọc của trình duyệt. */
  const CLIPS = new Map();
  for (const [pack, clips] of Object.entries(AUDIO_PACKS)) {
    let at = 0;
    for (const [text, size] of clips) { CLIPS.set(text, { pack, at, end: at + size }); at += size; }
  }
  // Đọc gói âm thanh theo dòng chảy: đoạn cần phát về tới đâu là dùng được ngay, không đợi hết gói.
  const packs = new Map();
  function openPack(name) {
    const pack = { data: new Uint8Array(AUDIO_PACKS[name].reduce((n, [, size]) => n + size, 0)), got: 0, waits: [] };
    const wake = error => { pack.waits = pack.waits.filter(w => (error ? w.fail(error) : pack.got >= w.end ? w.ok(pack.data) : true)); };
    packs.set(name, pack);
    (async () => {
      const r = await fetch(`audio/${name}.mp3?v=${AUDIO_VERSION}`);
      if (!r.ok) throw new Error(r.status);
      const put = part => { pack.data.set(part, pack.got); pack.got += part.length; wake(); };
      if (!r.body?.getReader) { put(new Uint8Array(await r.arrayBuffer())); return; }
      const reader = r.body.getReader();
      for (let part = await reader.read(); !part.done; part = await reader.read()) put(part.value);
      if (pack.got < pack.data.length) throw new Error('tải dở');
    })().catch(e => { packs.delete(name); wake(e); });
    return pack;
  }
  const loadPack = (name, end = 0) => new Promise((ok, fail) => {
    const pack = packs.get(name) || openPack(name);
    if (pack.got >= end) ok(pack.data); else pack.waits.push({ end, ok, fail });
  });
  const warm = text => { const c = CLIPS.get(text); if (c) loadPack(c.pack); };

  const player = new Audio();
  const synth = window.speechSynthesis;
  let turn = 0;
  let settle = null; // kết thúc lời hứa của lần phát đang chạy
  function hush() {
    turn++;
    player.pause();
    synth?.cancel();
    settle?.();
    settle = null;
  }
  // iOS chỉ cho phát tiếng sau lần chạm đầu tiên, nên mở khóa bằng một đoạn im lặng.
  addEventListener('pointerdown', () => {
    if (player.src) return;
    player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    player.play().catch(() => {});
  }, { once: true, capture: true });

  function viaBrowser(text, lang, rate) {
    return new Promise(done => {
      if (!synth) return done();
      settle = done;
      const u = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices().filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang.slice(0, 2)));
      u.voice = voices.find(v => v.lang.replace('_', '-') === lang) || voices[0] || null;
      u.lang = lang;
      u.rate = rate;
      u.onend = u.onerror = () => done();
      synth.speak(u);
      setTimeout(done, 2000 + text.length * 150);
    });
  }
  // Phát xong thì trả về true, bị ngắt giữa chừng thì false.
  async function speak(text, slow = false) {
    hush();
    const mine = turn;
    const c = CLIPS.get(text);
    try {
      if (!c) throw new Error('chưa có đoạn thu');
      const data = await loadPack(c.pack, c.end);
      if (mine !== turn) return false;
      const url = URL.createObjectURL(new Blob([data.slice(c.at, c.end)], { type: 'audio/mpeg' }));
      player.src = url;
      player.preservesPitch = true;
      player.playbackRate = slow ? 0.65 : 1;
      try {
        await new Promise((ok, fail) => {
          settle = ok;
          player.onended = ok;
          player.onerror = () => fail(new Error('không phát được'));
          player.play().catch(e => (e.name === 'NotAllowedError' || mine !== turn ? ok() : fail(e)));
        });
      } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
    } catch {
      if (mine !== turn) return false;
      if (text.startsWith('vi:')) await viaBrowser(text.slice(3), 'vi-VN', 0.9);
      else if (!text.startsWith('keu:')) await viaBrowser(text.startsWith('sound:') ? text.slice(6).replace(/\//g, '') : text, 'en-US', slow ? 0.55 : 0.9);
    }
    return mine === turn;
  }
  const speakVi = text => speak(`vi:${text}`);
  // Phát một bài hát, gọi tick(giây) liên tục. Trả về true khi hát hết bài.
  async function sing(id, tick) {
    hush();
    const mine = turn;
    player.src = `audio/hat-${id}.mp3?v=${AUDIO_VERSION}`;
    player.playbackRate = 1;
    const beat = setInterval(() => { if (mine === turn) tick(player.currentTime); }, 80);
    const ended = await new Promise(done => {
      settle = () => done(false);
      player.onended = () => done(true);
      player.onerror = () => done(false);
      player.play().catch(() => done(false));
    });
    clearInterval(beat);
    return ended && mine === turn;
  }
  const pauseSong = on => (on ? player.pause() : player.play().catch(() => {}));

  // Khung YouTube không mở được trang ngoài (sandbox). Hết video hoặc nhảy sang video khác thì gọi onEnd.
  function tube(box, id, title, onEnd) {
    box.innerHTML = `<p>Đang mở video…</p><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&hl=vi&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="${esc(title)}" sandbox="allow-scripts allow-same-origin allow-presentation" allow="encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    const frame = box.querySelector('iframe');
    const note = box.querySelector('p');
    if (!navigator.onLine) note.textContent = 'Máy đang mất mạng nên chưa mở được video. Bé thử lại sau nhé.';
    const hear = e => {
      if (!frame.isConnected) { removeEventListener('message', hear); return; }
      if (e.source !== frame.contentWindow) return;
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      const now = m.info?.videoData?.video_id;
      if ((m.event === 'infoDelivery' && m.info?.playerState === 0) || (now && now !== id)) { removeEventListener('message', hear); frame.remove(); onEnd(); }
    };
    addEventListener('message', hear);
    frame.addEventListener('load', () => {
      if (navigator.onLine) note.remove();
      frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com');
    });
  }

  let ctx = null;
  function chime(notes) {
    if (saved.mute) return;
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      notes.forEach((hz, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t = ctx.currentTime + i * 0.1;
        o.type = 'triangle';
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.3);
      });
    } catch { /* không có Web Audio thì bỏ qua tiếng hiệu ứng */ }
  }
  const sfx = { right: () => chime([523, 784]), wrong: () => chime([262, 220]), win: () => chime([523, 659, 784, 1047]), tap: () => chime([440]) };

  /* Mảnh giao diện */
  const src = name => `img/${name.toLowerCase().replace(/ /g, '-')}.webp`;
  const pic = (name, alt = '', cls = '') => `<img class="pic ${cls}" src="${src(name)}" alt="${esc(alt)}" width="256" height="256" loading="lazy" decoding="async" draggable="false">`;
  const icon = {
    say: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    slow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16a7 7 0 0 1 13-3.500l1-2a2.600 2.600 0 1 1 3.600 3.200L19 16.500V19h-3l-.6-1.500H8L7.500 19h-3v-2.500H3z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 16 2 12.500 2 8.500a5 5 0 0 1 10-1.500 5 5 0 0 1 10 1.500c0 4-3 7.500-10 12.500z"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v12H12l-5 4v-4H3z"/></svg>',
  };
  const speaker = (text, label = `Nghe: ${text}`, slow = false) =>
    `<button type="button" class="say ${slow ? 'slow' : ''}" data-say="${esc(text)}" ${slow ? 'data-slow="1"' : ''} aria-label="${esc(label)}">${slow ? icon.slow : icon.say}</button>`;
  const starRow = n => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const meter = (value, max, label) => `<span class="meter" role="img" aria-label="${esc(label)}"><i style="width:${max ? Math.min(100, value / max * 100) : 0}%"></i></span>`;

  // Hà Phương, nhân vật dẫn đường: xe buýt hai tầng đỏ có mặt cười.
  // Đồ Hà Phương mặc được: tên hình, chỗ mặc, vị trí trên khung vẽ (x, y, cỡ).
  const WEAR = { cap: ['head', 72, -78, 156], hat: ['head', 66, -84, 168], crown: ['head', 76, -88, 148], helmet: ['head', 72, -82, 156], 'top hat': ['head', 70, -108, 160], 'graduation cap': ['head', 62, -92, 176],
    sunglasses: ['face', 64, 106, 172], glasses: ['face', 64, 106, 172], ribbon: ['neck', 100, 212, 100], medal: ['neck', 104, 218, 92], bell: ['neck', 110, 224, 80],
    balloon: ['hand', 216, -20, 130], flag: ['hand', 236, 34, 104], magic: ['hand', 222, 24, 116], sunflower: ['hand', 230, 24, 116], umbrella: ['hand', 212, -2, 132], trumpet: ['hand', 222, 40, 112], 'ice cream': ['hand', 232, 28, 104], guitar: ['hand', 206, 44, 136] };
  function bip(mood = 'happy', sign = 'HELLO') {
    const worn = isObj(saved.house.wear) ? Object.entries(saved.house.wear).filter(([slot, name]) => Object.hasOwn(WEAR, name) && WEAR[name][0] === slot) : [];
    const top = Math.min(0, ...worn.map(([, name]) => WEAR[name][2] + 14)); // đội mũ thì khung vẽ cao thêm
    const eyes = { happy: '<circle cx="-34" r="17"/><circle cx="34" r="17"/><circle cx="-28" cy="-6" r="6" fill="#fff"/><circle cx="40" cy="-6" r="6" fill="#fff"/>',
      cheer: '<path d="M-52 6q18-28 36 0M16 6q18-28 36 0" fill="none" stroke="#231a4a" stroke-width="9" stroke-linecap="round"/>',
      sleepy: '<path d="M-52-2q18 18 36 0M16-2q18 18 36 0" fill="none" stroke="#231a4a" stroke-width="8" stroke-linecap="round"/>',
      think: '<circle cx="-34" r="17"/><circle cx="34" r="17"/><circle cx="-30" cy="-9" r="6" fill="#fff"/><circle cx="38" cy="-9" r="6" fill="#fff"/><path d="M16-30l34-8" stroke="#231a4a" stroke-width="7" stroke-linecap="round"/>' }[mood];
    const mouth = { happy: '<path d="M-22 0q22 26 44 0" fill="none" stroke="#231a4a" stroke-width="8" stroke-linecap="round"/>',
      cheer: '<path d="M-28-4h56q-4 34-28 34T-28-4z" fill="#231a4a"/><path d="M-14 20q14-12 28 0-6 10-14 10t-14-10z" fill="#ff7d9c"/>',
      sleepy: '<circle cy="6" r="8" fill="#231a4a"/>',
      think: '<path d="M-12 6q14-10 26 0" fill="none" stroke="#231a4a" stroke-width="8" stroke-linecap="round"/>' }[mood];
    return `<svg class="bip ${mood}" viewBox="0 ${top} 300 ${330 - top}" role="img" aria-label="Hà Phương, bạn xe buýt">
      <ellipse class="shadow" cx="150" cy="318" rx="118" ry="10" fill="#0b2a57" opacity=".18"/>
      <g class="body">
        <rect x="56" y="276" width="46" height="42" rx="14" fill="#231a4a"/><rect x="198" y="276" width="46" height="42" rx="14" fill="#231a4a"/>
        <path class="wave" d="M262 178c22-6 30-26 26-48" fill="none" stroke="#c20f22" stroke-width="15" stroke-linecap="round"/><circle class="wave" cx="288" cy="124" r="14" fill="#ffd23f"/>
        <path d="M38 178c-18 8-24 24-20 42" fill="none" stroke="#c20f22" stroke-width="15" stroke-linecap="round"/><circle cx="18" cy="226" r="14" fill="#ffd23f"/>
        <path d="M34 62c0-30 18-48 48-48h136c30 0 48 18 48 48v212c0 14-8 22-22 22H56c-14 0-22-8-22-22z" fill="#f0263c"/>
        <path d="M234 16c21 5 32 22 32 46v212c0 14-8 22-22 22h-26c12 0 18-8 18-22z" fill="#c20f22"/>
        <path d="M50 58c2-18 14-28 32-28h52" fill="none" stroke="#ff8b95" stroke-width="8" stroke-linecap="round"/>
        <rect x="58" y="44" width="184" height="62" rx="16" fill="#cdeeff"/><path d="M58 90V60a16 16 0 0 1 16-16h52z" fill="#fff" opacity=".6"/>
        <rect x="58" y="116" width="184" height="30" rx="9" fill="#231a4a"/><text x="150" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#ffd23f">${esc(sign)}</text>
        <rect x="50" y="156" width="200" height="82" rx="24" fill="#fff"/>
        <g transform="translate(150 194)"><g fill="#231a4a" class="eyes">${eyes}</g></g><g transform="translate(150 ${mood === 'cheer' ? 212 : 216})">${mouth}</g>
        <circle cx="72" cy="219" r="11" fill="#ff7d9c" opacity=".6"/><circle cx="228" cy="219" r="11" fill="#ff7d9c" opacity=".6"/>
        <circle cx="70" cy="264" r="14" fill="#ffe89a"/><circle cx="230" cy="264" r="14" fill="#ffe89a"/><rect x="104" y="256" width="92" height="18" rx="9" fill="#a50a1b"/>
        ${worn.map(([, name]) => { const [, x, y, w] = WEAR[name]; return `<image href="${src(name)}" x="${x}" y="${y}" width="${w}" height="${w}"/>`; }).join('')}
      </g></svg>`;
  }

  // Hà Phương ngồi cạnh câu hỏi. Lúc bé đang nghĩ thì ngồi yên, có kết quả mới cử động.
  const asker = (html, face = 'happy') => `<div class="asker"><span aria-hidden="true">${bip(face, '?')}</span><h1 id="title">${html}</h1></div>`;
  const mood = ok => { const box = $('.asker > span'); if (box) box.innerHTML = bip(ok ? 'cheer' : 'happy', ok ? 'YES!' : 'OK'); };

  // Phông nền minh họa cho truyện và trang chủ đề, khung 800 x 450.
  const hills = (a, b) => `<path d="M0 300q160-90 330-20t470-30v200H0z" fill="${a}"/><path d="M0 360q220-60 430-10t370-20v120H0z" fill="${b}"/>`;
  const puff = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle r="26"/><circle cx="30" cy="-12" r="32"/><circle cx="64" r="26"/><rect x="0" y="0" width="64" height="26"/></g>`;
  const SCENES = {
    meadow: `<path fill="#8fdcff" d="M0 0h800v450H0z"/>${puff(110, 90, 1)}${puff(520, 70, .8)}${hills('#8fdc6c', '#5fc352')}<g fill="#fff">${[60, 210, 390, 560, 720].map((x, i) => `<circle cx="${x}" cy="${400 + i % 2 * 24}" r="7"/><circle cx="${x + 34}" cy="${418 - i % 3 * 12}" r="5" fill="#ffd23f"/>`).join('')}</g>`,
    farm: `<path fill="#a5e4ff" d="M0 0h800v450H0z"/>${puff(300, 80, .9)}${hills('#c8e36b', '#7fcb55')}<path d="M70 330V200l80-64 80 64v130z" fill="#e8384a"/><path d="M58 206l92-76 92 76" fill="none" stroke="#fff" stroke-width="12"/><path d="M118 330v-78h64v78zM118 252l64 78M182 252l-64 78" fill="#b81d30" stroke="#fff" stroke-width="7"/><path d="M280 330h520M280 356h520M310 310v66M410 310v66M510 310v66M610 310v66M710 310v66" stroke="#fff" stroke-width="10"/>`,
    beach: `<path fill="#7fd8ff" d="M0 0h800v450H0z"/><circle cx="660" cy="90" r="46" fill="#ffe14d"/>${puff(170, 90, 1)}<path d="M0 210h800v130H0z" fill="#1fa2e8"/><path d="M0 262q50-18 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v60H0z" fill="#4fc0f5"/><path d="M0 330q200-34 420-6t380-10v136H0z" fill="#ffe2a0"/>`,
    night: `<path fill="#27307f" d="M0 0h800v450H0z"/><g fill="#ffe89a">${[[70, 60], [160, 130], [270, 50], [380, 110], [470, 40], [720, 190], [600, 230], [120, 220]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>${hills('#36469f', '#46589f')}`,
    room: `<path fill="#ffe4c4" d="M0 0h800v330H0z"/><path d="M0 330h800v120H0z" fill="#e3a368"/><path d="M0 322h800v14H0z" fill="#fff"/><rect x="560" y="60" width="150" height="150" rx="12" fill="#fff"/><rect x="574" y="74" width="122" height="122" fill="#8fdcff"/><path d="M574 160q40-30 122 0v36H574z" fill="#8fdc6c"/><path d="M635 74v122M574 135h122" stroke="#fff" stroke-width="10"/><rect x="90" y="70" width="120" height="90" rx="8" fill="#ff9f43"/><rect x="102" y="82" width="96" height="66" fill="#fff"/><path d="M102 148l36-40 26 24 14-12 20 28z" fill="#5fc352"/><ellipse cx="400" cy="400" rx="250" ry="34" fill="#ff7f8f"/><ellipse cx="400" cy="400" rx="190" ry="24" fill="#ffb3bc"/>`,
    street: `<path fill="#a5e4ff" d="M0 0h800v450H0z"/>${puff(420, 70, .9)}<path d="M40 340V150h130v190z" fill="#ffb347"/><path d="M190 340V90h120v250z" fill="#7c6cf0"/><path d="M330 340V180h140v160z" fill="#ff7f8f"/><path d="M490 340V120h120v220z" fill="#36c2a8"/><path d="M630 340V170h130v170z" fill="#ffd23f"/><g fill="#fff" opacity=".85">${[60, 115, 212, 262, 350, 410, 512, 562, 652, 708].map(x => `<rect x="${x}" y="200" width="34" height="38" rx="5"/><rect x="${x}" y="262" width="34" height="38" rx="5"/>`).join('')}</g><path d="M0 334h800v116H0z" fill="#59617f"/><path d="M0 334h800v16H0z" fill="#c9cfe3"/><path d="M20 402h760" stroke="#fff" stroke-width="9" stroke-dasharray="60 40"/>`,
    forest: `<path fill="#bdeeff" d="M0 0h800v450H0z"/>${puff(600, 70, .8)}<path d="M0 250q200-70 400-30t400-20v250H0z" fill="#6cc06a"/>${[[60, 270, 1], [170, 240, .8], [300, 255, .9], [470, 235, .8], [600, 260, 1], [740, 245, .9]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-9" y="20" width="18" height="50" fill="#9a6238"/><path d="M0-150l62 90H-62z" fill="#3fa35b"/><path d="M0-100l72 100H-72z" fill="#35934f"/><path d="M0-50l82 90H-82z" fill="#2b8145"/></g>`).join('')}<path d="M0 330q220-50 430-12t370-16v148H0z" fill="#8ad76a"/>`,
    snow: `<path fill="#a9dcff" d="M0 0h800v450H0z"/><path d="M90 300L240 90l150 210zM380 300L560 60l190 240z" fill="#7fa8d6"/><path d="M240 90l46 64-46-14-44 12zM560 60l58 74-58-18-52 16z" fill="#fff"/><path d="M0 280q190-60 400-20t400-20v210H0z" fill="#e8f6ff"/><path d="M0 350q220-50 430-10t370-20v130H0z" fill="#fff"/><g fill="#fff">${[[60, 60], [160, 150], [330, 50], [450, 170], [690, 60], [760, 190], [40, 230]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g>`,
    sea: `<path fill="#2aa7e0" d="M0 0h800v450H0z"/><path fill="#56c4ef" d="M0 0h800v110q-60 30-130 0t-140 10-140-10-130 10-130-10T0 100z"/><path d="M0 370q180-40 400-10t400-10v100H0z" fill="#ffe2a0"/><g fill="none" stroke-width="16" stroke-linecap="round"><path d="M70 390q-30-50 0-100t0-90M110 394q24-46 0-90" stroke="#28b487"/><path d="M730 386q30-50 0-100t0-80" stroke="#28b487"/><path d="M640 390v-70m0 30l-34-34m34 20l30-34" stroke="#ff7d9c"/></g><g fill="#fff" opacity=".6"><circle cx="200" cy="180" r="10"/><circle cx="222" cy="140" r="6"/><circle cx="560" cy="200" r="9"/><circle cx="544" cy="160" r="5"/></g>`,
    castle: `<path fill="#c9b8ff" d="M0 0h800v450H0z"/>${puff(90, 80, .9)}${puff(610, 100, .9)}<path d="M0 290q160-80 330-20t470-30v210H0z" fill="#8fdc6c"/><g transform="translate(400 300)"><path d="M-130 20v-130h260V20z" fill="#ffd3e4"/><path d="M-170 20v-190h70V20zM100 20v-190h70V20zM-36 20v-220h72V20z" fill="#ffb3d1"/><path d="M-182-170l47-72 47 72zM88-170l47-72 47 72zM-50-200L0-286l50 86z" fill="#7c6cf0"/><path d="M-26 20v-44a26 26 0 0 1 52 0v44z" fill="#8a4b6d"/><g fill="#fff"><circle cx="-135" cy="-110" r="12"/><circle cx="135" cy="-110" r="12"/><circle cy="-140" r="14"/></g></g><path d="M0 350q220-60 430-10t370-20v130H0z" fill="#6cc95a"/>`,
    desert: `<path fill="#ffdf9e" d="M0 0h800v450H0z"/><circle cx="640" cy="90" r="50" fill="#fff3b0"/><path d="M130 290l120-150 120 150z" fill="#e9a95c"/><path d="M250 140l120 150h-70z" fill="#d08f45"/><path d="M0 280q200-60 410-10t390-30v210H0z" fill="#f7bf6a"/><path d="M0 350q220-50 430-10t370-20v130H0z" fill="#f0ab4c"/><g fill="none" stroke="#3fa35b" stroke-width="22" stroke-linecap="round"><path d="M560 300V190M560 260h-34v-30M560 240h34v-34"/></g>`,
    space: `<path fill="#241a5e" d="M0 0h800v450H0z"/><g fill="#fff">${[[50, 60], [150, 160], [250, 70], [330, 200], [430, 60], [520, 170], [740, 70], [690, 230], [90, 260], [600, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + i % 3}"/>`).join('')}</g><circle cx="640" cy="130" r="52" fill="#ff9f6b"/><path d="M560 160q90 20 170-66" fill="none" stroke="#ffe08a" stroke-width="12" stroke-linecap="round"/><circle cx="130" cy="110" r="30" fill="#6fd3ff"/><path d="M0 350q200-60 400-30t400-10v140H0z" fill="#b8a9e8"/><g fill="#9c8bd6"><ellipse cx="150" cy="400" rx="50" ry="13"/><ellipse cx="420" cy="380" rx="36" ry="10"/><ellipse cx="660" cy="410" rx="56" ry="14"/></g>`,
    kitchen: `<path fill="#ffe9b8" d="M0 0h800v330H0z"/><g fill="#fff" opacity=".6">${Array.from({ length: 24 }, (_, i) => `<rect x="${i % 8 * 100 + 4}" y="${110 + Math.floor(i / 8) * 70}" width="92" height="62" rx="6"/>`).join('')}</g><path d="M0 330h800v120H0z" fill="#36b3a0"/><path d="M0 316h800v26H0z" fill="#fff"/><g fill="#2b9b8a"><rect x="30" y="356" width="170" height="94" rx="10"/><rect x="220" y="356" width="170" height="94" rx="10"/><rect x="600" y="356" width="170" height="94" rx="10"/></g><rect x="410" y="336" width="170" height="114" rx="10" fill="#e9eef6"/><rect x="430" y="370" width="130" height="66" rx="10" fill="#46407a"/><path d="M440 316h110v-34q0-14-14-14h-82q-14 0-14 14z" fill="#f0263c"/><path d="M432 268h126" stroke="#a50a1b" stroke-width="10" stroke-linecap="round"/><path d="M60 60h230" stroke="#c98a4b" stroke-width="14" stroke-linecap="round"/><g><rect x="84" y="8" width="42" height="46" rx="8" fill="#ff8f6b"/><rect x="140" y="18" width="42" height="36" rx="8" fill="#7ccbff"/><rect x="198" y="4" width="42" height="50" rx="8" fill="#8fdc6c"/></g>`,
    classroom: `<path fill="#d3ecff" d="M0 0h800v340H0z"/><path d="M0 340h800v110H0z" fill="#e8b877"/><path d="M0 332h800v14H0z" fill="#fff"/><rect x="170" y="40" width="400" height="200" rx="14" fill="#c98a4b"/><rect x="186" y="56" width="368" height="168" rx="6" fill="#2f8a63"/><path d="M220 100q40-30 80 0t80 0M220 150h150M220 184h96" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><circle cx="490" cy="130" r="32" fill="none" stroke="#ffe14d" stroke-width="7"/><circle cx="690" cy="96" r="44" fill="#fff"/><path d="M690 96V68M690 96l20 12" stroke="#231a4a" stroke-width="7" stroke-linecap="round"/><g><rect x="28" y="70" width="104" height="16" rx="4" fill="#c98a4b"/><rect x="40" y="28" width="20" height="42" fill="#f0263c"/><rect x="62" y="22" width="18" height="48" fill="#ffd23f"/><rect x="82" y="34" width="22" height="36" fill="#7c6cf0"/></g><g fill="#fff3da"><rect x="60" y="370" width="200" height="22" rx="8"/><rect x="540" y="370" width="200" height="22" rx="8"/></g><path d="M80 392v58M240 392v58M560 392v58M720 392v58" stroke="#7a5230" stroke-width="12"/>`,
    playground: `<path fill="#a5e4ff" d="M0 0h800v450H0z"/>${puff(120, 80, .9)}${puff(600, 60, .8)}${hills('#b6e86f', '#74cf5c')}<g fill="none" stroke-linecap="round"><path d="M80 370l50-190 50 190M330 370l50-190 50 190M130 180h250" stroke="#7c6cf0" stroke-width="13"/><path d="M210 184v120M260 184v120" stroke="#fff" stroke-width="6"/><path d="M620 370V170M690 370V170" stroke="#f0263c" stroke-width="13"/><path d="M620 178q-70 40-90 120t-60 72" stroke="#ffd23f" stroke-width="30"/><path d="M622 230h66M622 280h66M622 330h66" stroke="#f0263c" stroke-width="9"/></g><path d="M196 304h78v14h-78z" fill="#f0263c"/><path d="M604 170l51-52 51 52z" fill="#36c2a8"/>`,
    sky: `<path fill="#7ccbff" d="M0 0h800v450H0z"/>${puff(90, 110, 1.2)}${puff(560, 90, 1)}${puff(330, 200, .8)}<path d="M0 390q60-50 130-20t130-10 150 10 140-10 130 10 120-10v100H0z" fill="#fff"/>`,
  };
  // items: [nội dung html, trái %, dưới %, rộng %]
  const scene = (name, items = [], cls = '') => `<div class="scene ${cls}"><svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[name]}</svg>${items.map(([html, x, y, w]) => `<div class="item" style="left:${x}%;bottom:${y}%;width:${w}%">${html}</div>`).join('')}</div>`;

  // Khung cảnh phía sau bài đang học. Lớp phủ sáng (style.css) giữ cho chữ và hình của bài luôn nổi hơn nền.
  const BACKDROP = { 'mon-an': 'kitchen', 'mon-ngon': 'kitchen', 'bua-an': 'kitchen', 'trai-cay': 'farm', 'truong-hoc': 'classroom', 'lop-hoc': 'classroom', 'chu-cai': 'classroom', 'do-choi': 'playground', 'the-thao': 'playground', 'vui-choi': 'playground', 'cu-dong': 'playground', 'viec-lam': 'playground', 'hoang-da': 'forest', 'trai-dat': 'forest', 'ngay-vui': 'castle' };
  const viewOf = (words, spare = 'meadow') => { const t = words?.find(w => w.topic)?.topic; return t ? BACKDROP[t.id] || t.scene : spare; };
  const ground = document.createElement('div');
  ground.id = 'ground';
  ground.setAttribute('aria-hidden', 'true');
  main.before(ground);
  function setView(name) {
    if (ground.dataset.view === name) return;
    ground.dataset.view = name;
    ground.innerHTML = `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice">${SCENES[name]}</svg>`;
  }

  // Hình cử động theo nghĩa của từ, chỉ khi từ được đọc lên rồi đứng yên.
  const motionOf = en => MOTION_OF.get(en) || '';
  const MOTION_OF = new Map(Object.entries(MOTIONS).flatMap(([m, list]) => list.split(', ').map(w => [w, m])));
  function enliven(el, en) {
    const m = motionOf(en) || 'nod';
    el.classList.remove(...[...el.classList].filter(c => c.startsWith('go-')));
    void el.offsetWidth;
    el.classList.add(`go-${m}`);
  }

  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .7}s;background:hsl(${i * 47 % 360} 90% 60%);rotate:${Math.random() * 360}deg"></i>`).join('');
    document.body.append(box);
    setTimeout(() => box.remove(), 3500);
  }

  /* Màn hình */
  let leave = null; // dọn dẹp của màn hình đang mở (đồng hồ, micro)
  function show(html, title, onLeave = null) {
    leave?.();
    leave = onLeave;
    hush();
    document.onkeydown = null;
    // Trong bài luyện và trò chơi mọi hình đều cần ngay, không tải chậm.
    main.innerHTML = html.includes('class="stage') ? html.replaceAll(' loading="lazy"', '') : html;
    document.title = title ? `${title} | Hà Phương English` : 'Hà Phương English';
    scrollTo(0, 0);
  }
  // Tải trước các gói âm thanh sắp dùng để lần chạm đầu tiên có tiếng ngay.
  const warmUnit = id => ['cau-hoi', id, id === 'chu-cai' ? '' : `bai-${id}`].forEach(name => { if (AUDIO_PACKS[name]) loadPack(name); });
  const warmSong = id => { fetch(`audio/hat-${id}.mp3?v=${AUDIO_VERSION}`).catch(() => {}); };
  const focusHead = () => { const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };

  // Hình hỏng thì hiện chữ thay thế, ảnh bìa video hỏng thì dùng hình của chủ đề.
  document.addEventListener('error', e => {
    const el = e.target;
    if (el.tagName !== 'IMG') return;
    if (el.dataset.spare) { el.src = el.dataset.spare; delete el.dataset.spare; el.classList.add('spare'); } else el.classList.add('broken');
  }, true);

  return {
    $, $$, main, esc, plain, shuffle, WORDS, byEn, TOPIC_WORDS, PICTURED, LETTERS, groupOf, UNITS, LESSON_LIST, LEVELS, SKILLS, BADGES,
    get saved() { return saved; }, get canSave() { return canSave; },
    save, reset, today, streak, met, knows, due, weak, isDone, stars, nextLesson, path, pathLessons, PATHS, level, dayLog, log, grade, track, doneCount, knownCount, reward, paintStats,
    speak, speakVi, sing, pauseSong, tube, hush, warm, warmUnit, warmSong, sfx, src, pic, icon, speaker, starRow, meter, WEAR, bip, scene, SCENES, BACKDROP, viewOf, setView, enliven, asker, mood, confetti, show, focusHead,
  };
})();
