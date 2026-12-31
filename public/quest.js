// Trò chơi luyện nhớ. Từ nào bé quên thì được dạy lại ngay, rồi quay lại sau vài lượt cho tới khi bé tự nhớ ra.
const Quest = (() => {
  'use strict';

  const { $, $$, esc, shuffle, byEn, pic, icon, speaker, speak, speakVi, meter, bip, sfx, show, focusHead, track, TOPIC_WORDS } = App;
  const wait = ms => new Promise(done => { setTimeout(done, ms); });
  const COMEBACKS = 3; // quên ba lần thì để hôm khác ôn tiếp, không giữ bé lại
  const senior = () => App.saved.age === 7;
  const clash = (a, b) => a === b || a.vi === b.vi || SIMILAR.some(s => s.includes(a.en) && s.includes(b.en));
  // n từ khác hẳn các từ đã có, lấy trong bài trước rồi mới mượn từ cùng chủ đề.
  function others(taken, pool, n) {
    const out = [];
    const near = taken[0].topic ? TOPIC_WORDS.get(taken[0].topic.id) : [];
    for (const w of [...shuffle(pool), ...shuffle(near), ...shuffle(App.WORDS)]) {
      if (out.length === n) break;
      if (w.topic && ![...taken, ...out].some(o => clash(o, w))) out.push(w);
    }
    return out;
  }

  /* Hàng đợi chung. ask(lượt, answer) vẽ một lượt; answer(kết quả từng món) báo nhớ hay quên. */
  function recall(items, { size = () => 1, ask, finish }) {
    const queue = items.map(it => ({ it, miss: 0 }));
    let learned = 0;
    const wrong = new Set();
    let solid = 0;
    let turn = 0;
    (function next() {
      if (!queue.length) { finish({ total: items.length, right: items.length - wrong.size, solid, wrong }); return; }
      const batch = queue.splice(0, size(learned));
      ask(batch, { learned, total: items.length, turn: turn++ }, marks => {
        batch.forEach((x, i) => {
          if (marks[i]) { learned++; if (x.miss < 2) solid++; return; }
          x.miss++;
          if (marks[i] === false) wrong.add(x.it); // null: chưa quên, nhưng chưa nhớ đủ cả chuỗi nên cũng gặp lại
          if (x.miss <= COMEBACKS) queue.splice(Math.min(2, queue.length), 0, x);
        });
        next();
      });
    })();
  }

  function frame(ask, at, exit, body) {
    show(`<div class="stage quiz"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button>${meter(at.learned, at.total, `Đã nhớ ${at.learned} trên ${at.total}`)}<span class="mute">Nhớ ${at.learned}/${at.total}</span></div>
      ${App.asker(heading(ask))}<div id="play" class="quest">${body}</div><div role="status" id="told"></div></div>`, 'Trò chơi');
    $('#exit').addEventListener('click', () => { exit(); focusHead(); });
    focusHead();
  }
  const heading = ask => `${ASKS[ask]} <button type="button" class="read-vi" data-vi="${ASKS[ask]}" aria-label="Đọc câu hỏi">${icon.help}</button>`;
  // Bé 5–6 tuổi được nghe lời hướng dẫn ở lượt đầu.
  const intro = async (ask, first) => { const box = $('#play'); if (first && App.saved.age === 5) await speakVi(ASKS[ask]); return box.isConnected; };
  function told(ok, img, text, sound, next) {
    const box = $('#told');
    box.innerHTML = `<article class="told ${ok ? 'ok' : 'no'}">${pic(img)}<div><strong>${ok ? '✓ Bé nhớ rồi!' : 'Mình xem lại nhé, lát nữa gặp lại!'}</strong><p>${text}</p><p class="turn" role="status"></p></div>
      ${sound ? `<button type="button" class="btn line small repeat" data-repeat="${esc(sound)}">Bé nhắc lại</button>` : ''}<button type="button" class="btn" id="next">Tiếp</button></article>`;
    App.mood(ok);
    sfx[ok ? 'right' : 'wrong']();
    if (sound) setTimeout(() => { if (box.isConnected) speak(sound); }, 350);
    $('#next').addEventListener('click', next);
    $('#next').focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest' });
  }
  const nudge = b => { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); };
  const line = w => `<b lang="en">${esc(w.en)}</b>: ${esc(w.vi)}`;
  const unit = w => w.topic?.id ?? null;

  /* Nghe cả chuỗi từ rồi lấy đủ các hình trên kệ. Chuỗi dài dần: 2, 3, rồi 4 từ. */
  function fetch(words, finish, exit) {
    const long = senior() ? 4 : 3;
    recall(words, {
      finish,
      size: learned => Math.min(long, 2 + Math.floor(learned / 3)),
      ask(batch, at, answer) {
        const goals = batch.map(x => x.it);
        const shelf = shuffle([...goals, ...others(goals, words, 6 - goals.length)]);
        frame('fetch', at, exit, `<div class="row">${speaker(goals[0].en, 'Nghe lại').replace(/data-say="[^"]*"/, 'id="again"').replace('class="say', 'class="say big')}<span class="slots-left" aria-label="Cần lấy ${goals.length} hình">${goals.map(() => '<i></i>').join('')}</span></div>
          <div class="opts pics three">${shelf.map((w, i) => `<button type="button" class="opt" data-w="${esc(w.en)}" aria-label="Hình ${i + 1}">${pic(w.en)}</button>`).join('')}</div>`);
        const box = $('#play');
        const got = new Set();
        let over = false;
        let talk = 0;
        const call = async () => { const mine = ++talk; for (const w of goals) { if (mine !== talk || over || !box.isConnected || !await speak(w.en)) return; await wait(350); } };
        const end = marks => {
          over = true;
          $$('.opt').forEach(b => { b.disabled = true; if (goals.some(w => w.en === b.dataset.w)) b.classList.add('ok'); });
          goals.forEach((w, i) => { if (!batch[i].miss) track('listen', unit(w), marks[i] !== false); });
          const lost = goals.find((w, i) => marks[i] === false);
          told(!lost, (lost || goals[0]).en, goals.map(line).join(', '), (lost || goals.at(-1)).en, () => answer(marks));
        };
        $('#again').addEventListener('click', call);
        $$('.opt').forEach(b => b.addEventListener('click', () => {
          if (over || got.has(b.dataset.w)) return;
          const w = goals.find(g => g.en === b.dataset.w);
          if (!w) { talk++; b.classList.add('no'); end(goals.map(g => (got.has(g.en) ? null : false))); return; }
          got.add(w.en);
          b.classList.add('ok');
          $('.slots-left i:not(.on)').classList.add('on');
          sfx.tap();
          if (got.size === goals.length) end(goals.map(() => true));
        }));
        intro('fetch', !at.turn).then(ok => { if (ok) call(); });
      },
    });
  }

  /* Nhìn năm hình, một hình biến mất. Bé tự nói tên trước, rồi mới chọn hoặc ghép từ. */
  function gone(words, finish, exit) {
    recall(words, {
      finish,
      ask([x], at, answer) {
        const w = x.it;
        const set = shuffle([w, ...others([w], words, 4)]);
        const board = hidden => `<div class="five">${set.map(o => (o === hidden ? '<span class="lost" role="img" aria-label="Chỗ trống">?</span>' : `<button type="button" data-say="${esc(o.en)}" data-w="${esc(o.en)}" aria-label="Hình ${esc(o.vi)}">${pic(o.en)}</button>`)).join('')}</div>`;
        frame('gone', at, exit, `${board()}<button type="button" class="btn" id="cover">Bé nhớ rồi, che lại nào</button>`);
        const box = $('#play');
        let looking = true;
        const end = ok => {
          if (!x.miss) track(senior() ? 'keys' : 'read', unit(w), ok);
          $$('#answer-box button').forEach(b => { b.disabled = true; });
          $('.lost').outerHTML = `<span class="found">${pic(w.en)}</span>`;
          told(ok, w.en, line(w), w.en, () => answer([ok]));
        };
        $('#cover').addEventListener('click', () => {
          looking = false;
          App.hush();
          $('#title').innerHTML = heading('lost');
          box.innerHTML = `${board(w)}<div id="answer-box"><button type="button" class="btn" id="said">Bé nói rồi</button></div>`;
          if (App.saved.age === 5 && !at.turn) speakVi(ASKS.lost);
          $('#said').addEventListener('click', () => { App.hush(); if (senior() && Play.simple(w)) spell(w, end); else choose(w, set, end); });
          $('#said').focus({ preventScroll: true });
        });
        intro('gone', !at.turn).then(async ok => {
          for (const o of ok ? set : []) {
            if (!looking || !box.isConnected) return;
            const b = $(`.five [data-w="${o.en}"]`);
            b.classList.add('lit');
            const go = await speak(o.en);
            b.classList.remove('lit');
            if (!go) return;
          }
        });
      },
    });
  }
  function choose(w, set, end) {
    $('#answer-box').innerHTML = `<div class="opts">${shuffle(set).map(o => `<div class="heard"><button type="button" class="opt" data-w="${esc(o.en)}" lang="en">${esc(o.en)}</button>${speaker(o.en)}</div>`).join('')}</div>`;
    $$('#answer-box .opt').forEach(b => b.addEventListener('click', () => {
      const ok = b.dataset.w === w.en;
      b.classList.add(ok ? 'ok' : 'no');
      if (!ok) $(`#answer-box .opt[data-w="${w.en}"]`).classList.add('ok');
      end(ok);
    }));
  }
  // Ghép từng chữ. Nhầm một lần thì thử lại, nhầm lần thứ hai thì xem lại từ.
  function spell(w, end) {
    const word = w.en.toLowerCase();
    let at = 0;
    let slips = 0;
    $('#answer-box').innerHTML = `<div class="tiles slots" role="group" aria-label="Từ của bé" lang="en"></div><div class="tiles bank" role="group" aria-label="Các chữ để chọn" lang="en">${shuffle([...word]).map(c => `<button type="button" class="tile">${c}</button>`).join('')}</div>`;
    const paint = all => { $('.slots').innerHTML = [...word].map((c, i) => `<span class="slot ${i < at || all ? '' : 'gap'}">${i < at || all ? c : '<span aria-label="chỗ trống">&nbsp;</span>'}</span>`).join(''); };
    const put = b => {
      if (b.disabled) return;
      if (b.textContent !== word[at]) { slips++; nudge(b); if (slips > 1) finishUp(false); return; }
      sfx.tap();
      b.disabled = true;
      at++;
      paint();
      if (at === word.length) finishUp(true);
    };
    const finishUp = ok => { document.onkeydown = null; paint(true); end(ok); };
    $$('.bank .tile').forEach(b => b.addEventListener('click', () => put(b)));
    document.onkeydown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key)) return;
      const b = $$('.bank .tile').find(k => !k.disabled && k.textContent === e.key.toLowerCase()) || $$('.bank .tile').find(k => !k.disabled);
      if (b) { e.preventDefault(); put(b); }
    };
    paint();
  }

  /* Xếp từ thành câu để Hà Phương qua sông. Có từ thừa, mỗi từ đúng là một nhịp cầu. */
  const FORMS = { is: 'are', are: 'is', am: 'is', has: 'have', have: 'has', like: 'likes', likes: 'like', a: 'an', an: 'a' };
  const parts = en => en.replace(/[.!?]$/, '').split(' ');
  const fits = en => !/[,;:]|[.!?] /.test(en) && parts(en).length > 2 && parts(en).length < 8 && new Set(parts(en)).size === parts(en).length;
  const fromWord = w => ({ w, en: w.ex, vi: w.exVi, img: w.en });
  // Câu mẫu của một điểm ngữ pháp, đều có sẵn giọng đọc.
  const fromGrammar = id => [...GRAMMAR[id].say, ...GRAMMAR[id].drills.filter(d => d[0].includes('___')).map(([en, a, , vi, img]) => [en.replace('___', a).replace(/ \([^)]*\)/, ''), vi, img])]
    .filter(([en, , img]) => img && fits(en)).map(([en, vi, img]) => ({ en, vi, img }));
  function bridge(lines, finish, exit) {
    const done = r => finish({ ...r, wrong: new Set([...r.wrong].map(s => s.w).filter(Boolean)) });
    recall(lines, {
      finish: done,
      ask([x], at, answer) {
        const s = x.it;
        const goal = parts(s.en);
        const bait = shuffle(lines.map(l => l.w).filter(w => w && w !== s.w && /^[a-z]+$/.test(w.en) && !(s.w && clash(w, s.w)) && !Play.has(s.en, w.en)).map(w => w.en)).slice(0, 1);
        const form = goal.find(g => FORMS[g] && !goal.includes(FORMS[g]) && !/\b(fish|sheep|deer)\b/i.test(s.en));
        if (senior() && form) bait.push(FORMS[form]);
        const help = !senior() || x.miss > 0; // bé lớn tự đặt câu, quên rồi mới được nghe trước
        frame('bridge', at, exit, `<div class="ask">${Play.art(s.img)}<div class="row"><span>${esc(s.vi)}</span>${help ? speaker(s.en) + speaker(s.en, 'Nghe chậm', true) : ''}</div></div>
          <div class="river"><div class="walker">${bip('happy')}</div><div class="planks" role="group" aria-label="Câu của bé" lang="en">${goal.map(() => '<i></i>').join('')}</div></div>
          <div class="tiles bank" role="group" aria-label="Các từ để chọn" lang="en">${shuffle([...goal, ...bait]).map(t => `<button type="button" class="tile">${esc(t)}</button>`).join('')}</div>`);
        let n = 0;
        let slips = 0;
        const walk = () => { $('.walker').style.setProperty('--go', n / goal.length); };
        const end = ok => {
          if (!x.miss) track('order', s.w ? unit(s.w) : null, ok);
          $$('.bank .tile').forEach(b => { b.disabled = true; });
          $$('.planks i').forEach((p, i) => { p.textContent = goal[i]; p.className = 'on'; });
          told(ok, Play.artName(s.img), `<span lang="en">${esc(s.en)}</span><br>${esc(s.vi)}`, s.en, () => answer([ok]));
        };
        $$('.bank .tile').forEach(b => b.addEventListener('click', () => {
          if (b.textContent !== goal[n]) { slips++; nudge(b); if (slips > 1) end(false); else speakVi(ASKS.almost); return; }
          const p = $$('.planks i')[n];
          p.textContent = goal[n];
          p.className = 'on';
          b.disabled = true;
          sfx.tap();
          n++;
          walk();
          if (n === goal.length) end(true); else $('.bank .tile:not(:disabled)').focus({ preventScroll: true });
        }));
        intro('bridge', !at.turn).then(ok => { if (ok && help && !n) speak(s.en); });
      },
    });
  }

  /* Nghe lệnh rồi đặt đồ đúng chỗ: chạm đồ vật, rồi chạm chỗ đặt. */
  const HOW = { in: 'trong', on: 'trên', under: 'dưới' };
  function place(n, finish, exit) {
    const list = shuffle(ORDERS.filter(o => (senior() ? o.length === 2 : o.length === 1))).slice(0, n);
    recall(list, {
      finish: r => finish({ ...r, wrong: new Set() }),
      ask([x], at, answer) {
        const order = x.it;
        const text = orderText(order);
        const spots = [...new Set([...order.map(o => o[2]), ...shuffle(['table', 'chair', 'box'])])].slice(0, 2);
        const things = shuffle([...new Set([...order.map(o => o[0]), ...shuffle(ORDERS.flat().map(o => o[0]))])].slice(0, 4));
        const top = b => (['table', 'chair', 'bed'].includes(b) ? 'on' : 'in');
        const vi = en => byEn.get(en).vi;
        frame('place', at, exit, `<div class="row">${speaker(text).replace('class="say', 'class="say big')}${speaker(text, 'Nghe chậm', true)}</div>
          <div class="yard">${spots.map(b => `<div class="nook">${pic(b)}${[top(b), 'under'].map(how => `<button type="button" class="spot ${how}" data-at="${how}/${b}" aria-label="Đặt ${HOW[how]} ${esc(vi(b))}"></button>`).join('')}</div>`).join('')}</div>
          <div class="things" role="group" aria-label="Đồ vật">${things.map(t => `<button type="button" class="opt" data-w="${esc(t)}" aria-pressed="false" aria-label="${esc(vi(t))}">${pic(t)}</button>`).join('')}</div><p class="mute">Chạm một món đồ, rồi chạm vào ô để đặt.</p>`);
        let held = null;
        const left = [...order];
        const end = ok => {
          if (!x.miss) track('sent', null, ok);
          order.forEach(([a, how, b]) => { const spot = $(`.spot[data-at="${how}/${b}"]`); spot.innerHTML = pic(a); spot.classList.add('ok'); });
          $$('.spot, .things .opt').forEach(b => { b.disabled = true; });
          told(ok, order[0][0], `<span lang="en">${text}</span><br>${order.map(([a, how, b]) => `Đặt ${esc(vi(a))} ${HOW[how]} ${esc(vi(b))}`).join(', ')}.`, text, () => answer([ok]));
        };
        $$('.things .opt').forEach(b => b.addEventListener('click', () => {
          held?.setAttribute('aria-pressed', 'false');
          held = held === b ? null : b;
          held?.setAttribute('aria-pressed', 'true');
          sfx.tap();
        }));
        $$('.spot').forEach(s => s.addEventListener('click', () => {
          if (!held) { $$('.things .opt').forEach(nudge); return; }
          const i = left.findIndex(([a, how, b]) => a === held.dataset.w && s.dataset.at === `${how}/${b}`);
          if (i < 0) { nudge(s); end(false); return; }
          left.splice(i, 1);
          s.innerHTML = pic(held.dataset.w);
          s.disabled = true;
          held.disabled = true;
          held.setAttribute('aria-pressed', 'false');
          held = null;
          sfx.tap();
          if (!left.length) end(true);
        }));
        intro('place', !at.turn).then(ok => { if (ok) speak(text); });
      },
    });
  }

  return { fetch, gone, bridge, place, fits, fromWord, fromGrammar };
})();
