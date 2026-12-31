// Thẻ từ, bài luyện và 15 trò chơi.
const Play = (() => {
  'use strict';

  const { $, $$, main, esc, shuffle, pic, icon, speaker, starRow, meter, bip, scene, speak, sfx, show, focusHead, reward, grade, track, knows, groupOf, UNITS, TOPIC_WORDS, PICTURED, LETTERS } = App;
  const unitOf = w => w.topic?.id || UNITS.find(u => u.lessons.some(l => l.talk === w.talk))?.id;
  const has = (text, word) => new RegExp(`\\b${word}\\b`, 'i').test(text);
  const wait = ms => new Promise(done => { setTimeout(done, ms); });

  /* Thẻ từ: dùng trong bài học và trong thư viện từ. */
  const heart = w => `<button type="button" class="fav" data-fav="${esc(w.en)}" aria-pressed="${!!App.saved.fav[w.en]}" aria-label="Yêu thích ${esc(w.en)}">${icon.heart}</button>`;
  const BARE = new Set(['mau-sac', 'hinh-khoi', 'so-dem', 'so-lon', 'mieu-ta', 'the-nao', 'thu-thang', 'cac-nuoc', undefined]); // cảnh nền dễ làm lẫn nghĩa của các nhóm này
  const artOf = (w, extra = '') => `<div class="art${BARE.has(w.topic?.id) ? '' : ' scenic'}">${BARE.has(w.topic?.id) ? '' : `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${App.SCENES[App.viewOf([w])]}</svg>`}<button type="button" class="alive" data-say="${esc(w.en)}" aria-label="Nghe ${esc(w.en)}">${pic(w.en, w.vi)}</button>${extra}</div>`;
  function card(w, { related = false } = {}) {
    return `<article class="word-card" style="--h:${w.topic?.hue ?? 175}">
      ${artOf(w, heart(w))}
      <h2 lang="en">${w.en}</h2><p class="mute">${w.ipa}</p><p class="vi">${w.vi}</p>
      <div class="row">${speaker(w.en)}${speaker(w.en, `Nghe chậm: ${w.en}`, true)}
        <button type="button" class="btn small repeat" data-repeat="${esc(w.en)}">Bé nhắc lại</button></div>
      <p class="turn" role="status"></p>
      <div class="example">${speaker(w.ex)}<p><span lang="en">${w.ex}</span><br><span class="mute">${w.exVi}</span></p></div>
      ${related ? `<button type="button" class="btn small line" data-know="${esc(w.en)}" ${knows(w) ? 'disabled' : ''}>${knows(w) ? '✓ Bé đã thuộc' : 'Bé thuộc từ này rồi'}</button><h3>Từ cùng nhóm</h3><div class="related">${shuffle(groupOf(w).filter(o => o !== w)).slice(0, 4).map(o =>
        `<button type="button" data-word="${esc(o.en)}">${pic(o.en)}<span lang="en">${o.en}</span></button>`).join('')}</div>` : ''}
    </article>`;
  }

  let recorder = null;
  async function repeat(b) {
    const text = b.dataset.repeat;
    const box = b.closest('article').querySelector('.turn');
    const alive = () => b.isConnected;
    b.disabled = true;
    const say = (t, live = false) => { box.textContent = t; box.classList.toggle('live', live); };
    say('Nghe nhé…');
    await speak(text);
    let mine = null;
    if (alive() && App.saved.mic && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const parts = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = e => parts.push(e.data);
        const stopped = new Promise(done => { recorder.onstop = done; });
        recorder.start();
        if (alive()) say('Đến lượt bé, nói thật to nào!', true);
        await wait(2500);
        recorder.stop();
        await stopped;
        stream.getTracks().forEach(t => t.stop());
        mine = URL.createObjectURL(new Blob(parts, { type: recorder.mimeType }));
      } catch { /* không có micro thì bé chỉ nhắc lại, không thu */ }
    }
    if (!mine && alive()) { say('Đến lượt bé, nói thật to nào!', true); await wait(2200); }
    if (mine) {
      if (alive()) {
        say('Đây là giọng của bé');
        const a = new Audio(mine);
        await new Promise(done => { a.onended = a.onerror = done; a.play().catch(done); });
      }
      URL.revokeObjectURL(mine);
    }
    if (!alive()) return;
    say('Nghe lại lần nữa để so nhé');
    await speak(text);
    if (!alive()) return;
    say('Giỏi lắm!');
    b.disabled = false;
  }

  /* Học từng thẻ trước khi luyện tập. */
  function slides(items, render, sayOf, { title, exit, done, last: finalText = 'Vào luyện tập', ready = null }) {
    let at = 0;
    function paint() {
      const last = at === items.length - 1;
      show(`<div class="stage"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button>${meter(at + 1, items.length, `Thẻ ${at + 1} trên ${items.length}`)}<span class="mute">${at + 1}/${items.length}</span></div>
        <h1 class="sr">${esc(title)}</h1>${render(items[at])}
        <div class="row foot">${at ? '<button type="button" class="btn line" id="back">Thẻ trước</button>' : ''}<button type="button" class="btn" id="next">${last ? finalText : 'Thẻ sau'}</button></div></div>`, title);
      $('#exit').addEventListener('click', () => { exit(); focusHead(); });
      $('#back')?.addEventListener('click', () => { at--; paint(); });
      $('#next').addEventListener('click', () => { if (last) done(); else { at++; paint(); } });
      $('#next').focus({ preventScroll: true });
      const said = sayOf(items[at]);
      if (said) speak(said);
      const alive = $('.alive');
      if (alive) App.enliven(alive, alive.dataset.say);
      ready?.(items[at], $('#next'));
    }
    paint();
  }

  const letterCard = l => `<article class="word-card letter" style="--h:${'AEIOU'.includes(l.letter) ? 340 : 215}">
    <p class="glyph" lang="en">${l.letter}<span>${l.letter.toLowerCase()}</span></p>
    <div class="row"><span class="pair">${speaker(l.letter, `Tên chữ ${l.letter}`)}<small>Tên chữ ${l.ipa}</small></span><span class="pair">${speaker(`sound:${l.sound}`, `Âm của chữ ${l.letter}`)}<small>Âm ${l.sound}</small></span></div>
    <button type="button" class="letter-word" data-say="${l.en}">${pic(l.en, l.vi)}<span><b lang="en">${l.en}</b><br>${l.vi}</span></button></article>`;

  function startLesson(lesson, exit, direct = false) {
    App.setView(lesson.letters ? 'classroom' : App.viewOf(lesson.words, 'street'));
    const train = () => {
      const questions = lesson.letters ? letterQuestions(lesson.letters) : lesson.talk ? talkQuestions(lesson.words) : wordQuestions(lesson.words, lesson.unit.level);
      quiz(questions, {
        exit, retry: true,
        finish({ wrong, percent, right }) {
          if (lesson.words) lesson.words.forEach(w => grade(w, !wrong.has(w)));
          const s = App.saved;
          s.done[lesson.key] = Math.max(Number(s.done[lesson.key]) || 0, percent);
          App.log('lessons', 1);
          const path = App.pathLessons();
          const next = path[path.indexOf(lesson) + 1];
          return { xp: 5 + right, again: train, next: next && { href: `#bai-${next.key}`, text: next.unit === lesson.unit ? 'Bài tiếp theo' : `Sang chủ đề ${next.unit.title}` } };
        },
      });
    };
    if (direct) train();
    else if (lesson.letters) slides(lesson.letters, letterCard, l => l.letter, { title: lesson.title, exit, done: train });
    else slides(lesson.words, w => card(w), w => w.en, { title: lesson.title, exit, done: train });
  }

  const simple = w => /^[a-z]{3,8}$/i.test(w.en);
  // Bé 5–6 tuổi không phải viết cả từ, bé 7–8 tuổi thêm đọc câu, đánh vần và xếp câu.
  const orderable = w => !/[,;]/.test(w.ex) && w.ex.split(' ').length > 2 && w.ex.split(' ').length < 7 && new Set(w.ex.split(' ')).size === w.ex.split(' ').length;
  function wordQuestions(words, unitLevel, age = App.saved.age) {
    const level = age === 5 ? Math.min(unitLevel, 2) : age === 7 ? 3 : unitLevel;
    if (age === 7) {
      const list = shuffle(words);
      return [...list.map((w, i) => ({ type: ['read', 'sent', 'meaning'][i % 3], w })), ...shuffle(words).map((w, i) => ({ type: i % 2 && orderable(w) ? 'order' : simple(w) ? 'spell' : 'hear', w }))];
    }
    const first = age === 5 ? ['listen', 'sent', 'listen', 'pic'] : ['listen', 'pic', 'listen', 'meaning', 'find'];
    const second = age === 5 ? ['pic', 'missing', 'sent', 'missing', 'hear'] : level === 1 ? ['meaning', 'sent', 'missing', 'hear', 'pic'] : level === 2 ? ['missing', 'sent', 'hear', 'missing', 'sent'] : ['spell', 'sent', 'hear', 'spell', 'missing'];
    const fit = (type, w) => (['spell', 'missing'].includes(type) && !simple(w) ? 'hear' : type);
    return [...shuffle(words).map((w, i) => ({ type: first[i % first.length], w })), ...shuffle(words).map((w, i) => ({ type: fit(second[i % 5], w), w }))];
  }
  function talkQuestions(words) {
    const young = App.saved.age === 5;
    const types = young ? ['word', 'listen', 'word', 'hear'] : ['meaning', 'listen', 'word', 'fill'];
    const mixed = shuffle(words);
    return [...mixed.map((w, i) => ({ type: types[i % 4], w })), ...(young ? [] : mixed.filter(w => w.order).slice(0, 4)).map(w => ({ type: 'order', w }))];
  }
  function letterQuestions(letters) {
    const pass = kinds => shuffle(letters).map((letter, i) => ({ type: kinds[i % kinds.length] === 'lfirst' && letter.letter === 'X' ? 'lcase' : kinds[i % kinds.length], letter }));
    return [...pass(['lname', 'lcase']), ...pass(['lfirst', 'lsound'])];
  }
  const reviewQuestions = words => words.map((w, i) => ({ type: (w.topic ? ['listen', 'meaning', 'pic', 'missing', 'sent'] : ['meaning', 'listen', 'word'])[i % (w.topic ? 5 : 3)], w }))
    .map(q => (q.type === 'missing' && !simple(q.w) ? { ...q, type: 'hear' } : q));

  /* Câu hỏi. Kiểu chọn đáp án trả về { ask, options, pics, say, auto } */
  const text = (html, en = true) => `<span ${en ? 'lang="en"' : ''}>${html}</span>`;
  const bigSay = say => `<div class="row">${speaker(say, 'Nghe lại').replace('class="say', 'class="say big')}${speaker(say, 'Nghe chậm', true)}</div>`;

  // Từ ngắn mà mỗi chữ đọc đúng một âm, dùng cho trò ghép âm.
  const BLEND = ['cat', 'hat', 'bag', 'dog', 'pig', 'six', 'bed', 'red', 'ten', 'pen', 'leg', 'bus', 'sun', 'run', 'cap'].map(en => App.byEn.get(en)).filter(Boolean);

  // Hình minh họa của mẫu câu: 'cat', 'duck*3' (ba con vịt), 'cat/bed/on' (con mèo ở trên giường).
  const artName = spec => (spec || '').split(/[*/]/)[0];
  function art(spec) {
    if (spec.includes('/')) { const [a, b, how] = spec.split('/'); return `<div class="place ${how}">${pic(b)}${pic(a)}</div>`; }
    const [name, n] = spec.split('*');
    return n ? `<div class="flock">${pic(name).repeat(Number(n))}</div>` : pic(name, '', 'big');
  }
  const fullLine = q => (q.en.includes('___') ? q.en.replace('___', q.right).replace(/ \([^)]*\)/, '') : `${q.en} ${q.right}`);
  // Vị trí của nhóm chữ trong từ. a_e là nguyên âm dài đi với chữ e câm.
  function spot(en, spell) {
    if (spell.includes('_')) return [en.toLowerCase().search(new RegExp(`${spell[0]}[^aeiou]+e`)), 1];
    return [en.toLowerCase().indexOf(spell), spell.length];
  }
  const clueOf = w => CLUES[w.en] || RIDDLES[w.en];
  // Mỗi câu: ba hình cùng chủ đề và một hình (w) từ nhóm khác hẳn.
  const ODD_TOPICS = TOPICS.filter(t => KINDS.some(kind => kind.includes(t.id)) && !['viec-lam', 'mieu-ta'].includes(t.id));
  function oddOnes(topicId, n) {
    const clear = id => TOPIC_WORDS.get(id).filter(w => !MIXED.includes(w.en));
    const used = new Set();
    return Array.from({ length: n }, () => {
      const id = topicId || shuffle(ODD_TOPICS)[0].id;
      const far = KINDS.filter(kind => !kind.includes(id)).map(kind => shuffle(kind.filter(k => !['moi-ngay', 'viec-lam', 'mieu-ta', 'cu-dong'].includes(k)))[0]);
      const w = shuffle(clear(shuffle(far)[0]).filter(o => !used.has(o)))[0];
      used.add(w);
      return { type: 'odd', w, from: clear(id) };
    });
  }

  function choices(q) {
    const { type, w, letter } = q;
    if (letter) {
      const same = l => l !== letter && !(type === 'lsound' && l.sound === letter.sound);
      const opts = shuffle([letter, ...shuffle(LETTERS.filter(same)).slice(0, 3)]);
      const say = type === 'lsound' ? `sound:${letter.sound}` : type === 'lfirst' ? letter.en : letter.letter;
      return {
        ask: type === 'lcase' ? `<p class="glyph" lang="en">${letter.letter}</p>` : type === 'lfirst' ? `${pic(letter.en, letter.vi, 'big')}<div class="row">${text(letter.en.replace(/^./, '_'))}${speaker(letter.en)}</div>` : bigSay(say),
        options: opts.map(l => ({ right: l === letter, html: text(type === 'lcase' ? l.letter.toLowerCase() : l.letter), cls: 'glyph' })),
        say, answer: `${letter.letter} ${letter.letter.toLowerCase()}: ${letter.en}`, image: letter.en, after: letter.en,
      };
    }
    if (type === 'blend') {
      const parts = [...w.en].map(c => LETTERS.find(l => l.letter === c.toUpperCase()));
      return {
        ask: `<div class="row blend">${parts.map(l => `<button type="button" class="tile" data-say="sound:${l.sound}" aria-label="Âm ${l.sound}" lang="en">${l.letter.toLowerCase()}</button>`).join('<span aria-hidden="true">+</span>')}</div>`,
        options: shuffle([w, ...shuffle(BLEND.filter(o => o !== w)).slice(0, 3)]).map(o => ({ right: o === w, html: pic(o.en, 'hình') })), pics: true, sounds: parts.map(l => `sound:${l.sound}`),
        answer: `${[...w.en].join(' + ')} = ${w.en}: ${w.vi}`, image: w.en, after: w.en,
      };
    }
    if (type === 'choose' || type === 'gap') {
      const full = fullLine(q);
      return {
        ask: `${q.text ? `<details open><summary>Đoạn đọc</summary><p class="passage" lang="en">${q.text}</p></details>` : ''}${q.img ? art(q.img) : ''}<p class="line">${text(esc(q.en).replace('___', '<b aria-label="chỗ trống">_____</b>'))}${type === 'choose' ? speaker(q.en) : ''}</p><p class="mute">${q.vi}</p>`,
        options: shuffle([q.right, ...q.others]).map(o => ({ right: o === q.right, html: text(o) })), say: type === 'choose' ? q.en : '', answer: full, after: q.quiet ? '' : full, image: artName(q.img) || 'ui-star',
      };
    }
    if (type === 'pattern') {
      const [from, size] = spot(w.en, q.spell);
      const now = w.en.slice(from, from + size).toLowerCase();
      const rival = [...'aeiou'].includes(now) ? [...'aeiou'] : ['sh', 'ch', 'th', 'ck'].includes(now) ? ['sh', 'ch', 'th', 'ck'] : ['ee', 'oo', 'ai', 'ou', 'ar'];
      return { ask: `${pic(w.en, w.vi, 'big')}<div class="row"><p class="gap-word" lang="en">${w.en.slice(0, from)}<b aria-label="chỗ còn thiếu">?</b>${w.en.slice(from + size)}</p>${speaker(w.en)}</div>`,
        options: shuffle([now, ...shuffle(rival.filter(x => x !== now && !(now === 'ea' && x === 'ee') && !App.byEn.has(w.en.slice(0, from) + x + w.en.slice(from + size)))).slice(0, 3)]).map(x => ({ right: x === now, html: text(x), cls: 'glyph' })), say: w.en, answer: `${w.en}: ${w.vi}`, image: w.en, after: w.en };
    }
    if (type === 'story') {
      return { ask: `<p class="line">${text(q.ask)}${speaker(q.ask)}</p><p class="mute">${q.vi}</p>`, options: shuffle([q.right, ...q.others]).map(o => ({ right: o === q.right, html: pic(o, o) })), pics: true, say: q.ask, answer: q.right, image: q.right };
    }
    const drawn = !!w.topic;
    if (type === 'odd') {
      const group = shuffle(q.from).slice(0, 3);
      return { ask: '', options: shuffle([w, ...group]).map(o => ({ right: o === w, html: pic(o.en, 'hình') })), pics: true, answer: `${w.en}: ${w.vi}. Ba hình kia thuộc nhóm ${group[0].topic.title}`, image: w.en, after: w.en };
    }
    const near = shuffle((drawn ? TOPIC_WORDS.get(w.topic.id) : groupOf(w)).filter(o => o !== w && !(['sent', 'read'].includes(type) && has(w.ex, o.en)) && !(['animal', 'riddle'].includes(type) && NOT_WITH[w.en]?.includes(o.en)) && !SIMILAR.some(s => s.includes(w.en) && s.includes(o.en)) && o.vi !== w.vi)).slice(0, 3);
    const opts = shuffle([w, ...near]);
    const asPic = o => ({ right: o === w, html: pic(o.en, 'hình') });
    const asEn = o => ({ right: o === w, html: text(o.en) });
    const asVi = o => ({ right: o === w, html: text(o.vi, false) });
    const base = { answer: `${w.en}: ${w.vi}`, image: w.en, after: w.en };
    if (type === 'listen' && drawn) return { ...base, ask: bigSay(w.en), options: opts.map(asPic), pics: true, say: w.en };
    if (type === 'listen' || type === 'hear') return { ...base, ask: bigSay(w.en), options: opts.map(asEn), say: w.en };
    if (type === 'sent') return { ...base, ask: bigSay(w.ex), options: opts.map(asPic), pics: true, say: w.ex, answer: `${w.ex} ${w.exVi}` };
    if (type === 'read') return { ...base, ask: `<p class="line">${text(w.ex)}</p>`, options: opts.map(asPic), pics: true, answer: `${w.ex} ${w.exVi}`, after: w.ex };
    if (type === 'find') return { ...base, ask: `<div class="row">${text(w.en)}${speaker(w.en)}</div>`, options: opts.map(asPic), pics: true };
    if (type === 'pic') return { ...base, ask: pic(w.en, w.vi, 'big'), options: opts.map(asEn) };
    if (type === 'word') return { ...base, ask: `${pic(w.en, '', 'big')}<p>${w.vi}</p>`, options: opts.map(asEn) };
    if (type === 'animal') return { ...base, ask: `<div class="shade">${pic(w.en, 'bóng của một con vật', 'big')}</div><p class="line">${text(CLUES[w.en][0])}${speaker(CLUES[w.en][0], 'Nghe câu đố')}</p><p class="mute">${CLUES[w.en][1]}</p>`, options: opts.map(asEn), say: CLUES[w.en][0] };
    if (type === 'riddle') return { ...base, ask: `<p class="line">${text(clueOf(w)[0])}${speaker(clueOf(w)[0], 'Nghe câu đố')}</p><p class="mute">${clueOf(w)[1]}</p>`, options: opts.map(asPic), pics: true, say: clueOf(w)[0] };
    if (type === 'missing') {
      const i = 1 + Math.floor(Math.random() * (w.en.length - 1));
      const c = w.en[i].toLowerCase();
      const vowel = 'aeiou'.includes(c);
      const wrongs = shuffle([...(vowel ? 'aeiou' : 'bcdfghklmnprstw')].filter(x => x !== c && !App.byEn.has(w.en.slice(0, i) + x + w.en.slice(i + 1)))).slice(0, 3);
      return { ...base, ask: `${pic(w.en, w.vi, 'big')}<div class="row"><p class="gap-word" lang="en">${w.en.slice(0, i)}<b aria-label="chữ còn thiếu">?</b>${w.en.slice(i + 1)}</p>${speaker(w.en)}</div>`, options: shuffle([c, ...wrongs]).map(x => ({ right: x === c, html: text(x), cls: 'glyph' })), say: w.en };
    }
    return { ...base, ask: `<div class="row">${text(w.en)}${speaker(w.en)}</div>`, options: opts.map(asVi), say: w.en };
  }
  const tidy = s => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim();

  // questions: danh sách câu. retry: câu sai quay lại cuối bài. game: tính điểm trò chơi.
  function quiz(questions, { exit, finish, retry = false, game = false, note = null }) {
    const queue = [...questions];
    questions.forEach(q => { if (q.w) new Image().src = App.src(q.w.en); });
    if (questions[0]?.w) App.warm(questions[0].w.en);
    const wrong = new Set();
    const heard = new Set();
    let at = 0;
    let missed = 0;
    let points = 0;
    let combo = 0;

    function ask() {
      const q = queue[at];
      const { w, type } = q;
      const built = !['fill', 'order', 'spell', 'scramble', 'keys', 'write'].includes(type) && choices(q);
      let body;
      if (built) {
        // Bé 5–6 tuổi chưa đọc vững nên mỗi đáp án chữ có thêm nút loa.
        const loud = App.saved.age === 5 && ['pic', 'word', 'animal', 'choose', 'gap'].includes(type);
        body = `<div class="ask">${built.ask}</div><div class="opts ${built.pics ? 'pics' : ''}">${built.options.map((o, i) => {
          const opt = `<button type="button" class="opt ${o.cls || ''}" data-right="${o.right ? 1 : ''}" ${built.pics ? `aria-label="Hình ${i + 1}"` : ''}>${o.html}</button>`;
          return loud ? `<div class="heard">${opt}${speaker(o.html.replace(/<[^>]+>/g, ''))}</div>` : opt;
        }).join('')}</div>`;
      } else if (type === 'fill') {
        const spot = w.ex.search(new RegExp(`\\b${w.en}\\b`, 'i'));
        body = `<div class="ask">${pic(w.en, '', 'big')}<p class="line" lang="en">${w.ex.slice(0, spot)}<b aria-label="chỗ trống">_____</b>${w.ex.slice(spot + w.en.length)}</p><p>${w.exVi}</p></div>
          <form><label for="answer">Bắt đầu bằng chữ “${w.en[0]}”, nghĩa là “${w.vi}”</label>
          <input class="field" id="answer" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
          <button class="btn">Kiểm tra</button></form>`;
      } else if (type === 'write') {
        body = `<div class="ask">${pic(w.en, '', 'big')}<div class="row"><span>${w.exVi}</span>${speaker(w.ex)}${speaker(w.ex, 'Nghe chậm', true)}</div></div>
          <form><label for="answer">Viết cả câu bằng tiếng Anh</label><input class="field" id="answer" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="btn">Kiểm tra</button></form>`;
      } else if (type === 'order') {
        body = `<div class="ask"><p class="line">${w.exVi}</p></div><div class="tiles line-up" role="group" aria-label="Câu của bé" lang="en"></div>
          <div class="tiles bank" role="group" aria-label="Các từ để chọn" lang="en"></div><button type="button" class="btn" id="check" disabled>Kiểm tra</button>`;
      } else {
        body = `<div class="ask">${pic(w.en, w.vi, 'big')}<div class="row"><span>${w.vi}</span>${speaker(w.en)}${speaker(w.en, 'Nghe chậm', true)}</div></div>
          <div class="tiles slots" role="group" aria-label="Từ cần điền" lang="en"></div>
          <div class="tiles bank ${type === 'keys' ? 'keys' : ''}" role="group" aria-label="Các chữ để chọn" lang="en"></div>
          <div class="row"><button type="button" class="btn line small" id="undo" disabled>Xóa chữ</button>${type === 'keys' ? '<button type="button" class="btn small" id="check" disabled>Kiểm tra</button>' : ''}</div>`;
      }
      show(`<div class="stage quiz"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button>
        ${meter(at, queue.length, `Câu ${at + 1} trên ${queue.length}`)}${game ? `<span class="points" aria-label="${points} điểm">${pic('ui-star')}${points}</span>` : `<span class="mute">${at + 1}/${queue.length}</span>`}</div>
        ${App.asker(`${ASKS[type]} <button type="button" class="read-vi" data-vi="${ASKS[type]}" aria-label="Đọc câu hỏi">${icon.help}</button>`)}${body}<div role="status" id="told"></div></div>`, 'Luyện tập');
      $('#exit').addEventListener('click', () => { exit(); focusHead(); });
      focusHead();
      setTimeout(() => { if (queue[at + 1]?.w) App.warm(queue[at + 1].w.en); }, 1200); // âm thanh của câu sau
      if (built) bindChoice(built, q);
      else if (type === 'fill' || type === 'write') bindFill(q);
      else if (type === 'order') bindOrder(q);
      else bindSpell(q);
    }

    // Bé 5–6 tuổi được nghe câu hỏi bằng tiếng Việt lần đầu gặp mỗi dạng bài.
    async function intro(q, then) {
      const box = $('#told');
      if (App.saved.age === 5 && !heard.has(q.type)) {
        heard.add(q.type);
        if (!await App.speakVi(ASKS[q.type]) || !box.isConnected || box.innerHTML) return;
      }
      then();
    }

    function bindChoice(built, q) {
      const opts = $$('.opt');
      const choose = b => {
        if (b.disabled) return;
        opts.forEach(o => { o.disabled = true; if (o.dataset.right) o.classList.add('ok'); });
        if (!b.dataset.right) b.classList.add('no');
        $('.shade')?.classList.remove('shade');
        tell(!!b.dataset.right, q, built.answer, built.after, built.image);
      };
      opts.forEach(b => b.addEventListener('click', () => choose(b)));
      document.onkeydown = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const b = opts[Number(e.key) - 1];
        if (b) choose(b);
      };
      intro(q, async () => {
        if (built.say) { speak(built.say); return; }
        for (const [i, s] of (built.sounds || []).entries()) {
          const b = $$('.blend .tile')[i];
          if (!b) return;
          b.classList.add('lit');
          const go = await speak(s);
          b.classList.remove('lit');
          if (!go || opts[0].disabled) return;
        }
      });
    }

    function bindFill(q) {
      const { w } = q;
      const input = $('#answer');
      input.focus();
      if (q.type === 'write') speak(w.ex);
      $('form').addEventListener('submit', e => {
        e.preventDefault();
        if (!input.value.trim() || input.disabled) return;
        input.disabled = true;
        $('form .btn').hidden = true;
        tell(tidy(input.value) === tidy(q.type === 'write' ? w.ex : w.en), q, w.ex, w.ex, w.en);
      });
    }

    function bindOrder(q) {
      const { w } = q;
      const goal = tidy(w.ex);
      const parts = w.ex.replace(/[.!?]$/, '').split(' ');
      let mixed;
      do mixed = shuffle(parts); while (tidy(mixed.join(' ')) === goal);
      const line = $('.line-up');
      const bank = $('.bank');
      const check = $('#check');
      mixed.forEach(word => {
        const b = tile(word);
        b.addEventListener('click', () => {
          sfx.tap();
          (b.parentNode === bank ? line : bank).append(b);
          check.disabled = bank.children.length > 0;
          b.focus();
        });
        bank.append(b);
      });
      check.addEventListener('click', () => {
        $$('.tile').forEach(b => { b.disabled = true; });
        check.hidden = true;
        tell(tidy([...line.children].map(b => b.textContent).join(' ')) === goal, q, w.ex, w.ex, w.en);
      });
    }

    // spell: thiếu một nửa số chữ. scramble: đủ chữ nhưng bị xáo. keys: cả bảng chữ cái.
    function bindSpell(q) {
      const { w, type } = q;
      const word = w.en.toLowerCase();
      const spots = [...word].map((c, i) => i).filter(i => /[a-z]/.test(word[i]));
      const gaps = type === 'spell' ? shuffle(spots).slice(0, Math.ceil(spots.length / 2)).sort((a, b) => a - b) : spots;
      const typed = []; // { c, b }
      const slots = $('.slots');
      const bank = $('.bank');
      const undo = $('#undo');
      const check = $('#check');
      let letters = gaps.map(i => word[i]);
      if (type === 'spell') letters = shuffle([...letters, ...shuffle([...'abcdefghijklmnoprstuwy'].filter(c => !word.includes(c))).slice(0, 2)]);
      else if (type === 'keys') letters = [...'abcdefghijklmnopqrstuvwxyz'];
      else { const goal = letters.join(''); do letters = shuffle(letters); while (letters.join('') === goal && new Set(letters).size > 1); }
      const keys = letters.map(c => {
        const b = tile(c);
        b.addEventListener('click', () => put(b));
        bank.append(b);
        return b;
      });
      const now = () => [...word].map((c, i) => (gaps.includes(i) ? typed[gaps.indexOf(i)]?.c ?? '_' : c));
      const paint = () => {
        slots.innerHTML = now().map(c => (c === ' ' ? '<span class="space"></span>' : `<span class="slot ${c === '_' ? 'gap' : ''}">${c === '_' ? '<span aria-label="chỗ trống">&nbsp;</span>' : c}</span>`)).join('');
        undo.disabled = !typed.length;
        if (check) check.disabled = typed.length < gaps.length;
      };
      const judge = () => {
        document.onkeydown = null;
        keys.forEach(k => { k.disabled = true; });
        undo.hidden = true;
        if (check) check.hidden = true;
        tell(now().join('') === word, q, `${w.en}: ${w.vi}`, w.en, w.en);
      };
      const put = b => {
        if (b.disabled || typed.length >= gaps.length) return;
        sfx.tap();
        if (type !== 'keys') b.disabled = true;
        typed.push({ c: b.textContent, b });
        paint();
        if (typed.length < gaps.length) { if (b.disabled) keys.find(k => !k.disabled)?.focus({ preventScroll: true }); } else if (check) check.focus({ preventScroll: true }); else judge();
      };
      const back = () => {
        const last = typed.pop();
        if (!last) return;
        last.b.disabled = false;
        paint();
        last.b.focus({ preventScroll: true });
      };
      undo.addEventListener('click', back);
      check?.addEventListener('click', judge);
      document.onkeydown = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Backspace') { e.preventDefault(); back(); return; }
        const b = keys.find(k => !k.disabled && k.textContent === e.key.toLowerCase());
        if (b) { e.preventDefault(); put(b); }
      };
      paint();
      intro(q, () => speak(w.en));
    }

    function tell(right, q, answer, sound, image) {
      const { w } = q;
      const stop = note?.(q, right);
      track(q.type, q.unit || (w ? unitOf(w) : q.letter ? 'chu-cai' : null), right);
      if (right) {
        combo++;
        if (at < questions.length) points += combo >= 3 ? 15 : 10;
        sfx.right();
      } else {
        combo = 0;
        sfx.wrong();
        if (at < questions.length) missed++;
        if (w) wrong.add(w);
        if (retry) queue.push(q);
      }
      App.mood(right);
      const praise = combo >= 3 ? `${combo} câu đúng liền!` : shuffle(['Đúng rồi!', 'Giỏi quá!', 'Tuyệt vời!', 'Chính xác!'])[0];
      const box = $('#told');
      box.innerHTML = `<div class="told ${right ? 'ok' : 'no'}">${pic(image)}<div><strong>${right ? `✓ ${praise}` : '✗ Gần đúng rồi!'}</strong><p>${right ? '' : 'Đáp án: '}${esc(answer)}</p></div>
        <button type="button" class="btn" id="next">Tiếp</button></div>`;
      if (sound) setTimeout(() => { if (box.isConnected) speak(sound); }, 350);
      const next = $('#next');
      next.addEventListener('click', () => { at++; if (at < queue.length && !stop) ask(); else end(); });
      next.focus({ preventScroll: true });
      box.scrollIntoView({ block: 'nearest' });
    }

    function end() {
      const right = questions.length - missed;
      const percent = Math.round(right / questions.length * 100);
      const out = finish({ wrong, percent, right, points });
      if (out.show) { out.show(); return; }
      results({ right, total: questions.length, percent, wrong, points, ...out }, exit);
    }
    ask();
  }
  function tile(label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile';
    b.textContent = label;
    return b;
  }

  // Các từ vừa học diễu hành ở màn hình kết thúc: chạm để nghe, tự nói lại một lần nữa.
  const parade = words => (words.length ? `<div class="parade"><p>Bé chạm từng hình và nói to nhé!</p><div>${words.slice(0, 8).map(w => `<button type="button" class="alive" data-say="${esc(w.en)}">${pic(w.en, w.vi)}<span lang="en">${esc(w.en)}</span></button>`).join('')}</div></div>` : '');
  function results({ right, total, percent, wrong = new Set(), points, record, best, xp, again, next, unit, words = [] }, exit) {
    const fresh = reward(xp);
    const day = App.dayLog();
    const goal = App.saved.goal;
    const n = percent >= 90 ? 3 : percent >= 70 ? 2 : 1;
    show(`<div class="stage end">${bip('cheer', n === 3 ? 'WOW!' : 'GOOD!')}
      <h1>${percent === 100 ? 'Hoàn hảo, bé đúng hết!' : n > 1 ? 'Bé làm tốt lắm!' : 'Xong rồi, cố thêm chút nhé!'}</h1>${starRow(n)}
      ${record === undefined ? '' : `<p class="score">${points} điểm${record ? ' <b>Kỷ lục mới!</b>' : ` <span class="mute">Kỷ lục: ${best}</span>`}</p>`}
      <div class="facts"><div>${pic('ui-target')}<b>${right}/${total}</b><span>câu đúng</span></div><div>${pic('ui-star')}<b>+${xp}</b><span>điểm sao</span></div><div>${pic('ui-fire')}<b>${App.saved.total}</b><span>ngày đã học</span></div></div>
      <p>${day.xp >= goal ? 'Bé đã đạt mục tiêu hôm nay!' : `Còn ${goal - day.xp} điểm nữa là đạt mục tiêu hôm nay.`}</p>${meter(day.xp, goal, `Mục tiêu hôm nay: ${day.xp} trên ${goal} điểm`)}
      ${fresh.map(b => `<div class="new-badge">${pic(b.img)}<p><b>Huy hiệu mới: ${b.title}</b><br>${b.about}</p></div>`).join('')}
      ${World.note()}
      ${wrong.size ? `<h2>Từ cần xem lại</h2><div class="related">${[...wrong].map(w => `<button type="button" data-word="${esc(w.en)}">${pic(w.en)}<span lang="en">${w.en}</span></button>`).join('')}</div>` : ''}
      ${wrong.size ? '' : parade(words)}
      <div class="row foot">${next ? `<a class="btn" href="${next.href}">${next.text}</a>` : ''}${again ? `<button type="button" class="btn ${next ? 'line' : ''}" id="again">Chơi lại</button>` : ''}<button type="button" class="btn line" id="exit">Quay về</button></div></div>`, 'Kết quả');
    $('#again')?.addEventListener('click', again);
    $('#exit').addEventListener('click', () => { exit(); focusHead(); });
    if (n > 1) App.confetti();
    sfx.win();
    focusHead();
  }

  const face = who => pic(/^(Lan|Anna|Mai|Lucy|Hoa|Linh|Thu|Emma|Vy|Woman|Kate|Phương)$/.test(who) ? 'girl' : 'boy');

  /* Đóng vai: Hà Phương nói câu của bạn, bé chọn câu đáp lại. Chọn chưa hợp thì thử lại, không trừ gì. */
  async function actOut(talk, exit, after = null) {
    const [bip1] = talk.talk[0];
    const mine = talk.talk.filter(([who]) => who !== bip1);
    const others = LESSONS.filter(l => l !== talk).flatMap(l => l.talk.map(t => t[1])).filter(t => t.split(' ').length > 3);
    let first = 0;
    show(`<div class="stage roleplay"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button><span class="mute">Hà Phương là ${bip1}, bé là ${mine[0][0]}</span></div>
      <h1>Đóng vai: ${talk.title}</h1><ul class="talk" aria-live="polite"></ul><div id="turn"></div></div>`, `Đóng vai: ${talk.title}`);
    $('#exit').addEventListener('click', () => { exit(); focusHead(); });
    focusHead();
    const log = $('.talk');
    const turn = $('#turn');
    const add = ([who, en, vi]) => log.insertAdjacentHTML('beforeend', `<li class="${who === bip1 ? '' : 'other'}">${who === bip1 ? bip('happy') : face(who)}<div><b>${who}</b><p>${speaker(en)}<span lang="en">${en}</span></p><p class="mute">${vi}</p></div></li>`);
    for (const line of talk.talk) {
      if (line[0] === bip1) {
        turn.innerHTML = '';
        add(line);
        log.lastElementChild.scrollIntoView({ block: 'nearest' });
        await speak(line[1]);
        if (!log.isConnected) return;
        continue;
      }
      let clean = true;
      await new Promise(done => {
        turn.innerHTML = `<h2>${ASKS.reply}</h2><div class="replies">${shuffle([line[1], ...shuffle(others).slice(0, 2)]).map(t => `<div class="heard"><button type="button" class="opt" lang="en">${t}</button>${speaker(t)}</div>`).join('')}</div><p role="status"></p>`;
        turn.scrollIntoView({ block: 'nearest' });
        $$('.replies .opt').forEach(b => b.addEventListener('click', () => {
          if (b.textContent === line[1]) { done(); return; }
          clean = false;
          b.disabled = true;
          b.classList.add('no');
          sfx.tap();
          turn.querySelector('[role=status]').textContent = 'Câu này chưa hợp. Bé nghe lại câu của Hà Phương rồi thử câu khác nhé.';
        }));
      });
      if (clean) first++;
      track('reply', unitOf({ talk }), clean);
      turn.innerHTML = '<p class="turn live">Bé nói theo thật to nào!</p>';
      add(line);
      sfx.right();
      await wait(300);
      if (!log.isConnected) return;
      await speak(line[1]);
      if (!log.isConnected) return;
      await wait(1800);
      if (!log.isConnected) return;
    }
    results({ right: first, total: mine.length, percent: Math.max(70, Math.round(first / mine.length * 100)), xp: 6 + first, again: () => actOut(talk, exit, after), ...after?.() }, exit);
  }

  function startReview(words, scheduled, exit) {
    quiz(reviewQuestions(shuffle(words)), {
      exit, retry: true,
      finish({ wrong, right }) {
        if (scheduled) words.forEach(w => grade(w, !wrong.has(w)));
        return { xp: 5 + right };
      },
    });
  }

  /* Trò chơi */
  const GAMES = [
    { id: 'noi-hinh', title: 'Nối hình với từ', en: 'Picture and Word Matching', img: 'puzzle', hue: 210, about: 'Chạm hình, rồi chạm từ của nó' },
    { id: 'nghe-chon', title: 'Nghe và chọn', en: 'Listen and Choose', img: 'ui-ear', hue: 25, about: 'Nghe từ rồi chọn hình' },
    { id: 'tim-hinh', title: 'Tìm hình đúng', en: 'Find the Correct Picture', img: 'ui-search', hue: 130, about: 'Tìm đồ vật trốn trong tranh' },
    { id: 'xep-chu', title: 'Xếp chữ thành từ', en: 'Word Scramble', img: 'ui-abc', hue: 265, about: 'Các chữ bị xáo trộn hết rồi' },
    { id: 'lat-the', title: 'Lật thẻ trí nhớ', en: 'Memory Card Matching', img: 'ui-brain', hue: 325, about: 'Tìm cặp hình và từ giống nhau' },
    { id: 'chu-thieu', title: 'Chữ nào bị thiếu?', en: 'Fill in the Missing Letter', img: 'pencil', hue: 45, about: 'Chọn chữ đúng cho ô trống' },
    { id: 'do-vui', title: 'Đố vui', en: 'Multiple Choice Quiz', img: 'ui-bulb', hue: 50, about: 'Trả lời 10 câu hỏi nhanh' },
    { id: 'cau-do', only: ['', ...TOPICS.filter(t => TOPIC_WORDS.get(t.id).filter(w => CLUES[w.en] || RIDDLES[w.en]).length >= 5).map(t => t.id)], title: 'Câu đố bí ẩn', en: 'Riddles', img: 'ui-gift', hue: 285, about: 'Nghe câu đố, chọn hình' },
    { id: 'khac-nhom', only: ['', ...ODD_TOPICS.map(t => t.id)], title: 'Tìm hình khác nhóm', en: 'Odd One Out', img: 'ui-target', hue: 340, about: 'Ba hình cùng nhóm, một hình lạc' },
    { id: 'nghe-cau', title: 'Nghe câu chọn hình', en: 'Listen to the Sentence', img: 'ui-note', hue: 190, about: 'Nghe cả câu rồi chọn hình' },
    { id: 'xep-cau', title: 'Xếp từ thành câu', en: 'Sentence Builder', img: 'write', hue: 150, about: 'Sắp các từ thành câu đúng' },
    { id: 'doan-thu', only: ['', 'dong-vat'], title: 'Đoán con vật', en: 'Guess the Animal', img: 'ui-paw', hue: 20, about: 'Nghe câu đố, nhìn bóng' },
    { id: 'danh-van', title: 'Thử tài đánh vần', en: 'Spelling Challenge', img: 'ui-medal', hue: 175, about: 'Tự gõ cả từ bằng bàn phím' },
    { id: 'ghep-am', only: [''], title: 'Ghép âm', en: 'Sound Blending', img: 'ui-chat', hue: 95, about: 'Nghe từng âm, ghép lại thành từ' },
    { id: 'lay-do', title: 'Lấy giúp Hà Phương', en: 'Listen and Fetch', img: 'basket', hue: 30, about: 'Nghe 2 đến 4 từ, nhớ rồi lấy đủ' },
    { id: 'bien-mat', title: 'Hình nào biến mất?', en: 'What Is Missing?', img: 'ui-brain', hue: 300, about: 'Nhớ hình, rồi tự nói tên' },
    { id: 'xay-cau', title: 'Xây cầu bằng câu', en: 'Sentence Bridge', img: 'bridge', hue: 200, about: 'Xếp câu đúng để qua sông' },
    { id: 'dat-do', only: [''], title: 'Nghe và đặt đồ', en: 'Listen and Do', img: 'box', hue: 115, about: 'Nghe lệnh, đặt đồ đúng chỗ' },
    { id: 'the-nhanh', title: 'Thẻ hình siêu tốc', en: 'Flashcard Challenge', img: 'ui-clock', hue: 0, about: 'Đúng hay sai trong 60 giây' },
  ];

  // course: chơi với đúng các từ của một bài trong chương trình học: { words, done, next }.
  function startGame(id, topicId, exit, course = null) {
    if (!course) App.setView(topicId ? App.viewOf(TOPIC_WORDS.get(topicId)) : 'playground');
    const again = () => startGame(id, topicId, exit, course);
    const all = course ? course.words : topicId ? TOPIC_WORDS.get(topicId) : PICTURED;
    const spellable = all.filter(simple).length >= (course ? 3 : 6) ? all.filter(simple) : PICTURED.filter(simple);
    const over = ({ right, total, wrong = new Set(), points }) => {
      wrong.forEach(w => grade(w, false));
      const s = App.saved;
      if (course) { s.plays++; course.done(); return { points, xp: 3 + Math.min(12, right), again, next: course.next() }; }
      // Kỷ lục chung giữ như cũ, kỷ lục riêng của chủ đề lưu thêm với khóa "trò.chủ-đề".
      const key = topicId ? `${id}.${topicId}` : id;
      const old = Number(s.best[key]) || 0;
      s.best[key] = Math.max(old, points);
      s.best[id] = Math.max(Number(s.best[id]) || 0, points);
      s.plays++;
      return { points, best: old, record: points > old, xp: 3 + Math.min(12, right), again };
    };
    const run = (type, words) => quiz(words.map((w, i) => ({ type: Array.isArray(type) ? type[i % type.length] : type, w })), { exit, game: true, retry: !!course, finish: r => over(r) });
    const board = (right, total, wrong, points) => results({ right, total, percent: Math.round(right / total * 100), wrong, ...over({ right, total, wrong, points }) }, exit);
    const quest = ({ right, total, wrong }) => board(right, total, wrong, right * 15);
    const pick = (list, n) => shuffle(list).slice(0, n);
    const kind = {
      'noi-hinh': () => matching(pick(all, 10), board, exit),
      'nghe-chon': () => run('listen', pick(all, 10)),
      'tim-hinh': () => finding(all, topicId, board, exit),
      'xep-chu': () => run('scramble', pick(spellable, 8)),
      'lat-the': () => memory(pick(all, 6), board, exit),
      'chu-thieu': () => run('missing', pick(spellable, 10)),
      'do-vui': () => run(['meaning', 'pic', 'word', 'hear', 'find'], pick(all, 10)),
      'cau-do': () => run('riddle', pick(all.filter(clueOf), 10)),
      'khac-nhom': () => quiz(oddOnes(topicId, 10), { exit, game: true, finish: r => over(r) }),
      'nghe-cau': () => run('sent', pick(all, 10)),
      'xep-cau': () => run('order', pick(all.filter(orderable), 8)),
      'doan-thu': () => run('animal', pick(TOPIC_WORDS.get('dong-vat').filter(w => CLUES[w.en]), 10)),
      'danh-van': () => run('keys', pick(spellable.filter(w => w.en.length <= 7), 8)),
      'ghep-am': () => run('blend', pick(BLEND, 8)),
      'lay-do': () => Quest.fetch(pick(all, 8), quest, exit),
      'bien-mat': () => Quest.gone(pick(all, 5), quest, exit),
      'xay-cau': () => Quest.bridge(pick(all.filter(w => Quest.fits(w.ex)), 5).map(Quest.fromWord), quest, exit),
      'dat-do': () => Quest.place(5, quest, exit),
      'the-nhanh': () => racing(all, board, exit),
    }[id];
    kind();
  }

  // Khung chung cho các trò không dùng dạng câu hỏi.
  function arena(title, body, exit, onLeave) {
    show(`<div class="stage quiz"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button><span id="info" class="mute"></span><span class="points">${pic('ui-star')}<span id="points">0</span></span></div>
      ${App.asker(`${title} <button type="button" class="read-vi" data-vi="${title}" aria-label="Đọc hướng dẫn">${icon.help}</button>`, 'happy')}${body}<p role="status" id="told" class="sr"></p></div>`, 'Trò chơi', onLeave);
    $('#exit').addEventListener('click', () => { exit(); focusHead(); });
    focusHead();
  }
  const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  function matching(words, board, exit) {
    const wrong = new Set();
    let points = 0;
    let round = 0;
    const size = 5;
    (function deal() {
      const set = words.slice(round * size, (round + 1) * size);
      if (!set.length) { board(words.length - wrong.size, words.length, wrong, points); return; }
      arena(ASKS.match, `<div class="match"><div>${shuffle(set).map(w => `<button type="button" class="opt" data-m="${esc(w.en)}" data-side="pic" aria-label="Hình ${esc(w.vi)}">${pic(w.en)}</button>`).join('')}</div>
        <div>${shuffle(set).map(w => `<button type="button" class="opt" data-m="${esc(w.en)}" data-side="word" lang="en">${w.en}</button>`).join('')}</div></div>`, exit);
      const info = () => { $('#points').textContent = points; $('#info').textContent = `Vòng ${round + 1}/${Math.ceil(words.length / size)}`; };
      info();
      let held = null;
      let left = set.length;
      $$('.match .opt').forEach(b => b.addEventListener('click', () => {
        const w = App.byEn.get(b.dataset.m);
        speak(w.en);
        if (!held || held.dataset.side === b.dataset.side) {
          held?.setAttribute('aria-pressed', 'false');
          held = held === b ? null : b;
          held?.setAttribute('aria-pressed', 'true');
          return;
        }
        const first = held;
        held = null;
        first.setAttribute('aria-pressed', 'false');
        const right = first.dataset.m === b.dataset.m;
        track('match', unitOf(w), right);
        $('#told').textContent = right ? 'Đúng rồi' : 'Chưa đúng, thử lại nhé';
        if (!right) { sfx.wrong(); shake(b); shake(first); wrong.add(App.byEn.get(first.dataset.side === 'pic' ? first.dataset.m : b.dataset.m)); return; }
        sfx.right();
        if (!wrong.has(w)) points += 10; else points += 4;
        [first, b].forEach(x => { x.disabled = true; x.classList.add('ok'); });
        info();
        left--;
        if (!left) setTimeout(() => { if (b.isConnected) { round++; deal(); } }, 900);
      }));
    })();
  }

  function finding(all, topicId, board, exit) {
    const rounds = 8;
    const wrong = new Set();
    const pool = shuffle(all);
    const targets = Array.from({ length: Math.min(rounds, pool.length) }, (_, i) => pool[i]);
    const back = { meadow: 'meadow', farm: 'farm', room: 'room', street: 'street', sky: 'meadow' };
    let points = 0;
    let at = 0;
    (function hide() {
      if (at === targets.length) { board(targets.length - wrong.size, targets.length, wrong, points); return; }
      const w = targets[at];
      const near = shuffle((topicId ? all : TOPIC_WORDS.get(w.topic.id)).filter(o => o !== w && o.vi !== w.vi)).slice(0, 7);
      const places = shuffle([[2, 52], [26, 56], [51, 53], [74, 55], [3, 8], [27, 5], [52, 9], [74, 6]]);
      const items = shuffle([w, ...near]).map((o, i) => [`<button type="button" class="hide" data-w="${esc(o.en)}" aria-label="Hình ${i + 1}">${pic(o.en, '')}</button>`, places[i][0], places[i][1] + Math.random() * 4, 21]);
      arena(ASKS.hide, `<div class="ask"><div class="row">${text(w.en)}${speaker(w.en)}</div></div>${scene(back[w.topic.scene], items, 'search')}`, exit);
      $('#points').textContent = points;
      $('#info').textContent = `${at + 1}/${targets.length}`;
      let tries = 0;
      speak(w.en);
      $$('.hide').forEach(b => b.addEventListener('click', () => {
        const right = b.dataset.w === w.en;
        if (!tries) track('find', unitOf(w), right);
        if (!right) {
          tries++;
          wrong.add(w);
          sfx.wrong();
          b.disabled = true;
          b.classList.add('gone');
          $('#told').textContent = `Đó là ${b.dataset.w}, tìm tiếp nhé`;
          speak(b.dataset.w);
          return;
        }
        sfx.right();
        points += Math.max(2, 10 - tries * 3);
        $('#points').textContent = points;
        $$('.hide').forEach(x => { x.disabled = true; });
        b.classList.add('found');
        $('#told').textContent = 'Tìm thấy rồi';
        setTimeout(() => { if (b.isConnected) { at++; hide(); } }, 1200);
      }));
    })();
  }

  function memory(words, board, exit) {
    const cards = shuffle(words.flatMap(w => [{ w, face: 'pic' }, { w, face: 'word' }]));
    const seen = new Set();
    let moves = 0;
    let left = words.length;
    let open = [];
    let lapses = 0;
    let busy = false;
    arena(ASKS.memory, `<div class="memory">${cards.map((c, i) => `<button type="button" class="flip" data-i="${i}" aria-label="Thẻ ${i + 1}, đang úp"><span class="front" aria-hidden="true">?</span><span class="face" aria-hidden="true">${c.face === 'pic' ? pic(c.w.en) : text(c.w.en)}</span></button>`).join('')}</div>`, exit);
    const score = () => Math.max(10, words.length * 20 - lapses * 5);
    const info = () => { $('#info').textContent = `${moves} lượt lật`; $('#points').textContent = (words.length - left) * 20 - Math.min(lapses * 5, (words.length - left) * 10); };
    info();
    $$('.flip').forEach(b => b.addEventListener('click', async () => {
      if (busy || b.classList.contains('up')) return;
      const c = cards[b.dataset.i];
      b.classList.add('up');
      b.setAttribute('aria-label', c.face === 'pic' ? `Hình ${c.w.vi}` : `Từ ${c.w.en}`);
      speak(c.w.en);
      open.push(b);
      if (open.length < 2) return;
      const [x, y] = open;
      open = [];
      moves++;
      const a = cards[x.dataset.i];
      if (a.w === c.w) {
        left--;
        sfx.right();
        [x, y].forEach(el => { el.classList.add('ok'); });
        track('match', unitOf(c.w), true);
        info();
        if (!left) { await wait(1100); if (b.isConnected) board(Math.max(1, words.length - Math.floor(lapses / 2)), words.length, new Set(), score()); }
        return;
      }
      // Chỉ trừ điểm khi thẻ đúng đã từng được lật mà bé quên.
      if (seen.has(`${a.w.en}|${a.face === 'pic' ? 'word' : 'pic'}`)) lapses++;
      busy = true;
      await wait(1100);
      busy = false;
      [x, y].forEach(el => { seen.add(`${cards[el.dataset.i].w.en}|${cards[el.dataset.i].face}`); el.classList.remove('up'); el.setAttribute('aria-label', `Thẻ ${Number(el.dataset.i) + 1}, đang úp`); });
      if (b.isConnected) info();
    }));
  }

  function racing(all, board, exit) {
    const wrong = new Set();
    let left = 60;
    let right = 0;
    let total = 0;
    let points = 0;
    let combo = 0;
    let deck = [];
    let now = null;
    let timer = 0;
    arena(ASKS.race, `<div class="race"><div class="word-card" id="card"><button type="button" class="btn" id="go">Bắt đầu 60 giây</button></div>
      <div class="row"><button type="button" class="btn no" id="no" disabled>✗ Sai</button><button type="button" class="btn ok" id="yes" disabled>✓ Đúng</button></div></div>`, exit, () => clearInterval(timer));
    const info = () => { $('#info').textContent = `Còn ${left} giây`; $('#points').textContent = points; };
    const deal = () => {
      if (!deck.length) deck = shuffle(all);
      const w = deck.pop();
      const truth = Math.random() < .5;
      const other = shuffle(TOPIC_WORDS.get(w.topic.id).filter(o => o !== w && o.vi !== w.vi))[0];
      now = { w, truth };
      $('#card').innerHTML = `${pic(w.en, w.vi)}<h2 lang="en">${truth ? w.en : other.en}</h2>`;
      speak(truth ? w.en : other.en);
    };
    const answer = yes => {
      if (!now) return;
      const { w, truth } = now;
      const ok = yes === truth;
      total++;
      track('flash', unitOf(w), ok);
      if (ok) { right++; combo++; points += combo >= 5 ? 15 : 10; sfx.right(); } else { combo = 0; wrong.add(w); sfx.wrong(); shake($('#card')); }
      $('#told').textContent = ok ? 'Đúng' : `Sai, đây là ${w.en}`;
      info();
      deal();
    };
    info();
    $('#go').focus({ preventScroll: true });
    $('#go').addEventListener('click', () => {
      $('#yes').disabled = $('#no').disabled = false;
      const end = Date.now() + 6e4;
      deal();
      timer = setInterval(() => {
        left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        if (left) { info(); return; }
        clearInterval(timer);
        board(right, Math.max(1, total), wrong, points);
      }, 250);
    });
    $('#yes').addEventListener('click', () => answer(true));
    $('#no').addEventListener('click', () => answer(false));
    document.onkeydown = e => { if (e.key === 'ArrowLeft') answer(false); else if (e.key === 'ArrowRight') answer(true); };
  }

  main.addEventListener('click', e => {
    const alive = e.target.closest('.alive');
    if (alive) App.enliven(alive, alive.dataset.say);
    const b = e.target.closest('[data-vi]');
    if (b) App.speakVi(b.dataset.vi);
  });

  return { slides, art, artOf, artName, spot, wordQuestions, letterQuestions, orderable, simple, BLEND, has, card, letterCard, repeat, startLesson, startReview, startGame, actOut, face, quiz, results, parade, GAMES, unitOf, knows };
})();
