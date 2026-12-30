(() => {
  'use strict';

  const KEY = 'english-progress';
  const GAPS = [1, 1, 3, 7, 14, 30]; // số ngày chờ ôn lại theo từng mức nhớ
  const main = document.getElementById('main');
  const $ = (sel, root = main) => root.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  const WORDS = LESSONS.flatMap((lesson, n) =>
    lesson.words.map(([en, ipa, vi, ex, exVi, order]) => ({ en, ipa, vi, ex, exVi, order: order !== 0, lesson, n })));
  const byLesson = lesson => WORDS.filter(w => w.lesson === lesson);

  /* Tiến độ */
  const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  let saved = load();
  let canSave = true;

  function load() {
    let s;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* trình duyệt chặn lưu trữ hoặc dữ liệu hỏng */ }
    if (!isObj(s)) s = {};
    return {
      done: isObj(s.done) ? s.done : {},     // id bài: điểm cao nhất (%)
      words: isObj(s.words) ? s.words : {},  // từ: [mức nhớ, ngày ôn tiếp]
      streak: Number(s.streak) || 0,
      last: Number(s.last) || 0,
    };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { canSave = false; }
    paintDue();
  }
  const streak = () => (saved.last >= today() - 1 ? saved.streak : 0);
  const learned = () => WORDS.filter(w => saved.words[w.en]);
  const due = () => learned().filter(w => saved.words[w.en][1] <= today());

  function markStudied() {
    if (saved.last === today()) return;
    saved.streak = streak() + 1;
    saved.last = today();
  }
  function grade(word, right) {
    const box = right ? Math.min((saved.words[word.en]?.[0] ?? 0) + 1, GAPS.length - 1) : 0;
    saved.words[word.en] = [box, today() + GAPS[box]];
  }
  function paintDue() {
    const n = due().length;
    const el = document.getElementById('due');
    el.textContent = n;
    el.hidden = !n;
  }

  /* Phát âm */
  const synth = window.speechSynthesis;
  let voice = null;
  function pickVoice() {
    const en = (synth?.getVoices() ?? []).filter(v => /^en/i.test(v.lang));
    voice = en.find(v => /^en[-_]US/i.test(v.lang) && v.default) || en.find(v => /^en[-_]US/i.test(v.lang)) || en[0] || null;
  }
  pickVoice();
  synth?.addEventListener?.('voiceschanged', pickVoice);
  function speak(text, rate = 0.9) {
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice?.lang || 'en-US';
    if (voice) u.voice = voice;
    u.rate = rate;
    synth.speak(u);
  }
  const speaker = (text, label = `Nghe: ${text}`) => synth
    ? `<button type="button" class="say-btn" data-say="${esc(text)}" aria-label="${esc(label)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.500zM13.500 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600z"/></svg></button>`
    : '<span></span>';

  /* Màn hình */
  function show(html, title) {
    synth?.cancel();
    document.onkeydown = null;
    main.innerHTML = html;
    document.title = title ? `${title} | Chuyến xe tiếng Anh` : 'Chuyến xe tiếng Anh';
    scrollTo(0, 0);
  }
  const focusHead = () => { const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };

  const bus = sign => `
  <svg viewBox="0 0 640 380" role="img" aria-label="Xe buýt hai tầng, biển ghi ${esc(sign)}">
    <g fill="var(--far)">
      <path d="M20 340V210h70v130zM470 340V170h60v170zM540 340V230h100v110zM300 340V150h70v190z"/>
      <path d="M112 340V104l22-52 22 52v236z"/>
      <path d="M452 190a92 92 0 1 1 184 0 92 92 0 0 1-184 0zm10 0a82 82 0 1 0 164 0 82 82 0 0 0-164 0z" fill-rule="evenodd"/>
    </g>
    <circle cx="134" cy="122" r="14" fill="var(--sky2)"/><path d="M134 113v9h7" stroke="var(--far)" stroke-width="3" fill="none"/>
    <path d="M-2000 340H2000v60H-2000z" fill="var(--road)"/>
    <ellipse cx="330" cy="352" rx="240" ry="9" fill="#000" opacity=".35"/>
    <path d="M100 108a26 26 0 0 1 26-26h404a26 26 0 0 1 26 26v222H100z" fill="var(--red)"/>
    <path d="M100 292h456v38H100zM520 82h10a26 26 0 0 1 26 26v222h-36z" fill="var(--red2)"/>
    <path d="M126 82h394v7H112a26 26 0 0 1 14-7z" fill="#ff5a5f"/>
    <g fill="var(--glass)">
      ${[122, 198, 274, 350, 426].map(x => `<rect x="${x}" y="108" width="66" height="54" rx="6"/>`).join('')}
      <rect x="502" y="108" width="44" height="54" rx="6"/>
      ${[188, 274, 350].map(x => `<rect x="${x}" y="222" width="66" height="58" rx="6"/>`).join('')}
      <rect x="502" y="222" width="44" height="58" rx="6"/>
    </g>
    <path d="M122 222h50v108h-50zM426 222h60v108h-60z" fill="var(--red2)"/>
    <path d="M128 228h17v96h-17zM149 228h17v96h-17zM432 228h22v96h-22zM458 228h22v96h-22z" fill="var(--glass)"/>
    <rect x="122" y="173" width="424" height="38" rx="6" fill="#0c1024"/>
    <text x="334" y="200" text-anchor="middle" fill="#fff" font-size="24" font-weight="800">${esc(sign)}</text>
    <rect x="540" y="296" width="18" height="14" rx="4" fill="#fff3c4"/>
    ${[230, 392].map(x => `<circle cx="${x}" cy="326" r="33" fill="#0c1024"/><circle cx="${x}" cy="326" r="15" fill="#c9d2e6"/><circle cx="${x}" cy="326" r="5" fill="#0c1024"/>`).join('')}
  </svg>`;

  function home() {
    const next = LESSONS.find(l => !(l.id in saved.done));
    const n = LESSONS.indexOf(next) + 1;
    const doneCount = LESSONS.filter(l => l.id in saved.done).length;
    const dueCount = due().length;
    show(`
      <div class="hero"><div>
        <div class="say">
          <h1>${next ? `Bến ${n}: ${next.title}` : 'Bạn đã đi hết tuyến!'}</h1>
          <p>${next ? '8 từ mới, một mẫu câu và một đoạn hội thoại. Khoảng 10 phút.' : 'Giữ từ vựng bằng cách ôn lại mỗi ngày.'}</p>
          <div class="row">
            ${next ? `<a class="btn" href="#bai-${next.id}">${doneCount ? 'Học tiếp' : 'Bắt đầu học'}</a>` : ''}
            ${dueCount || !next ? `<a class="btn ${next ? 'line' : ''}" ${next ? 'style="border-color:currentColor"' : ''} href="#on-tap">${dueCount ? `Ôn ${dueCount} từ đến hạn` : 'Ôn tập'}</a>` : ''}
          </div>
          <p class="stats"><span><b>${streak()}</b> ngày liên tiếp</span><span><b>${learned().length}</b>/${WORDS.length} từ đã học</span></p>
        </div>
        ${bus(next ? next.en : 'Well done!')}
      </div></div>
      <div class="page">
        <h2>Lộ trình ${LESSONS.length} bến</h2>
        <ol class="stops" style="--rows:${Math.ceil(LESSONS.length / 2)}">
          ${LESSONS.map((l, i) => {
            const done = l.id in saved.done;
            return `<li class="${done ? 'done' : l === next ? 'next' : ''}"><a href="#bai-${l.id}">
              <span class="dot" aria-hidden="true">${done ? '✓' : ''}</span>
              <span><strong>${i + 1}. ${l.title}</strong><span class="mute" lang="en">${l.en}</span></span>
              <span class="state ${l === next ? '' : 'mute'}">${done ? `Đúng ${Number(saved.done[l.id])}%` : l === next ? 'Bến tiếp theo' : ''}</span>
            </a></li>`;
          }).join('')}
        </ol>
        <div class="foot mute"><span>${canSave ? 'Tiến độ được lưu trên trình duyệt này.' : 'Trình duyệt đang chặn lưu trữ, tiến độ sẽ mất khi đóng trang.'}</span>
          ${learned().length ? '<button type="button" class="link" id="ask-reset">Xóa tiến độ</button>' : ''}</div>
      </div>`);
    $('#ask-reset')?.addEventListener('click', () => {
      const d = document.getElementById('reset');
      d.returnValue = '';
      d.showModal();
    });
  }

  document.getElementById('reset').addEventListener('close', e => {
    if (e.target.returnValue !== 'yes') return;
    try { localStorage.removeItem(KEY); } catch { /* không lưu được thì cũng không cần xóa */ }
    saved = load();
    paintDue();
    home();
    focusHead();
  });

  const wordRow = w => `<li>${speaker(w.en)}<div>
    <p><strong lang="en">${w.en}</strong> <span class="mute">${w.ipa}</span></p><p>${w.vi}</p>
    <p class="mute"><span lang="en">${w.ex}</span><br>${w.exVi}</p></div></li>`;

  function lessonPage(lesson) {
    show(`<div class="page lesson">
      <header><a href="#lo-trinh">Về lộ trình</a><h1>${lesson.title}</h1><p class="mute" lang="en">${lesson.en}</p>
        ${synth ? '' : '<p>Trình duyệt này không hỗ trợ đọc thành tiếng, nên bài sẽ không có phần nghe.</p>'}</header>
      <section><h2>Từ mới</h2><ul class="words">${byLesson(lesson).map(wordRow).join('')}</ul></section>
      <section>
        <div class="note"><h2 lang="${/[À-ỹ]/.test(lesson.note.title) ? 'vi' : 'en'}">${lesson.note.title}</h2><p>${lesson.note.body}</p></div>
        <h2>Hội thoại</h2>
        <ul class="talk">${lesson.talk.map(([who, en, vi]) =>
          `<li>${speaker(en)}<div><p><b>${who}:</b> <span lang="en">${en}</span></p><p class="mute">${vi}</p></div></li>`).join('')}</ul>
      </section>
      <div class="go"><button type="button" class="btn" id="start">Luyện tập</button></div>
    </div>`, lesson.title);
    $('#start').addEventListener('click', () => {
      const words = shuffle(byLesson(lesson));
      const orders = words.filter(w => w.order).slice(0, 4).map(w => ({ type: 'order', w }));
      quiz([...mix(words), ...orders], {
        exit: () => lessonPage(lesson),
        finish(wrong, percent) {
          words.forEach(w => grade(w, !wrong.has(w)));
          saved.done[lesson.id] = Math.max(Number(saved.done[lesson.id]) || 0, percent);
          const after = LESSONS[LESSONS.indexOf(lesson) + 1];
          return after ? { href: `#bai-${after.id}`, text: `Đến bến ${after.title}` } : { href: '#on-tap', text: 'Sang phần ôn tập' };
        },
      });
    });
  }

  function reviewPage() {
    const list = due();
    const known = learned();
    const n = Math.min(list.length || known.length, 15);
    show(`<div class="page narrow"><h1>Ôn tập</h1>
      ${!known.length ? '<p>Học xong bài đầu tiên thì từ của bài đó sẽ xuất hiện ở đây để ôn.</p><a class="btn" href="#lo-trinh">Chọn bài học</a>'
        : `<p>${list.length ? `Có ${list.length} từ đến hạn ôn hôm nay. Từ nào nhớ đúng sẽ lâu gặp lại hơn, từ nào sai sẽ quay lại vào ngày mai.`
          : 'Hôm nay không còn từ nào đến hạn. Bạn vẫn có thể ôn thêm, lịch ôn không thay đổi.'}</p>
          <button type="button" class="btn" id="start">${list.length ? 'Ôn' : 'Ôn thêm'} ${n} từ</button>`}
    </div>`, 'Ôn tập');
    $('#start')?.addEventListener('click', () => {
      const words = shuffle(list.length ? list : known).slice(0, n);
      quiz(mix(words), {
        exit: reviewPage,
        finish(wrong) {
          if (list.length) words.forEach(w => grade(w, !wrong.has(w)));
          return null;
        },
      });
    });
  }

  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  function vocabPage() {
    show(`<div class="page narrow"><h1>Từ vựng</h1>
      <label for="find">Tìm bằng tiếng Anh hoặc tiếng Việt, không cần gõ dấu</label>
      <input class="field" id="find" type="search" autocomplete="off">
      <p id="found" role="status" class="mute"></p><div id="list"></div></div>`, 'Từ vựng');
    const box = $('#find');
    const paint = () => {
      const q = plain(box.value.trim());
      const hits = WORDS.filter(w => plain(`${w.en} | ${w.vi}`).includes(q));
      $('#found').textContent = hits.length ? `${hits.length} từ` : 'Không có từ nào khớp. Thử từ khác nhé.';
      $('#list').innerHTML = LESSONS.map(l => {
        const some = hits.filter(w => w.lesson === l);
        return some.length ? `<section class="group"><h2>${l.title}</h2><ul class="words">${some.map(w => {
          const s = saved.words[w.en];
          return wordRow(w).replace('</li>', `<span class="mute">${!s ? '' : s[0] >= 3 ? 'Đã nhớ' : 'Đang học'}</span></li>`);
        }).join('')}</ul></section>` : '';
      }).join('');
    };
    box.addEventListener('input', paint);
    paint();
  }

  /* Luyện tập */
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const mix = words => {
    const types = ['meaning', voice ? 'listen' : 'meaning', 'word', 'fill'];
    return words.map((w, i) => ({ type: types[i % 4], w }));
  };
  const tidy = s => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim();
  const ASKS = {
    meaning: 'Từ này nghĩa là gì?',
    word: 'Từ này trong tiếng Anh là gì?',
    listen: 'Bạn nghe thấy từ nào?',
    fill: 'Điền từ còn thiếu',
    order: 'Xếp thành câu đúng',
  };

  function quiz(questions, { exit, finish }) {
    const queue = [...questions];
    const wrong = new Set();
    let at = 0;
    let missed = 0;

    function ask() {
      const q = queue[at];
      const { w, type } = q;
      let body;
      if (type === 'fill') {
        const spot = w.ex.toLowerCase().search(new RegExp(`\\b${w.en}\\b`));
        body = `<p class="ask" lang="en"><span>${w.ex.slice(0, spot)}<span aria-label="chỗ trống">_____</span>${w.ex.slice(spot + w.en.length)}</span></p>
          <p>${w.exVi}</p>
          <form><label for="answer">Bắt đầu bằng chữ “${w.en[0]}”, nghĩa là “${w.vi}”</label>
          <input class="field" id="answer" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
          <button class="btn">Kiểm tra</button></form>`;
      } else if (type === 'order') {
        body = `<p class="ask"><span>${w.exVi}</span></p>
          <div class="tiles line-up" role="group" aria-label="Câu của bạn" lang="en"></div>
          <div class="tiles bank" role="group" aria-label="Các từ để chọn" lang="en"></div>
          <div><button type="button" class="btn" id="check" disabled>Kiểm tra</button></div>`;
      } else {
        const toVi = type === 'meaning';
        const others = shuffle(byLesson(w.lesson).filter(o => o !== w)).slice(0, 3);
        const prompt = type === 'word' ? `<span>${w.vi}</span>`
          : type === 'listen' ? speaker(w.en, 'Nghe lại') + '<button type="button" class="btn line" id="slow">Nghe chậm</button>'
          : `<span lang="en">${w.en}</span>${speaker(w.en)}`;
        body = `<div class="ask">${prompt}</div><div class="opts" ${toVi ? '' : 'lang="en"'}>
          ${shuffle([w, ...others]).map((o, i) => `<button type="button" class="opt" data-right="${o === w ? 1 : ''}"><span aria-hidden="true">${i + 1}</span><span>${toVi ? o.vi : o.en}</span></button>`).join('')}</div>`;
      }
      show(`<div class="quiz"><div class="bar"><button type="button" class="link" id="exit">Thoát</button>
        <progress max="${queue.length}" value="${at}" aria-label="Tiến độ bài luyện"></progress><span class="mute">${at + 1}/${queue.length}</span></div>
        <h1>${ASKS[type]}</h1>${body}<div role="status" id="told"></div></div>`, 'Luyện tập');
      $('#exit').addEventListener('click', () => { exit(); focusHead(); });
      focusHead();
      if (type === 'fill') bindFill(w);
      else if (type === 'order') bindOrder(w);
      else bindChoice(w, type);
    }

    function bindChoice(w, type) {
      const opts = [...main.querySelectorAll('.opt')];
      const choose = b => {
        if (b.disabled) return;
        opts.forEach(o => { o.disabled = true; if (o.dataset.right) o.classList.add('ok'); });
        if (!b.dataset.right) b.classList.add('no');
        tell(!!b.dataset.right, w, `${w.en}: ${w.vi}`, w.en);
      };
      opts.forEach(b => b.addEventListener('click', () => choose(b)));
      document.onkeydown = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const b = opts[Number(e.key) - 1];
        if (b) choose(b);
      };
      if (type !== 'word') speak(w.en);
      $('#slow')?.addEventListener('click', () => speak(w.en, 0.5));
    }

    function bindFill(w) {
      const input = $('#answer');
      input.focus();
      $('form').addEventListener('submit', e => {
        e.preventDefault();
        if (!input.value.trim() || input.disabled) return;
        input.disabled = true;
        $('form .btn').hidden = true;
        tell(tidy(input.value) === tidy(w.en), w, w.ex, w.ex);
      });
    }

    function bindOrder(w) {
      const goal = tidy(w.ex);
      const parts = w.ex.replace(/[.!?]$/, '').split(' ');
      let mixed;
      do mixed = shuffle(parts); while (tidy(mixed.join(' ')) === goal);
      const line = $('.line-up');
      const bank = $('.bank');
      const check = $('#check');
      mixed.forEach(text => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tile';
        b.textContent = text;
        b.addEventListener('click', () => {
          (b.parentNode === bank ? line : bank).append(b);
          check.disabled = bank.children.length > 0;
          b.focus();
        });
        bank.append(b);
      });
      check.addEventListener('click', () => {
        main.querySelectorAll('.tile').forEach(b => { b.disabled = true; });
        check.hidden = true;
        tell(tidy([...line.children].map(b => b.textContent).join(' ')) === goal, w, w.ex, w.ex);
      });
    }

    function tell(right, w, answer, sound) {
      if (!right) {
        if (at < questions.length) missed++;
        wrong.add(w);
        queue.push(queue[at]);
      }
      const box = $('#told');
      box.innerHTML = `<div class="told ${right ? 'ok' : 'no'}"><strong>${right ? '✓ Đúng rồi' : '✗ Chưa đúng'}</strong>
        <p>${right ? '' : 'Đáp án: '}${esc(answer)}</p>${right ? '' : '<p class="mute">Câu này sẽ quay lại ở cuối bài.</p>'}
        <button type="button" class="btn" id="next">Tiếp tục</button></div>`;
      speak(sound);
      const next = $('#next');
      next.addEventListener('click', () => { at++; if (at < queue.length) ask(); else end(); });
      next.focus({ preventScroll: true });
      box.scrollIntoView({ block: 'nearest' });
    }

    function end() {
      const right = questions.length - missed;
      const percent = Math.round(right / questions.length * 100);
      const go = finish(wrong, percent);
      markStudied();
      save();
      show(`<div class="quiz end"><h1>${missed ? 'Xong bài rồi!' : 'Đúng hết, không sai câu nào!'}</h1>
        <p class="big">${right}/${questions.length}</p><p>câu đúng ngay lần đầu. Chuỗi học của bạn: ${streak()} ngày.</p>
        ${wrong.size ? `<h2>Từ cần xem lại</h2><ul class="words" style="width:100%">${[...wrong].map(wordRow).join('')}</ul>` : ''}
        <div class="row">${go ? `<a class="btn" href="${go.href}">${go.text}</a>` : ''}<a class="btn ${go ? 'line' : ''}" href="#lo-trinh">Về lộ trình</a></div></div>`, 'Kết quả');
      focusHead();
    }

    ask();
  }

  /* Điều hướng */
  main.addEventListener('click', e => {
    const b = e.target.closest('[data-say]');
    if (b) speak(b.dataset.say);
  });
  document.getElementById('skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });

  function route() {
    const hash = location.hash.slice(1);
    const lesson = LESSONS.find(l => `bai-${l.id}` === hash);
    if (lesson) lessonPage(lesson);
    else if (hash === 'on-tap') reviewPage();
    else if (hash === 'tu-vung') vocabPage();
    else home();
    const current = lesson || !['on-tap', 'tu-vung'].includes(hash) ? 'lo-trinh' : hash;
    document.querySelectorAll('nav a').forEach(a => {
      if (a.hash === `#${current}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    paintDue();
  }
  // Bấm lại mục đang mở khi đang luyện tập thì hash không đổi, nên phải tự vẽ lại.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.id !== 'skip' && a.hash === location.hash) { route(); focusHead(); }
  });
  addEventListener('hashchange', () => { route(); focusHead(); });
  route();
})();
