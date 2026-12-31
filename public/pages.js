// Các trang: trang chủ, chủ đề, bài học, video, truyện, trò chơi, ôn tập, từ vựng, phụ huynh.
const Pages = (() => {
  'use strict';

  const { $, $$, main, esc, plain, shuffle, pic, icon, speaker, starRow, meter, bip, scene, speak, show, focusHead, reward, WORDS, TOPIC_WORDS, LETTERS, UNITS, LESSON_LIST, LEVELS, SKILLS, BADGES, isDone, stars, knows, met, due } = App;
  const unitBy = id => UNITS.find(u => u.id === id);
  const href = u => (u.id === 'chu-cai' ? '#chu-cai' : `#the-${u.id}`);
  const doneIn = u => u.lessons.filter(isDone).length;
  const head = (title, about = '', img = '') => `<header class="head">${img ? pic(img) : ''}<div><h1>${title}</h1>${about ? `<p>${about}</p>` : ''}</div></header>`;
  const chips = (name, items, now) => items.map(([v, t]) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${v === now ? 'checked' : ''}><span>${t}</span></label>`).join('');
  const empty = (msg, link = '') => `<div class="empty">${bip('think', 'HMM?')}<p>${msg}</p>${link}</div>`;
  const lessonName = l => (l.unit.id === 'chu-cai' || l.talk ? l.title : `${l.unit.title}, ${l.title.toLowerCase()}`);
  const lessonPic = l => (l.letters ? l.letters[0].en : l.words[0].en);

  /* Trang chủ */
  const AGES = [
    [3, '3–4 tuổi', 'Toddler Explorer', 'teddy bear', 45, 'Nhìn, nghe, hát và chạm, không cần biết đọc'],
    [5, '5–6 tuổi', 'Little Learner', 'ui-abc', 205, 'Chữ cái, từ vựng, nói và trò chơi dễ'],
    [7, '7–8 tuổi', 'Young English Explorer', 'rocket', 265, 'Đọc, đánh vần, xếp câu và hội thoại'],
  ];
  // Cũng là lối ra của góc 3–4 tuổi, nên có thêm lựa chọn về trang chủ đầy đủ.
  function agePage() {
    const { saved } = App;
    const pick = (n, t, en, img, hue, about) => `<button type="button" data-age="${n}" style="--h:${hue}"${n === saved.age && (n || saved.all) ? ' aria-current="true"' : ''}>${pic(img)}<b>${t}</b><span lang="en">${en}</span><small>${about}</small></button>`;
    show(`<div class="page narrow ages-page"><div class="ages-head">${bip('cheer')}<div><h1>Bé mấy tuổi rồi?</h1><p>Ba mẹ chọn giúp bé nhé. Lúc nào cũng đổi lại được trong góc phụ huynh.</p></div></div>
      <div class="ages">${AGES.map(a => pick(...a)).join('')}${pick(0, 'Trang chủ đầy đủ', 'All lessons', 'ui-home', 150, 'Mọi bài học, trò chơi, video và truyện')}</div>${saved.age || saved.all ? '<p class="row"><a class="btn line small" href="#hoc">Lịch học của bé</a><a class="btn line small" href="#bao-cao">Báo cáo tuần</a><a class="btn line small" href="#dat-lich">Đặt lịch</a></p>' : ''}</div>`, 'Chọn tuổi');
    $$('[data-age]').forEach(b => b.addEventListener('click', () => { saved.age = Number(b.dataset.age); saved.all = !saved.age; App.save(); if (['', '#lo-trinh'].includes(location.hash)) home(); else location.hash = 'lo-trinh'; focusHead(); }));
  }

  const lock = () => { opened = false; }; // bé về góc của mình thì khóa lại cổng ba mẹ
  function switchPage() {
    if (opened) agePage();
    else gate(agePage, ...(App.saved.age === 3 ? ['Về trang chủ', 'Ba mẹ trả lời một phép tính để ra khỏi góc của bé.'] : ['Đổi tuổi', 'Ba mẹ trả lời một phép tính để đổi tuổi của bé.']));
  }

  function home() {
    const { saved } = App;
    if (saved.age === 3) { Tiny.open(''); return; }
    if (!saved.age && !saved.all && !App.doneCount() && !saved.xp && !Object.keys(saved.words).length) { agePage(); return; }
    const path = App.path();
    const next = App.nextLesson();
    const n = due().length;
    const day = App.dayLog();
    const fresh = !App.doneCount() && !saved.xp;
    const weakest = weakTopics()[0];
    const got = BADGES.filter(b => saved.badges[b.id]);
    const [hello, line, act, link] = Plan.hero() || [fresh ? 'Chào bé, mình là Hà Phương!' : day.xp >= saved.goal ? `${World.child(true)} giỏi quá, đủ điểm hôm nay rồi!` : World.hello(),
      next ? `Bài tiếp theo: <b>${lessonName(next)}</b>` : 'Bé đã học hết các bài. Mình cùng ôn lại nhé!', fresh ? 'Bắt đầu học' : next ? 'Học tiếp' : 'Ôn tập', next ? `#bai-${next.key}` : '#on-tap'];
    show(`<section class="hero">${scene('street')}<div class="hero-in">
        <div class="bubble"><h1>${hello}</h1>
          <p>${line}</p>
          <a class="btn big" href="${link}">${act}</a></div>${bip(day.xp >= saved.goal ? 'cheer' : 'happy')}</div></section>
      <div class="page">
      ${App.canSave ? '' : '<p class="warn">Trình duyệt đang chặn lưu dữ liệu nên tiến độ sẽ mất khi đóng trang. Ba mẹ thử tắt chế độ ẩn danh nhé.</p>'}
      ${World.doors()}
      <section class="today" aria-label="Hôm nay">
        <a class="goal" href="#hoc">${pic('ui-clock')}<div>${(([t, s]) => `<b>${t}</b><span>${s}</span>`)(Plan.homeCard())}</div></a>
        <div class="goal">${pic('ui-target')}<div><b>Mục tiêu hôm nay</b>${meter(day.xp, saved.goal, `${day.xp} trên ${saved.goal} điểm`)}<span>${day.xp}/${saved.goal} điểm</span></div></div>
        <a class="goal" href="#on-tap">${pic('ui-brain')}<div><b>${n ? `Ôn ${n} từ` : 'Ôn tập'}</b><span>${n ? 'Đến lúc ôn lại rồi' : 'Hôm nay chưa có từ cần ôn'}</span></div></a>
        ${weakest ? `<a class="goal" href="${href(weakest)}">${pic(weakest.cover)}<div><b>Luyện thêm ${weakest.title}</b><span>Chủ đề này bé hay nhầm</span></div></a>`
          : `<a class="goal" href="#truyen">${pic('ui-books')}<div><b>Đọc truyện cùng Hà Phương</b><span>Truyện tranh có giọng đọc</span></div></a>`}
        <a class="goal" href="#chon-tuoi">${pic('teddy bear')}<div>${saved.age ? `<b>Bé ${AGES.find(a => a[0] === saved.age)[1]}</b><span>Ba mẹ bấm để đổi tuổi</span>` : '<b>Bé mấy tuổi rồi?</b><span>Ba mẹ chọn tuổi để có lộ trình 3–4, 5–6 hoặc 7–8</span>'}</div></a>
      </section>
      <nav class="doors" aria-label="Khu vui học">${[['#tro-choi', 'ui-game', 'Trò chơi', 265], ['#video', 'ui-film', 'Video', 0], ['#truyen', 'read', 'Truyện tranh', 130], ['#tu-vung', 'ui-books', 'Từ vựng', 35]].map(([h, i, t, hue]) => `<a href="${h}" style="--h:${hue}">${pic(i)}<b>${t}</b></a>`).join('')}</nav>
      ${(path ? [[`${path.title}: <span lang="en">${path.name}</span>`, UNITS.filter(path.has), path.about], ['Chủ đề khác', UNITS.filter(u => !path.has(u)), 'Bé thích thì vẫn học được.']]
        : [1, 2, 3].map(lv => [LEVELS[lv], UNITS.filter(u => u.level === lv), ''])).map(([name, units, about]) => `<section><h2>${name}</h2>${about ? `<p class="under">${about}</p>` : ''}<ul class="units">${units.map(u => `<li><a class="unit ${next?.unit === u ? 'now' : ''}" href="${href(u)}" style="--h:${u.hue}">${next?.unit === u ? '<span class="flag">Học tiếp</span>' : ''}
          ${pic(u.cover)}<b>${u.title}</b><span lang="en">${u.en}</span>${meter(doneIn(u), u.lessons.length, `Xong ${doneIn(u)} trên ${u.lessons.length} bài`)}<small>${doneIn(u) === u.lessons.length ? '✓ Đã xong' : `${doneIn(u)}/${u.lessons.length} bài`}</small></a></li>`).join('')}</ul></section>`).join('')}
      <section><h2>Huy hiệu của bé <span class="mute">${got.length}/${BADGES.length}</span></h2><ul class="badges">${BADGES.map(b => `<li class="${saved.badges[b.id] ? 'got' : ''}">${pic(b.img)}<b>${b.title}</b><span>${b.about}</span>${saved.badges[b.id] ? '<span class="sr">Đã đạt</span>' : ''}</li>`).join('')}</ul></section>
      </div>`);
  }

  /* Chủ đề */
  const SPOTS = [[4, 46, 17], [23, 58, 15], [43, 47, 17], [64, 59, 15], [81, 45, 16], [10, 6, 19], [32, 8, 18], [54, 5, 19], [77, 7, 18]];
  function unitPage(u) {
    const words = TOPIC_WORDS.get(u.id);
    const next = u.lessons.find(l => !isDone(l));
    const items = words ? words.slice(0, 9).map((w, i) => [`<button type="button" class="hide" data-say="${esc(w.en)}" aria-label="Nghe ${esc(w.en)}">${pic(w.en)}<span lang="en">${w.en}</span></button>`, ...SPOTS[i]]) : null;
    const videos = VIDEOS.filter(v => v.topic === u.id);
    App.warmUnit(u.id);
    show(`<div class="page" style="--h:${u.hue}"><a class="back" href="#lo-trinh">Về trang chủ</a>
      ${head(u.title, `<span lang="en">${u.en}</span>`, u.cover)}
      ${items ? `<p>Chạm vào hình trong tranh để nghe tên nhé.</p>${scene(u.scene, items, 'tap')}` : ''}
      <h2>Bài học</h2><ol class="lessons">${u.lessons.map((l, i) => `<li><a href="#bai-${l.key}" class="${l === next ? 'now' : ''}">${pic(lessonPic(l))}<div><b>${l.talk || l.letters ? l.title : `Bài ${i + 1}`}</b>
        <span lang="en">${l.letters ? l.letters.map(x => x.letter).join(' ') : l.words.slice(0, 4).map(w => w.en).join(', ')}</span></div>${isDone(l) ? starRow(stars(l)) : `<span class="tag">${l === next ? 'Học bài này' : 'Chưa học'}</span>`}</a></li>`).join('')}</ol>
      ${u.id === 'chu-cai' ? `<h2>Cả bảng chữ cái</h2><p>Chạm vào chữ để nghe tên chữ, âm và từ ví dụ.</p><ul class="letters">${LETTERS.map((l, i) => `<li><button type="button" data-letter="${i}" style="--h:${i * 47 % 360}"><b lang="en">${l.letter}${l.letter.toLowerCase()}</b>${pic(l.en)}<span lang="en">${l.en}</span></button></li>`).join('')}</ul><h2>Chơi với chữ và âm</h2><ul class="games mini">${Play.GAMES.filter(g => ['ghep-am', 'chu-thieu'].includes(g.id)).map(g => gameTile(g)).join('')}</ul>` : ''}
      ${words ? `<h2>Thẻ từ</h2>${wordGrid(words)}<h2>Chơi với chủ đề này</h2><ul class="games mini">${Play.GAMES.filter(g => ['noi-hinh', 'nghe-chon', 'tim-hinh', 'lat-the', 'the-nhanh', 'lay-do', 'bien-mat', 'xay-cau', 'cau-do', 'khac-nhom', u.id === 'dong-vat' ? 'doan-thu' : 'chu-thieu'].includes(g.id) && (!g.only || g.only.includes(u.id))).map(g => gameTile(g, u.id)).join('')}</ul>` : ''}
      ${videos.length ? `<h2>Video</h2><ul class="videos">${videos.map(videoTile).join('')}</ul>` : ''}</div>`, u.title);
    $$('[data-letter]').forEach(b => b.addEventListener('click', async () => {
      const l = LETTERS[b.dataset.letter];
      await speak(l.letter) && await speak(`sound:${l.sound}`) && await speak(l.en);
    }));
  }
  const wordGrid = list => `<ul class="grid">${list.map(w => `<li><button type="button" data-word="${esc(w.en)}" style="--h:${w.topic?.hue ?? 175}">${pic(w.en)}<b lang="en">${w.en}</b><span>${w.vi}</span>${knows(w) ? '<i class="known" title="Đã thuộc">✓<span class="sr">Đã thuộc</span></i>' : ''}</button></li>`).join('')}</ul>`;

  function lessonPage(l) {
    const u = l.unit;
    const exit = () => lessonPage(l);
    App.warmUnit(l.talk ? l.talk.id : u.id);
    show(`<div class="page narrow" style="--h:${u.hue}"><a class="back" href="${href(u)}">${u.title}</a>
      ${head(lessonName(l), l.talk ? `<span lang="en">${l.talk.en}</span>` : `Hôm nay bé học ${l.letters ? `${l.letters.length} chữ cái` : `${l.words.length} từ`} cùng Hà Phương.`, lessonPic(l))}
      ${isDone(l) ? `<p>${starRow(stars(l))} Điểm cao nhất: ${l.key in App.saved.done ? App.saved.done[l.key] : 0}%</p>` : ''}
      <div class="row start"><button type="button" class="btn big" id="start">Bắt đầu</button><button type="button" class="btn line" id="direct">Luyện tập luôn</button></div>
      ${l.letters ? `<div class="related">${l.letters.map(x => `<button type="button" data-say="${x.letter}">${pic(x.en)}<span lang="en">${x.letter}${x.letter.toLowerCase()}</span></button>`).join('')}</div>` : wordGrid(l.words)}
      ${l.talk ? `<h2>Hội thoại</h2><p><button type="button" class="btn" id="act">Đóng vai cùng Hà Phương</button></p><ul class="talk">${l.talk.talk.map(([who, en, vi], i) => `<li class="${who === l.talk.talk[0][0] ? '' : 'other'}">${Play.face(who)}<div><b>${who}</b><p>${speaker(en)}<span lang="en">${en}</span></p><p class="mute">${vi}</p></div></li>`).join('')}</ul>
        <div class="note"><h2>${l.talk.note.title}</h2><p>${l.talk.note.body}</p></div>` : ''}</div>`, lessonName(l));
    $('#start').addEventListener('click', () => Play.startLesson(l, exit));
    $('#direct').addEventListener('click', () => Play.startLesson(l, exit, true));
    $('#act')?.addEventListener('click', () => Play.actOut(l.talk, exit));
  }

  /* Trò chơi */
  const picks = { topic: '' };
  const best = (g, topic) => App.saved.best[topic ? `${g.id}.${topic}` : g.id];
  const gameTile = (g, topic = '') => `<li><a class="game" href="#choi-${g.id}${topic ? `.${topic}` : ''}" style="--h:${g.hue}">${pic(g.img)}<b>${g.title}</b><span>${g.about}</span><small>${best(g, topic) ? `Kỷ lục ${best(g, topic)} điểm` : 'Chưa chơi'}</small></a></li>`;
  function gamesPage() {
    show(`<div class="page">${head('Trò chơi', 'Chọn chủ đề rồi chọn trò bé thích. Từ nào nhầm sẽ được đưa vào phần ôn tập.', 'ui-game')}
      <form class="chips topics" aria-label="Chủ đề">${chips('topic', [['', `${pic('ui-star')}Tất cả`], ...TOPICS.map(t => [t.id, pic(t.cover) + t.title])], picks.topic)}</form><p role="status" id="told" class="sr"></p><div id="list"></div></div>`, 'Trò chơi');
    const fit = App.path()?.games;
    const grid = list => `<ul class="games">${list.map(g => gameTile(g, picks.topic)).join('')}</ul>`;
    const banner = t => {
      const words = TOPIC_WORDS.get(t.id);
      return `<section class="chosen" style="--h:${t.hue}"><h2>${pic(t.cover)}<span>Đang chơi: ${t.title}</span></h2><p>Mọi trò bên dưới dùng ${words.length} từ này. Chạm vào hình để nghe.</p>
        <div class="strip">${words.map(w => `<button type="button" data-say="${esc(w.en)}">${pic(w.en)}<span lang="en">${w.en}</span></button>`).join('')}</div></section>`;
    };
    const paint = () => {
      const topic = TOPICS.find(t => t.id === picks.topic);
      const games = Play.GAMES.filter(g => !g.only || g.only.includes(picks.topic));
      if (topic) App.warmUnit(topic.id);
      $('#list').innerHTML = (topic ? banner(topic) : '') + (fit ? `<section><h2>Hợp với tuổi của bé</h2>${grid(games.filter(g => fit.includes(g.id)))}</section><section><h2>Trò khác</h2>${grid(games.filter(g => !fit.includes(g.id)))}</section>` : grid(games));
      return `${topic ? topic.title : 'Tất cả chủ đề'}: ${games.length} trò`;
    };
    $('form').addEventListener('change', e => { picks.topic = e.target.value; $('#told').textContent = paint(); });
    paint();
    const row = $('.topics');
    row.scrollLeft = $('input:checked').parentElement.offsetLeft - row.offsetLeft - 16;
  }
  function gamePage(rest) {
    const [id, topic] = rest.split('.');
    if (!Play.GAMES.some(g => g.id === id)) return gamesPage();
    return Play.startGame(id, TOPIC_WORDS.has(topic) ? topic : '', () => { location.hash = TOPIC_WORDS.has(topic) && !picks.topic ? `the-${topic}` : 'tro-choi'; });
  }

  /* Video */
  const topicName = id => unitBy(id)?.title ?? '';
  const videoTile = ({ id, title, channel, time, topic, level: lv, kind, about }) => `<li><a class="video" href="#xem-${id}"><span class="thumb"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" data-spare="${App.src(unitBy(topic)?.cover ?? 'ui-film')}" alt="" width="320" height="180" loading="lazy" decoding="async"><i>${time}</i>${App.saved.videos[id] ? '<em>✓ Đã xem</em>' : ''}</span>
    <b lang="en">${esc(title)}</b><span>${about}</span><small>${esc(channel)} · ${VIDEO_KINDS[kind]} · Cấp ${lv}</small></a></li>`;
  const film = { kind: '', topic: '', level: '' };
  function videosPage() {
    show(`<div class="page">${head('Video', 'Hát, xem hoạt hình và nói theo. Video chỉ chạy khi bé bấm nút phát.', 'ui-film')}
      <form class="filters"><div class="chips" role="group" aria-label="Loại video">${chips('kind', [['', 'Tất cả'], ...Object.entries(VIDEO_KINDS)], film.kind)}</div>
      <label>Chủ đề <select name="topic"><option value="">Mọi chủ đề</option>${UNITS.filter(u => VIDEOS.some(v => v.topic === u.id)).map(u => `<option value="${u.id}" ${film.topic === u.id ? 'selected' : ''}>${u.title}</option>`).join('')}</select></label>
      <label>Cấp <select name="level"><option value="">Mọi cấp</option>${[1, 2, 3].map(n => `<option value="${n}" ${film.level === String(n) ? 'selected' : ''}>${LEVELS[n]}</option>`).join('')}</select></label></form>
      <p role="status" class="mute" id="found"></p><div id="list"></div></div>`, 'Video');
    const paint = () => {
      const hits = VIDEOS.filter(v => (!film.kind || v.kind === film.kind) && (!film.topic || v.topic === film.topic) && (!film.level || v.level === Number(film.level)));
      $('#found').textContent = `${hits.length} video`;
      $('#list').innerHTML = hits.length ? UNITS.filter(u => hits.some(v => v.topic === u.id)).map(u => `<section><h2>${u.title}</h2><ul class="videos">${hits.filter(v => v.topic === u.id).map(videoTile).join('')}</ul></section>`).join('') : empty('Chưa có video nào khớp. Bé thử chọn chủ đề khác nhé.');
    };
    $('form').addEventListener('change', e => { film[e.target.name] = e.target.value; paint(); });
    paint();
  }
  function videoPage(v) {
    const { id, title, channel, time, topic, level: lv, kind, about } = v;
    const u = unitBy(topic);
    const more = [...VIDEOS.filter(o => o !== v && o.topic === topic), ...VIDEOS.filter(o => o.topic !== topic && o.kind === kind && o.level === lv)].slice(0, 4);
    const seen = !!App.saved.videos[id];
    show(`<div class="page narrow"><a class="back" href="#video">Tất cả video</a><h1 lang="en">${esc(title)}</h1><p>${about}</p>
      <div class="player"></div>
      <p class="mute">${esc(channel)} · ${VIDEO_KINDS[kind]} · ${LEVELS[lv]} · ${time}</p>
      <div class="row"><button type="button" class="btn" id="seen" ${seen ? 'disabled' : ''}>${seen ? '✓ Bé đã xem' : 'Bé xem xong rồi'}</button>${u ? `<a class="btn line" href="${href(u)}">Học ${u.title}</a>` : ''}</div>
      <p role="status" id="told"></p>${more.length ? `<h2>Xem tiếp</h2><ul class="videos">${more.map(videoTile).join('')}</ul>` : ''}</div>`, title);
    const player = $('.player');
    const start = () => App.tube(player, id, title, () => {
      player.innerHTML = `<div>${bip('cheer', 'BYE!')}<button type="button" class="btn">Xem lại</button></div>`;
      player.querySelector('button').addEventListener('click', start);
    });
    start();
    $('#seen').addEventListener('click', e => {
      App.saved.videos[id] = App.today();
      const got = reward(5);
      e.target.disabled = true;
      e.target.textContent = '✓ Bé đã xem';
      $('#told').innerHTML = `Bé được cộng 5 điểm!${got.map(b => ` Huy hiệu mới: ${b.title}.`).join('')}`;
      App.sfx.win();
    });
  }

  /* Truyện tranh */
  // Truyện hợp tuổi đứng trước.
  const storyList = () => { const { age } = App.saved; return age === 7 ? [...STORIES].sort((a, b) => b.level - a.level) : [...STORIES].sort((a, b) => a.level - b.level); };
  const storyScene = page => scene(page[0], page[3].map(([img, x, y, w, flip]) => [pic(img, '', flip ? 'mirror' : ''), x, y, w]));
  function storiesPage() {
    show(`<div class="page">${head('Truyện tranh', 'Nghe Hà Phương đọc, xem tranh rồi trả lời câu hỏi.', 'read')}
      <ul class="stories">${storyList().map(s => `<li><a href="#truyen-${s.id}" style="--h:${s.hue}">${storyScene(s.pages[0])}<b>${s.title}</b><span lang="en">${s.en}</span><small>${LEVELS[s.level]}, ${s.pages.length} trang</small>${App.saved.stories[s.id] ? starRow(App.saved.stories[s.id] >= 90 ? 3 : App.saved.stories[s.id] >= 70 ? 2 : 1) : ''}</a></li>`).join('')}</ul></div>`, 'Truyện tranh');
  }
  function storyPage(s, course = null) {
    App.warm(s.pages[0][1]);
    s.pages.forEach(p => p[3].forEach(([img]) => { new Image().src = App.src(img); }));
    let at = 0;
    const exit = course?.exit || (() => { if (location.hash === '#truyen') storiesPage(); else location.hash = 'truyen'; });
    const ask = () => Play.quiz(s.ask.map(([q, vi, right, others]) => ({ type: 'story', ask: q, vi, right, others })), {
      exit, retry: true,
      finish({ percent, right }) {
        App.saved.stories[s.id] = Math.max(App.saved.stories[s.id] || 0, percent, 1);
        if (course) return { xp: 8 + right, ...course.after() };
        const list = storyList();
        const next = list[(list.indexOf(s) + 1) % list.length];
        return { xp: 8 + right, next: { href: `#truyen-${next.id}`, text: `Đọc “${next.title}”` } };
      },
    });
    function paint() {
      const p = s.pages[at];
      const last = at === s.pages.length - 1;
      show(`<div class="stage story"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button>${meter(at + 1, s.pages.length, `Trang ${at + 1} trên ${s.pages.length}`)}<span class="mute">${at + 1}/${s.pages.length}</span></div>
        <h1 class="sr">${s.title}</h1>${storyScene(p)}
        <div class="line">${speaker(p[1], 'Nghe lại')}${speaker(p[1], 'Nghe chậm', true)}<p lang="en">${p[1]}</p></div><details><summary>Xem nghĩa tiếng Việt</summary><p>${p[2]}</p></details>
        <div class="row foot">${at ? '<button type="button" class="btn line" id="back">Trang trước</button>' : ''}<button type="button" class="btn" id="next">${last ? 'Trả lời câu hỏi' : 'Trang sau'}</button></div></div>`, s.title);
      $('#exit').addEventListener('click', exit);
      $('#back')?.addEventListener('click', () => { at--; paint(); });
      $('#next').addEventListener('click', () => { if (last) ask(); else { at++; paint(); } });
      $('#next').focus({ preventScroll: true });
      speak(p[1]);
    }
    paint();
  }

  /* Ôn tập */
  function reviewPage() {
    const list = due();
    const known = WORDS.filter(met);
    const weak = App.weak();
    const pool = list.length ? [...weak.filter(w => list.includes(w)), ...list.filter(w => !weak.includes(w))] : known;
    const n = Math.min(pool.length, 12);
    show(`<div class="page narrow">${head('Ôn tập', '', 'ui-brain')}
      ${!known.length ? empty('Chưa có từ nào để ôn. Bé học xong bài đầu tiên thì từ sẽ xuất hiện ở đây.', '<a class="btn" href="#lo-trinh">Chọn bài học</a>')
        : `<p>${list.length ? `Hôm nay có ${list.length} từ cần ôn. Nhớ đúng thì lâu mới gặp lại, sai thì mai gặp lại ngay.` : 'Hôm nay không còn từ nào đến hạn. Bé vẫn có thể ôn thêm cho nhớ lâu.'}</p>
          <button type="button" class="btn big" id="start">${list.length ? 'Ôn' : 'Ôn thêm'} ${n} từ</button>
          ${weak.length ? `<h2>Từ bé hay nhầm</h2>${wordGrid(weak.slice(0, 12))}` : ''}`}</div>`, 'Ôn tập');
    $('#start')?.addEventListener('click', () => Play.startReview((list.length ? pool : shuffle(pool)).slice(0, n), !!list.length, reviewPage));
  }

  /* Từ vựng */
  const look = { q: '', group: '', state: '' };
  function vocabPage() {
    show(`<div class="page">${head('Thư viện từ vựng', `${WORDS.length} từ có hình, giọng đọc và câu ví dụ.`, 'ui-books')}
      <form class="filters"><label class="grow">Tìm từ, không cần gõ dấu <input class="field" name="q" type="search" autocomplete="off" value="${esc(look.q)}"></label>
      <label>Nhóm <select name="group"><option value="">Mọi nhóm</option>${[...TOPICS, ...LESSONS].map(g => `<option value="${g.id}" ${look.group === g.id ? 'selected' : ''}>${g.title}${g.words && LESSONS.includes(g) ? ' (hội thoại)' : ''}</option>`).join('')}</select></label>
      <div class="chips" role="group" aria-label="Trạng thái">${chips('state', [['', 'Tất cả'], ['yes', 'Đã thuộc'], ['no', 'Chưa thuộc'], ['fav', 'Yêu thích']], look.state)}</div></form>
      <p role="status" class="mute" id="found"></p><div id="list"></div></div>`, 'Từ vựng');
    const paint = () => {
      const q = plain(look.q.trim());
      const from = look.group && (TOPIC_WORDS.get(look.group) || WORDS.filter(w => w.talk?.id === look.group));
      const hits = (from || WORDS).filter(w => plain(`${w.en} | ${w.vi}`).includes(q)
        && (!look.state || (look.state === 'fav' ? App.saved.fav[w.en] : knows(w) === (look.state === 'yes'))));
      $('#found').textContent = `${hits.length} từ`;
      $('#list').innerHTML = hits.length ? wordGrid(hits) : empty(look.state === 'fav' && !q ? 'Chưa có từ yêu thích. Mở một từ rồi chạm vào trái tim nhé.' : look.state === 'yes' && !q ? 'Chưa có từ nào đã thuộc ở đây. Mình học một bài nhé!' : 'Không tìm thấy từ nào. Bé thử từ khác nhé.');
    };
    $('form').addEventListener('input', e => { look[e.target.name] = e.target.value; paint(); });
    $('form').addEventListener('submit', e => e.preventDefault());
    $('form').addEventListener('refresh', paint);
    paint();
  }

  /* Phụ huynh */
  const rate = ([r, t]) => Math.round(r / t * 100);
  const topicRates = () => UNITS.filter(u => App.saved.topic[u.id]?.[1] >= 5).map(u => ({ u, p: rate(App.saved.topic[u.id]) })).sort((a, b) => a.p - b.p);
  const weakTopics = () => topicRates().filter(t => t.p < 75).map(t => t.u);
  let opened = false; // cổng phụ huynh chỉ hỏi một lần mỗi lần mở trang
  function parentPage() {
    if (!opened) return gate(parentPage, 'Góc phụ huynh', 'Khu này dành cho ba mẹ. Mời ba mẹ trả lời một phép tính.');
    const { saved } = App;
    const now = App.today();
    const week = Array.from({ length: 7 }, (_, i) => { const n = now - 6 + i; return { n, d: new Date(n * 864e5), ...App.dayLog(n) }; });
    const mins = s => Math.round(s / 60);
    const sum = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => App.dayLog(from + i)).reduce((a, d) => ({ sec: a.sec + d.sec, lessons: a.lessons + d.lessons, words: a.words + d.words }), { sec: 0, lessons: 0, words: 0 });
    const cur = sum(now - 6, now);
    const prev = sum(now - 13, now - 7);
    const top = Math.max(10, ...week.map(d => mins(d.sec)));
    const dow = d => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getUTCDay()];
    const date = d => `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
    const rates = topicRates();
    const good = rates.filter(t => t.p >= 85).reverse().slice(0, 4);
    const bad = rates.filter(t => t.p < 75).slice(0, 4);
    const weak = App.weak().slice(0, 12);
    const list = (items, none) => (items.length ? `<ul class="rates">${items.map(({ u, p }) => `<li><a href="${href(u)}">${pic(u.cover)}${u.title}</a><span>đúng ${p}%</span></li>`).join('')}</ul>` : `<p class="mute">${none}</p>`);
    const done = LESSON_LIST.filter(isDone);
    show(`<div class="page parent">${head('Góc phụ huynh', 'Tiến độ lưu trên trình duyệt này của máy này. Tên ở nhà để Hà Phương gọi bé là tùy thích và cũng chỉ nằm ở đây, app không gửi đi đâu.')}
      <dl class="tiles-row">${[['Bài đã học', `${done.length}/${LESSON_LIST.length}`], ['Từ đã thuộc', `${App.knownCount()}/${WORDS.length}`], ['Học hôm nay', `${mins(App.dayLog().sec)} phút`], ['Chuỗi ngày học', `${App.streak()} ngày`]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${Plan.parentPanel()}
      <section class="panel"><h2>Thời gian học 7 ngày qua</h2>
        <p>Tổng ${mins(cur.sec)} phút, ${cur.lessons} lượt học bài, ${cur.words} từ mới thuộc. 7 ngày trước đó: ${mins(prev.sec)} phút.</p>
        <div class="chart" role="img" aria-label="Số phút học mỗi ngày: ${week.map(d => `${dow(d.d)} ${mins(d.sec)}`).join(', ')}">${week.map(d => `<div class="col" tabindex="0" data-tip="${dow(d.d)} ${date(d.d)}: ${mins(d.sec)} phút, ${d.xp} điểm"><b>${mins(d.sec) || ''}</b><i style="height:${mins(d.sec) / top * 100}%"></i><span>${d.n === now ? 'Nay' : dow(d.d)}</span></div>`).join('')}</div>
        <details><summary>Xem dạng bảng</summary><table><thead><tr><th>Ngày</th><th>Phút</th><th>Điểm</th><th>Lượt bài</th><th>Từ mới thuộc</th></tr></thead><tbody>${week.map(d => `<tr><th>${dow(d.d)} ${date(d.d)}</th><td>${mins(d.sec)}</td><td>${d.xp}</td><td>${d.lessons}</td><td>${d.words}</td></tr>`).join('')}</tbody></table></details></section>
      <div class="cols"><section class="panel"><h2>Điểm mạnh</h2>${list(good, 'Cần thêm vài lượt luyện tập để đánh giá.')}</section>
        <section class="panel"><h2>Cần luyện thêm</h2>${list(bad, rates.length ? 'Chưa có chủ đề nào dưới 75%.' : 'Cần thêm vài lượt luyện tập để đánh giá.')}</section></div>
      <section class="panel"><h2>Kỹ năng</h2><ul class="skills">${Object.entries(SKILLS).map(([k, t]) => { const s = saved.skill[k]; return `<li><span>${t}</span>${meter(s ? rate(s) : 0, 100, s ? `${t}: đúng ${rate(s)}%` : `${t}: chưa có dữ liệu`)}<b>${s ? `${rate(s)}%` : 'Chưa có'}</b><small class="mute">${s ? `${s[0]}/${s[1]} câu` : ''}</small></li>`; }).join('')}</ul></section>
      ${weak.length ? `<section class="panel"><h2>Từ bé hay nhầm</h2><p>${weak.map(w => `<button type="button" class="link" data-word="${esc(w.en)}"><span lang="en">${w.en}</span> (${w.vi})</button>`).join(', ')}</p></section>` : ''}
      <section class="panel"><h2>Tiến độ từng chủ đề</h2><div class="scroll"><table><thead><tr><th>Chủ đề</th><th>Bài đã học</th><th>Sao</th><th>Từ đã thuộc</th></tr></thead><tbody>${UNITS.map(u => { const ws = u.lessons.flatMap(l => l.words || []); return `<tr><th><a href="${href(u)}">${u.title}</a></th><td>${doneIn(u)}/${u.lessons.length}</td><td>${u.lessons.reduce((n, l) => n + stars(l), 0)}/${u.lessons.length * 3}</td><td>${ws.length ? `${ws.filter(knows).length}/${ws.length}` : ''}</td></tr>`; }).join('')}</tbody></table></div></section>
      ${saved.age === 3 || Object.keys(saved.tiny.done).length ? `<section class="panel"><h2>Góc bé 3–4 tuổi</h2><p>Đã nhận ${saved.tiny.stickers.length}/${Tiny.STICKERS.length} hình dán. Góc này không chấm điểm, chỉ ghi bé đã chơi gì.</p>
        <div class="scroll"><table><thead><tr><th>Chủ đề</th><th>Trò đã thử</th><th>Tổng lượt chơi</th></tr></thead><tbody>${TODDLER.map(u => { const n = u.acts.map(a => Number(saved.tiny.done[`${u.id}.${a}`]) || 0); return `<tr><th>${u.title}</th><td>${n.filter(Boolean).length}/${n.length}</td><td>${n.reduce((a, b) => a + b, 0)}</td></tr>`; }).join('')}</tbody></table></div></section>` : ''}
      <form class="panel" id="settings"><h2>Cài đặt</h2>
        <fieldset><legend>Tuổi của bé</legend><div class="chips">${chips('age', [...AGES.map(([n, t, en]) => [String(n), `${t}, ${en}`]), ['0', 'Tất cả bài học']], String(saved.age))}</div><p class="mute">Trang chủ, bài gợi ý và trò chơi sẽ đổi theo tuổi. Tiến độ đã có vẫn giữ nguyên.</p></fieldset>
        <label for="called">Hà Phương gọi bé là</label><input class="field" id="called" name="called" maxlength="20" autocomplete="off" placeholder="Tên ở nhà, không bắt buộc" value="${esc(World.data().name)}">
        <fieldset><legend>Mục tiêu mỗi ngày</legend><div class="chips">${chips('goal', [['15', '15 điểm, nhẹ nhàng'], ['30', '30 điểm, vừa sức'], ['50', '50 điểm, chăm chỉ'], ['80', '80 điểm, siêu tốc']], String(saved.goal))}</div><p class="mute">Một bài học được khoảng 10 đến 20 điểm.</p></fieldset>
        <label class="check"><input type="checkbox" name="fx" ${saved.mute ? '' : 'checked'}> Tiếng hiệu ứng khi trả lời</label>
        <label class="check"><input type="checkbox" name="mic" ${saved.mic ? 'checked' : ''}> Thu giọng bé ở nút “Bé nhắc lại” để bé nghe lại. Bản thu chỉ nằm trong máy và bị xóa ngay sau khi phát.</label>
        <label class="check"><input type="checkbox" name="tube" ${saved.tinyVideo ? 'checked' : ''}> Cho xem bài hát trên YouTube trong góc 3–4 tuổi. YouTube có thể chèn quảng cáo mà app không tắt được, ba mẹ nên ngồi xem cùng bé.</label>
        <p role="status" id="told"></p></form>
      <section class="panel"><h2>Nguồn hình, giọng đọc và video</h2><p>Phần lớn hình minh họa: Fluent Emoji của Microsoft, giấy phép MIT. Màu sắc, hình khối, số, phong cảnh và nhân vật Hà Phương là hình vẽ riêng. Giọng Anh và bài hát do máy tạo bằng Kokoro-82M (Apache 2.0) trên nhạc đồng dao đã hết bản quyền. Giọng Việt: Piper, dữ liệu VAIS-1000 (CC BY 4.0). Tiếng con vật: OpenGameArt và Freesound (CC0). Phông chữ Baloo 2 (SIL OFL). Video thuộc về từng kênh và phát qua YouTube; khi bấm xem, YouTube nhận được địa chỉ mạng của máy. <a href="licenses.txt">Xem đầy đủ giấy phép</a>.</p></section>
      <button type="button" class="btn line danger" id="wipe">Xóa toàn bộ tiến độ</button></div>`, 'Góc phụ huynh');
    if (!saved.age) $('#settings').scrollIntoView(); // ba mẹ tới đây để chọn tuổi
    $('#settings').addEventListener('change', e => {
      const f = e.currentTarget.elements;
      saved.goal = Number(f.goal.value) || saved.goal;
      World.data().name = f.called.value.trim().slice(0, 20);
      saved.mute = !f.fx.checked;
      saved.mic = f.mic.checked;
      saved.age = Number(f.age.value) || 0;
      saved.all = !saved.age;
      saved.tinyVideo = f.tube.checked;
      App.save();
      $('#told').textContent = 'Đã lưu.';
    });
    $('#wipe').addEventListener('click', () => { document.getElementById('reset').returnValue = ''; document.getElementById('reset').showModal(); });
  }
  const guard = (then, title, text) => { if (opened) then(); else gate(then, title, text); };
  // Bé 3–4 tuổi đang ở cổng thì giấu thanh điều hướng, chỉ có đường quay lại góc của bé.
  function gate(then, title, text) {
    const tiny = App.saved.age === 3;
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 6 + Math.floor(Math.random() * 4);
    show(`<div class="page narrow${tiny ? ' locked' : ''}">${head(title, text)}
      <form><label for="sum">${a} × ${b} bằng bao nhiêu?</label><input class="field" id="sum" inputmode="numeric" autocomplete="off"><button class="btn">Mở</button><p role="status" id="told"></p></form>${tiny ? '<p><a href="#be">Quay lại góc của bé</a></p>' : ''}</div>`, title);
    $('form').addEventListener('submit', e => {
      e.preventDefault();
      if (Number($('#sum').value) === a * b) { opened = true; then(); focusHead(); } else { $('#told').textContent = 'Chưa đúng, ba mẹ thử lại nhé.'; $('#sum').select(); }
    });
  }

  /* Thẻ từ mở nổi trên mọi trang */
  const dialog = document.getElementById('word');
  function openWord(w) {
    dialog.innerHTML = `<button type="button" class="close" aria-label="Đóng">✕</button>${Play.card(w, { related: true })}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    speak(w.en);
  }

  return { head, wordGrid, guard, home, unitPage, lessonPage, gamesPage, gamePage, videosPage, videoPage, storiesPage, storyPage, reviewPage, vocabPage, parentPage, switchPage, lock, openWord, unitBy };
})();
