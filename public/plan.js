// Các trang của chương trình học: buổi hôm nay, lịch, bài học, đánh giá, đặt lịch, báo cáo. Phần tính toán nằm ở course.js.
const Plan = (() => {
  'use strict';

  const { $, $$, esc, shuffle, pic, speaker, meter, bip, speak, sfx, show, focusHead, reward, grade, byEn, today, LETTERS } = App;
  const { ALL, KINDS: STEP, LOADS, SKILLS, data, isDone, doneDay } = Course;
  const { head, wordGrid, guard } = Pages;
  const DAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const at = n => new Date(n * 864e5);
  const dm = n => `${at(n).getUTCDate()}/${at(n).getUTCMonth() + 1}`;
  const dayName = n => (n === today() ? 'Hôm nay' : n === today() + 1 ? 'Ngày mai' : DAYS[Course.dow(n)]);
  const iso = n => at(n).toISOString().slice(0, 10);
  const imgOf = Course.imgOf;
  const abc = App.UNITS.find(u => u.id === 'chu-cai').lessons;
  const lessonsOf = p => p.items.filter(it => !it.test);
  const place = it => `Học phần ${it.m?.n ?? 1}: ${it.m?.title ?? it.p.title}`;
  const doneStars = p => p.items.filter(isDone).length;
  const allOf = x => Course.counted(x.items).length; // số bài tính vào tiến độ của chương trình hay học phần
  // Bé 3–4 tuổi có góc riêng, nên các trang này ở phía sau cổng của ba mẹ.
  const forParent = then => (App.saved.age === 3 ? guard(then, 'Lịch học của bé', 'Khu này dành cho ba mẹ. Mời ba mẹ trả lời một phép tính.') : then());

  const links = now => `<nav class="chips plan-nav" aria-label="Chương trình học">${[['#hoc', 'Hôm nay'], ['#lich', 'Lịch'], ['#chuong-trinh', 'Chương trình'], ['#dat-lich', 'Đặt lịch'], ['#bao-cao', 'Báo cáo']].map(([h, t]) => `<a href="${h}"${h === now ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;

  /* Buổi học hôm nay */
  const FACE = { review: 'ui-brain', fun: 'ui-brain' };
  function taskRow(t, next) {
    const open = t.item ? Course.isOpen(t.item) : true;
    const where = t.item ? (t.item.test ? t.item.m?.title ?? '' : t.item.title) : 'Chơi lại các từ đã học';
    return `<li class="${t.done ? 'done' : t === next ? 'now' : ''}">${pic(FACE[t.step.k] || t.step.img)}<div><b>${t.step.title}</b><span>${where ? `${where} · ` : ''}${t.step.min} phút${t.step.opt ? ' · tùy thích' : ''}</span></div>
      ${t.done ? `<a class="tag ok" href="${Course.hrefOf(t)}">✓ Đã xong</a>` : open ? `<a class="btn small${t === next ? '' : ' line'}" href="${Course.hrefOf(t)}" aria-label="Bắt đầu: ${esc(t.step.title)}">Bắt đầu</a>` : '<span class="tag">Mở sau</span>'}</li>`;
  }
  const BASICS = 'Nếu bé mới bắt đầu học tiếng Anh, <a href="#chuong-trinh-B">chương trình 5–6 tuổi</a> dạy chữ cái và từ cơ bản, vào học sẽ dễ hơn.';
  // Tranh của bài: các từ sắp học đứng trong khung cảnh của bài, Hà Phương chờ sẵn.
  function lessonScene(it) {
    const names = it.letters ? it.letters.map(l => l.en) : Course.vocab(it).map(w => (it.u === 'abc' ? LETTERS.find(l => l.letter === w)?.en : w)).concat(it.old.map(w => w.en));
    const items = [...new Set(names)].slice(0, 4).map((en, k) => [pic(en), [27, 46, 65, 83][k], [9, 15, 8, 14][k], 15]);
    return App.scene(App.viewOf([...it.words, ...it.old].filter(w => w.topic), it.letters || it.u === 'abc' ? 'classroom' : World.viewOf(it.m)), [[bip('happy', 'HI!'), 4, 5, 21], ...items], 'wide');
  }
  const entryName = e => (e.r ? 'Buổi ôn vui' : e.item.title);
  function dayPage() {
    const p = Course.program();
    if (!p) { choosePage(); return; }
    const { plan } = data();
    const { tasks, planned } = Course.todayTasks();
    const next = tasks.find(t => !t.done);
    const done = tasks.filter(t => t.done).length;
    const mins = tasks.reduce((n, t) => n + t.step.min, 0);
    const left = tasks.filter(t => !t.done).reduce((n, t) => n + t.step.min, 0);
    const now = today();
    const week = Course.calendar(Course.monday(now), Course.monday(now) + 6);
    const all = week.flatMap(d => d.entries);
    const soon = plan && !plan.pause ? Course.calendar(now + 1, now + 21).filter(d => d.entries.length).slice(0, 3) : [];
    const coming = Course.pending(p).find(it => !tasks.some(t => t.item === it));
    const items = [...new Set(tasks.map(t => t.item).filter(Boolean))];
    show(`<div class="page">${head('Buổi học hôm nay', `${DAYS[Course.dow(now)]}, ${dm(now)} · ${p.title}`, 'ui-target')}${links('#hoc')}
      ${next?.item ? `<a class="lesson-scene" href="${Course.hrefOf(next)}" aria-label="Học: ${esc(next.item.title)}">${lessonScene(next.item)}<span class="lesson-name"><b>${next.item.title}</b><small>${World.placeOf(next.item.m)}</small></span></a>` : ''}
      ${!plan ? `<div class="note row between"><p>Chưa có lịch học. Ba mẹ chọn ngày học và số phút, app sẽ xếp bài cho từng ngày.</p><a class="btn small" href="#dat-lich">Đặt lịch học</a></div>`
        : plan.pause ? '<div class="note row between"><p>Lịch đang tạm dừng. Bé vẫn học được bài kế tiếp nếu thích.</p><a class="btn small" href="#dat-lich">Tiếp tục lịch</a></div>'
          : plan.start > now ? `<div class="note"><p>Lịch bắt đầu từ ${DAYS[Course.dow(plan.start)]} ${dm(plan.start)}. Bé học thử trước cũng được.</p></div>`
            : !planned ? '<div class="note"><p>Hôm nay là ngày nghỉ. Bé thích thì học trước bài kế tiếp, không học cũng không sao.</p></div>' : ''}
      ${p.id !== 'A' && !p.items.some(it => it.steps.some((_, i) => doneDay(it.id, i))) && !Course.lastTest(p.start.id) ? `<div class="note row between"><p>Chưa rõ bé nên bắt đầu từ đâu? Bé làm vài câu ngắn, app sẽ gợi ý học phần vừa sức.${p.id === 'C' ? ` ${BASICS}` : ''}</p><a class="btn small line" href="#mo-${p.start.id}">Xem bé đang ở đâu</a></div>` : ''}
      ${tasks.length ? `<section class="panel day-plan"><div class="row between"><h2>${done === tasks.length ? 'Xong buổi hôm nay rồi, giỏi quá!' : done ? 'Mình học tiếp nào' : planned ? 'Kế hoạch hôm nay' : 'Bài kế tiếp'}</h2>${next ? `<a class="btn" href="${Course.hrefOf(next)}">${done ? 'Học tiếp' : 'Bắt đầu học'}</a>` : ''}</div>
        <div class="day-meter">${meter(done, tasks.length, `Xong ${done} trên ${tasks.length} hoạt động`)}<span>Xong ${done}/${tasks.length} hoạt động · ${left ? `còn khoảng ${left} phút` : `khoảng ${mins} phút`}</span></div>
        <ol class="tasks">${tasks.map(t => taskRow(t, next)).join('')}</ol>
        ${items.map(it => `<p class="aim"><b>${it.title}:</b> ${Course.goalsOf(it).join('. ')}. <a href="#mo-${it.id}">Xem bài</a></p>`).join('')}</section>` : `<section class="panel"><h2>Bé đã học hết ${p.title.toLowerCase()}!</h2><p>Mình có thể ôn lại bài bất kỳ, hoặc chuyển sang chương trình tiếp theo.</p><a class="btn" href="#chuong-trinh">Xem chương trình</a></section>`}
      ${!next && coming ? `<section class="panel row between coming"><div class="row">${pic(imgOf(coming))}<div><b>Bài kế tiếp: ${coming.title}</b><br><span class="mute">Bé muốn học thêm thì mở luôn được.</span></div></div><a class="btn line small" href="#mo-${coming.id}">Mở bài</a></section>` : ''}
      ${plan ? `<section><h2>Tuần này</h2><div class="day-meter">${meter(all.filter(e => e.ok).length, all.length, `Xong ${all.filter(e => e.ok).length} trên ${all.length} phần học trong tuần`)}<span>Xong ${all.filter(e => e.ok).length}/${all.length} phần học trong tuần</span></div>${strip(week)}</section>` : ''}
      ${soon.length ? `<section><h2>Sắp tới</h2><ul class="soon">${soon.map(d => `<li><b>${dayName(d.d)}, ${dm(d.d)}</b>${d.entries.map(e => `<span>${pic(e.r ? 'ui-brain' : imgOf(e.item))}${entryName(e)}</span>`).join('')}</li>`).join('')}</ul></section>` : ''}</div>`, 'Buổi học hôm nay');
  }
  const stateOf = d => (!d.entries.length ? 'rest' : d.entries.every(e => e.ok) ? 'done' : d.state === 'past' ? 'missed' : d.entries.some(e => e.ok) ? 'part' : 'plan');
  const STATE = { rest: 'Nghỉ', done: '✓ Xong', missed: 'Đã dời', part: 'Đang học', plan: 'Có bài' };
  const strip = week => `<ol class="week-strip">${week.map(d => `<li class="${stateOf(d)}${d.state === 'today' ? ' today-cell' : ''}"><a href="#lich-ngay-${d.d}"><b>${SHORT[Course.dow(d.d)]}</b><span>${dm(d.d)}</span><small>${d.extra.length && !d.entries.length ? '✓ Học thêm' : STATE[stateOf(d)]}</small></a></li>`).join('')}</ol>`;

  function choosePage() {
    show(`<div class="page">${head('Chọn chương trình học', 'Mỗi chương trình có 12 học phần, học lần lượt từ dễ đến khó. Ba mẹ chọn theo tuổi, đổi lại lúc nào cũng được.', 'ui-target')}
      <ul class="programs">${PROGRAMS.map(p => `<li style="--h:${p.hue}">${pic(p.cover)}<h2>${p.title}</h2><p lang="en">${p.en}</p><p>${p.advice}</p><ul class="dots">${p.goals.map(g => `<li>${g}</li>`).join('')}</ul><p class="mute">${lessonsOf(p).length} bài học, ${p.items.length - lessonsOf(p).length} bài đánh giá</p>
        <button type="button" class="btn" data-pick="${p.id}">Chọn chương trình này</button><a href="#chuong-trinh-${p.id}">Xem 12 học phần</a></li>`).join('')}</ul></div>`, 'Chọn chương trình học');
    $$('[data-pick]').forEach(b => b.addEventListener('click', () => { pick(b.dataset.pick); location.hash = 'dat-lich'; }));
  }
  // Đang ở trang chủ đầy đủ thì giữ nguyên trang chủ, chỉ ghi lại chương trình.
  function pick(id) {
    const p = PROGRAMS.find(x => x.id === id);
    data().prog = id;
    if (App.saved.age) App.saved.age = p.age;
    App.save();
  }

  /* Chương trình: chặng, học phần, bài */
  function programPage(id) {
    const mine = Course.program();
    const p = PROGRAMS.find(x => x.id === id) || mine;
    if (!p) { choosePage(); return; }
    const ends = p === mine ? Course.milestones(p) : new Map();
    const next = Course.nextItem(p);
    const words = new Set(p.items.flatMap(Course.vocab));
    const row = it => {
      const open = Course.isOpen(it);
      const n = it.need.filter(i => doneDay(it.id, i)).length;
      const say = isDone(it) ? '✓ Xong' : it === next ? (n ? `${n}/${it.need.length}` : 'Học bài này') : Course.isExtra(it) ? 'Bài học thêm' : open ? 'Mở' : 'Chờ bài trước';
      return `<li><a href="#mo-${it.id}" class="${it === next ? 'now' : ''}${open ? '' : ' shut'}">${pic(imgOf(it))}<div><b>${it.title}</b><span${it.words.length ? ' lang="en"' : ''}>${it.words.length ? it.words.map(w => w.en ?? w).join(', ') : `khoảng ${it.min} phút`}</span></div><span class="tag${isDone(it) ? ' ok' : ''}">${say}</span></a></li>`;
    };
    show(`<div class="page" style="--h:${p.hue}">${head(p.title, `<span lang="en">${p.en}</span> · ${p.level}`, p.cover)}${links('#chuong-trinh')}
      <nav class="chips" aria-label="Chọn chương trình">${PROGRAMS.map(x => `<a href="#chuong-trinh-${x.id}"${x === p ? ' aria-current="true"' : ''}>${x.title.replace('Chương trình ', '')}</a>`).join('')}</nav>
      <section class="panel"><div class="day-meter">${meter(doneStars(p), allOf(p), `Xong ${doneStars(p)} trên ${allOf(p)} bài`)}<span>Xong ${doneStars(p)}/${allOf(p)} bài · ${lessonsOf(p).length} bài học, ${words.size} ${p.id === 'A' ? 'từ và chữ cái' : 'từ'}</span></div>
        <p>${p.advice}</p><h2>Học xong bé có thể</h2><ul class="dots">${p.goals.map(g => `<li>${g}</li>`).join('')}</ul>
        <p class="mute">Mục tiêu để theo dõi, không phải điều kiện để qua bài. Chương trình do app tự soạn, không phải chứng chỉ hay chuẩn của tổ chức nào.</p>
        <div class="row start">${p === mine ? '' : `<button type="button" class="btn" id="pick">Chọn chương trình này</button>`}<a class="btn line" href="#mo-${p.start.id}">${Course.lastTest(p.start.id) ? 'Làm lại bài xếp chỗ' : 'Xem bé đang ở đâu'}</a></div></section>
      ${p.phases.map((name, k) => `<section><h2>Chặng ${k + 1}: ${name}</h2><div class="modules">${p.modules.slice(k * 4, k * 4 + 4).map(m => {
        const n = m.items.filter(isDone).length;
        return `<details class="panel module"${m.items.includes(next) ? ' open' : ''}><summary>${pic(m.cover)}<span><b>${m.n}. ${m.title}</b><span lang="en">${m.en}</span>${meter(n, allOf(m), `Xong ${n} trên ${allOf(m)} bài`)}<small>${n === allOf(m) ? '✓ Đã xong' : `${n}/${allOf(m)} bài`}${ends.has(m) ? ` · dự kiến xong ${dm(ends.get(m))}` : ''}</small></span></summary>
          <ul class="dots">${m.goals.map(g => `<li>${g}</li>`).join('')}</ul><ol class="lessons">${m.items.map(row).join('')}</ol></details>`;
      }).join('')}</div></section>`).join('')}</div>`, p.title);
    $('#pick')?.addEventListener('click', () => { pick(p.id); location.hash = 'dat-lich'; });
  }

  /* Trang một bài */
  function lessonPage(it) {
    const open = Course.isOpen(it);
    const next = Course.nextItem(it.p);
    const words = it.words;
    const face = it.p.id !== 'A' ? wordGrid(words) : words.length ? `<div class="related">${words.map(w => `<button type="button" data-say="${esc(w)}">${/^[A-Z]$/.test(w) ? `<b class="glyph small" lang="en">${w}</b>` : pic(w)}<span lang="en">${w}</span></button>`).join('')}</div>` : '';
    const last = it.test ? Course.lastTest(it.id) : null;
    show(`<div class="page narrow" style="--h:${it.p.hue}"><a class="back" href="#chuong-trinh-${it.p.id}">${it.p.title}</a>
      ${head(it.title, it.start ? 'Vài câu ngắn, dễ trước khó sau. Bé trả lời chưa được cũng không sao.' : `${place(it)} · khoảng ${it.min} phút`, imgOf(it))}
      ${it.test ? '' : `<div class="lesson-scene">${lessonScene(it)}</div>`}
      <section class="panel"><h2>${it.test ? 'Mục đích' : 'Sau bài này bé có thể'}</h2><ul class="dots">${Course.goalsOf(it).map(g => `<li>${g}</li>`).join('')}</ul></section>
      ${open ? '' : `<div class="note row between"><p>Bài này mở sau khi học xong các bài trước.</p>${next ? `<a class="btn small" href="#mo-${next.id}">Mở bài “${next.title}”</a>` : ''}</div>`}
      <section class="panel"><h2>Các hoạt động</h2><ol class="tasks">${it.steps.map((step, i) => { const t = { id: it.id, i, step, item: it, done: !!doneDay(it.id, i) }; return taskRow(t, open && it.steps.findIndex((s, k) => !s.opt && !doneDay(it.id, k)) === i ? t : null); }).join('')}</ol></section>
      ${last ? resultPanel(it, last) : ''}${words.length ? `<section><h2>Từ mới</h2>${face}</section>` : ''}${it.letters ? `<section><h2>Chữ và từ trong bài</h2><div class="related">${it.letters.map(l => `<button type="button" data-say="${l.en}">${pic(l.en)}<span lang="en">${l.letter}${l.letter.toLowerCase()} ${l.en}</span></button>`).join('')}</div></section>` : ''}${it.old.length ? `<section><h2>Từ ôn lại</h2>${wordGrid(it.old)}</section>` : ''}</div>`, it.title);
  }

  /* Chạy một hoạt động. Mỗi loại dùng lại thẻ từ, câu hỏi và trò chơi sẵn có. */
  function onward(it, i) {
    const rest = it?.need.find(k => k !== i && !doneDay(it.id, k));
    if (rest !== undefined) return { href: `#lam-${it.id}.${rest}`, text: it.steps[rest].title, img: it.steps[rest].img };
    const t = Course.nextTask();
    return t ? { href: Course.hrefOf(t), text: t.step.title, img: t.step.img } : null;
  }
  const HOME = { href: '#nha-ha-phuong', text: 'Về nhà Hà Phương' }; // hết việc hôm nay thì về chào Hà Phương
  function runPage(rest) {
    const cut = rest.lastIndexOf('.');
    const id = rest.slice(0, cut);
    const i = Number(rest.slice(cut + 1));
    if (id.startsWith('R.')) { funReview(id); return; }
    const it = ALL.get(id);
    if (!it?.steps[i]) { location.hash = 'hoc'; return; }
    if (!Course.isOpen(it)) { if (it.p.id === 'A') location.hash = 'be-hoc'; else lessonPage(it); return; }
    if (it.p.id === 'A') { runTiny(it, i); return; }
    const step = it.steps[i];
    App.setView(App.viewOf([...it.words, ...it.old, ...(it.sounds || [])], it.letters ? 'classroom' : World.viewOf(it.m)));
    const now = { it, i, step, done: () => Course.mark(id, i), next: () => onward(it, i) || HOME, exit: () => { location.hash = Course.todayTasks().tasks.some(t => t.item === it) ? 'hoc' : `mo-${id}`; } };
    RUN[step.k](now, step.arg);
  }
  // Ghi nhớ kết quả của từng từ: từ mới học hoặc đến hạn mới lên mức, từ sai thì mai gặp lại.
  const learn = (words, wrong) => words.forEach(w => { if (wrong.has(w)) grade(w, false); else if (!App.met(w) || App.saved.words[w.en][1] <= today()) grade(w, true); });
  // Màn hình kết thúc của hoạt động không chấm điểm.
  function cheer(now, xp, text) {
    now.done();
    reward(xp);
    const next = now.next();
    show(`<div class="stage end">${bip('cheer', 'GOOD!')}<h1>${text}</h1>${Play.parade(now.it.words || [])}<p>Bé được cộng ${xp} điểm.</p>${isDone(now.it) ? `<p><b>Xong cả bài “${now.it.title}” rồi!</b></p>` : ''}${World.note()}
      <div class="row foot"><a class="btn" href="${next.href}">${next.text}</a><button type="button" class="btn line" id="exit">Nghỉ một chút</button></div></div>`, now.step.title);
    $('#exit').addEventListener('click', () => { now.exit(); focusHead(); });
    App.confetti();
    sfx.win();
    focusHead();
  }
  const quizOf = (now, questions, { words = [], base = 4 } = {}) => {
    const again = () => quizOf(now, questions, { words, base });
    Play.quiz(questions, { exit: now.exit, retry: true, finish({ wrong, right }) { learn(words, wrong); now.done(); return { xp: base + right, again, next: now.next(), words: now.it.words }; } });
  };
  const withPic = list => list.filter(w => w.topic);
  // Đủ từ để chơi: từ của bài trước, rồi mới mượn từ đã học trước đó.
  const enough = (it, n) => {
    const fill = pick => { const own = [...pick(it.words), ...pick(it.old), ...pick(it.sounds)]; return [...new Set([...own, ...shuffle(pick(it.before)).slice(0, Math.max(0, n - own.length))])]; };
    const list = fill(withPic);
    return list.length < 4 ? fill(x => x) : list;
  };
  const sayCard = (en, vi, img, extra = '', shown = en, art = `<div class="art">${img}</div>`) => `<article class="word-card">${art}<p class="say-line" lang="en">${shown}</p><p class="mute">${vi}</p>${extra}
    <div class="row">${speaker(en)}${speaker(en, 'Nghe chậm', true)}<button type="button" class="btn small repeat" data-repeat="${esc(en)}">Bé nhắc lại</button></div><p class="turn" role="status"></p></article>`;
  const stage = (now, title, body) => { show(`<div class="stage quiz"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button><span class="mute">${now.it.title}</span></div><h1>${title}</h1>${body}</div>`, title); $('#exit').addEventListener('click', () => { now.exit(); focusHead(); }); };

  const GAMES = { B: ['noi-hinh', 'lay-do', 'tim-hinh', 'bien-mat', 'chu-thieu', 'xay-cau', 'lat-the', 'nghe-cau'], C: ['xep-chu', 'bien-mat', 'xay-cau', 'lat-the', 'lay-do', 'danh-van', 'nghe-cau', 'xep-cau'] };
  function gameFor(it, words) {
    if (withPic(words).length < 4) return 'do-vui'; // từ trong hội thoại không hợp với trò tìm hình
    const list = GAMES[it.p.id];
    const id = list[it.at % list.length];
    const fits = { 'chu-thieu': Play.simple, 'xep-chu': Play.simple, 'danh-van': w => Play.simple(w) && w.en.length <= 7, 'xep-cau': Play.orderable, 'xay-cau': w => Quest.fits(w.ex) }[id];
    return fits && words.filter(fits).length < 4 ? 'noi-hinh' : id;
  }
  // Từ cho bài trò chơi: từ bé từng quên, từ đến hạn ôn, rồi tới từ của học phần này.
  function memoryWords(it, n, fit = () => true) {
    const own = new Set(Course.counted(it.m.items).flatMap(l => [...l.words, ...(l.sounds || [])]));
    const box = w => App.saved.words[w.en];
    const list = [...new Set([...own, ...it.before])].filter(w => w.topic && fit(w));
    const met = list.filter(App.met);
    const rank = w => (box(w)?.[0] === 0 ? 0 : own.has(w) ? 1 : box(w)?.[1] <= today() ? 2 : 3);
    const best = shuffle(met.length >= n ? met : list).sort((a, b) => rank(a) - rank(b));
    const old = best.filter(w => !own.has(w) && rank(w) === 2).slice(0, 2); // chừa chỗ cho từ cũ đến hạn
    return [...best.filter(w => !old.includes(w)).slice(0, n - old.length), ...old];
  }
  // Chỉ xong khi bé tự nhớ được phần lớn. Chưa được thì mời chơi thêm một lượt, lượt hai luôn được tính.
  const tried = new Set();
  function quest(now, words, start) {
    const key = `${now.it.id}.${now.i}`;
    start(({ right, total, solid, wrong }) => {
      learn(words, wrong);
      const again = () => RUN[now.step.k](now, now.step.arg);
      if (solid / total < .7 && !tried.has(key)) {
        tried.add(key);
        show(`<div class="stage end">${bip('happy', 'AGAIN!')}<h1>Bé nhớ được ${solid} trên ${total} rồi!</h1><p>Mình chơi thêm một lượt cho nhớ lâu nhé.</p><div class="row foot"><button type="button" class="btn" id="again">Chơi lượt nữa</button><button type="button" class="btn line" id="exit">Nghỉ một chút</button></div></div>`, now.step.title);
        $('#again').addEventListener('click', again);
        $('#exit').addEventListener('click', () => { now.exit(); focusHead(); });
        focusHead();
        return;
      }
      tried.delete(key);
      now.done();
      Play.results({ right, total, percent: Math.round(right / total * 100), wrong, xp: 5 + right, again, next: now.next() }, now.exit);
    }, now.exit);
  }
  const RUN = {
    review(now, upto) {
      const { it } = now;
      if (upto) { quizOf(now, Play.letterQuestions(shuffle(abc.slice(0, upto).flatMap(l => l.letters)).slice(0, 5)).slice(0, 6), { base: 3 }); return; }
      const box = w => App.saved.words[w.en]?.[0] ?? 1;
      const dueNow = w => App.met(w) && App.saved.words[w.en][1] <= today();
      const list = [...new Set([...it.old, ...shuffle(it.before.filter(dueNow)).sort((a, b) => box(a) - box(b)), ...shuffle(it.before.slice(-24))])].slice(0, 6);
      quizOf(now, Play.wordQuestions(list, 1, it.p.age).slice(0, list.length), { words: list, base: 3 });
    },
    // Cứ hai, ba thẻ mới thì hỏi lại một từ vừa gặp, để bé tự nhớ chứ không chỉ xem.
    cards(now) {
      const { words } = now.it;
      const checks = shuffle(words);
      const items = [];
      words.forEach((w, k) => {
        items.push({ w });
        const met = words.slice(0, k + 1);
        if (k && (k % 2 === 0 || k === words.length - 1)) { const c = checks.findIndex(x => met.includes(x)); items.push({ w: checks.splice(c, 1)[0], met }); }
      });
      const peek = ({ w, met }) => `<div class="quiz peek">${App.asker(ASKS.listen)}<div class="row">${speaker(w.en, 'Nghe lại').replace('class="say', 'class="say big')}</div><div class="opts pics ${met.length > 2 ? 'three' : ''}">${shuffle([w, ...shuffle(met.filter(o => o !== w)).slice(0, 2)]).map(o => `<button type="button" class="opt" data-w="${esc(o.en)}" aria-label="Hình ${esc(o.vi)}">${pic(o.en)}</button>`).join('')}</div><p role="status" id="tip" class="mute"></p></div>`;
      Play.slides(items, x => (x.met ? peek(x) : Play.card(x.w)), x => x.w.en, { title: now.step.title, exit: now.exit, last: 'Xong', done: () => cheer(now, 4, `Bé vừa gặp ${words.length} từ mới!`), ready(x, next) {
        if (!x.met) return;
        next.disabled = true;
        $$('.peek .opt').forEach(b => b.addEventListener('click', () => {
          const got = b.dataset.w === x.w.en;
          speak(b.dataset.w);
          if (!got) { b.disabled = true; $(`.peek .opt[data-w="${x.w.en}"]`).classList.add('hint'); $('#tip').textContent = `Đó là “${byEn.get(b.dataset.w).vi}”. Mình tìm “${x.w.vi}” nhé.`; setTimeout(() => { if (b.isConnected && next.disabled) speak(x.w.en); }, 1300); return; }
          $$('.peek .opt').forEach(o => { o.disabled = true; });
          b.classList.add('ok');
          App.enliven(b, x.w.en);
          App.mood(true);
          sfx.right();
          $('#tip').textContent = `${x.w.en}: ${x.w.vi}`;
          next.disabled = false;
          next.focus({ preventScroll: true });
        }));
      } });
    },
    // Lượt đầu nói theo, lượt sau chỉ còn hình: bé tự nói câu rồi mới nghe lại.
    say(now) {
      const words = [...now.it.words, ...now.it.old].slice(0, 8);
      const items = [...words.map(w => ({ w })), ...shuffle(words).slice(0, 3).map(w => ({ w, alone: true }))];
      const mark = w => (Play.has(w.ex, w.en) ? w.ex.replace(new RegExp(`\\b${w.en}\\b`, 'i'), '<mark>$&</mark>') : w.ex);
      Play.slides(items, ({ w, alone }) => (alone
        ? `<div class="quiz">${App.asker(ASKS.recall)}<article class="word-card">${Play.artOf(w)}<p class="mute">${w.exVi}</p><button type="button" class="btn" id="reveal">Bé nói rồi, nghe lại</button><div id="full"></div></article></div>`
        : sayCard(w.ex, w.exVi, '', '', mark(w), Play.artOf(w))), x => (x.alone ? '' : x.w.ex), { title: now.step.title, exit: now.exit, last: 'Xong', done: () => cheer(now, 4, 'Bé tự nói được câu rồi!'), ready({ w, alone }, next) {
        if (!alone) return;
        if (App.saved.age === 5) App.speakVi(ASKS.recall);
        next.disabled = true;
        $('#reveal').focus({ preventScroll: true });
        $('#reveal').addEventListener('click', e => {
          e.currentTarget.remove();
          $('#full').innerHTML = `<p class="say-line" lang="en">${mark(w)}</p><div class="row">${speaker(w.ex)}${speaker(w.ex, 'Nghe chậm', true)}</div>`;
          App.mood(true);
          speak(w.ex);
          next.disabled = false;
          next.focus({ preventScroll: true });
        });
      } });
    },
    // Luyện có trợ giúp: chọn nhầm thì được gợi ý và thử lại, không tính điểm.
    guide(now) {
      const words = shuffle(now.it.words);
      const pool = enough(now.it, 6);
      const rounds = [...words.map(w => ({ w, kind: 'hear' })), ...words.filter(w => Play.has(w.ex, w.en)).map(w => ({ w, kind: 'gap' }))];
      let k = 0;
      (function ask() {
        const { w, kind } = rounds[k];
        const gap = kind === 'gap';
        const others = shuffle((pool.length > 2 ? pool : App.groupOf(w)).filter(o => o !== w && o.vi !== w.vi && !SIMILAR.some(s => s.includes(w.en) && s.includes(o.en)) && !Play.has(w.ex, o.en))).slice(0, gap ? 1 : 2);
        const line = w.ex.replace(new RegExp(`\\b${w.en}\\b`, 'i'), '<b>_____</b>');
        show(`<div class="stage quiz"><div class="bar"><button type="button" class="close" id="exit" aria-label="Thoát">✕</button>${meter(k, rounds.length, `Câu ${k + 1} trên ${rounds.length}`)}<span class="mute">${k + 1}/${rounds.length}</span></div>
          ${App.asker(gap ? ASKS.gap : ASKS.listen)}<div class="ask">${gap ? `${pic(w.en, w.vi, 'big')}<p class="line" lang="en">${line}</p><p class="mute">${w.exVi}</p>` : `<div class="row"><span lang="en">${w.en}</span>${speaker(w.en)}${speaker(w.en, 'Nghe chậm', true)}</div>`}</div>
          <div class="opts ${gap ? '' : 'pics three'}">${shuffle([w, ...others]).map(o => `<button type="button" class="opt" data-w="${esc(o.en)}"${gap ? ' lang="en"' : ` aria-label="Hình ${esc(o.vi)}"`}>${gap ? o.en : pic(o.en)}</button>`).join('')}</div><p role="status" id="tip" class="mute"></p></div>`, now.step.title);
        $('#exit').addEventListener('click', () => { now.exit(); focusHead(); });
        focusHead();
        speak(w.en);
        let over = false;
        $$('.opt').forEach(b => b.addEventListener('click', async () => {
          if (over) return;
          if (b.dataset.w !== w.en) {
            b.disabled = true;
            $(`.opt[data-w="${w.en}"]`).classList.add('hint');
            $('#tip').textContent = gap ? `Từ mình cần có nghĩa là “${w.vi}”. Bé thử lại nhé.` : `Đó là “${byEn.get(b.dataset.w).vi}”. Mình tìm “${w.vi}” nhé.`;
            speak(w.en);
            return;
          }
          over = true;
          b.classList.add('ok');
          App.mood(true);
          sfx.right();
          await new Promise(ok => { setTimeout(ok, 300); });
          await speak(gap ? w.ex : w.en);
          if (!b.isConnected) return;
          k++;
          if (k < rounds.length) ask(); else cheer(now, 5, 'Bé làm được rồi!');
        }));
      })();
    },
    game(now) {
      const words = enough(now.it, 5);
      Play.startGame(gameFor(now.it, words), '', now.exit, { words, done: now.done, next: now.next });
    },
    work(now) { quizOf(now, Play.wordQuestions(now.it.words, now.it.p.id === 'B' ? 1 : 3, now.it.p.age), { words: now.it.words, base: 5 }); },
    video(now, id) {
      const v = VIDEOS.find(x => x.id === id);
      stage(now, `<span lang="en">${esc(v.title)}</span>`, `<div class="player"></div><p>${v.about}</p><div class="row foot"><button type="button" class="btn" id="seen">Bé xem xong rồi</button><button type="button" class="btn line" id="later">Bỏ qua</button></div>`);
      App.tube($('.player'), v.id, v.title, () => { $('.player').innerHTML = `<div>${bip('cheer', 'BYE!')}</div>`; });
      $('#seen').addEventListener('click', () => { App.saved.videos[id] = today(); cheer(now, 3, 'Xem video xong rồi!'); });
      $('#later').addEventListener('click', () => { location.hash = now.next().href; });
    },
    letters(now, n) {
      Play.slides(abc[n].letters, Play.letterCard, l => l.letter, { title: now.step.title, exit: now.exit, last: 'Xong', done: () => cheer(now, 4, `Bé vừa gặp ${abc[n].letters.length} chữ cái!`) });
    },
    lsay(now, n) {
      Play.slides(abc[n].letters, l => `<article class="word-card"><p class="glyph" lang="en">${l.letter}<span>${l.letter.toLowerCase()}</span></p><p>Nghe âm rồi nói theo ba lần nhé.</p><div class="row">${speaker(`sound:${l.sound}`, `Âm của chữ ${l.letter}`)}<button type="button" class="btn small repeat" data-repeat="sound:${l.sound}">Bé nhắc lại</button></div><p class="turn" role="status"></p>
        <button type="button" class="letter-word" data-say="${l.en}">${pic(l.en, l.vi)}<span><b lang="en">${l.en}</b><br>${l.vi}</span></button></article>`, l => `sound:${l.sound}`, { title: now.step.title, exit: now.exit, last: 'Xong', done: () => cheer(now, 4, 'Bé nói âm rất hay!') });
    },
    lwork(now, n) {
      const again = () => RUN.lwork(now, n);
      Play.quiz(Play.letterQuestions(abc[n].letters), { exit: now.exit, retry: true, finish({ percent, right }) {
        const { done } = App.saved;
        done[abc[n].key] = Math.max(Number(done[abc[n].key]) || 0, percent); // cùng một bài với mục Bảng chữ cái
        now.done();
        return { xp: 5 + right, again, next: now.next() };
      } });
    },
    phonics(now, id) {
      const p = PHONICS[id];
      const words = p.words.split(', ').map(en => byEn.get(en));
      const mark = w => { const [from, size] = Play.spot(w.en, id); const tail = id.includes('_') ? w.en.lastIndexOf('e') : -1; return [...w.en].map((c, k) => (k >= from && k < from + size ? `<mark>${c}</mark>` : k === tail ? `<i>${c}</i>` : c)).join(''); };
      Play.slides(words, w => `<article class="word-card"><p class="note">${p.about}</p><div class="art">${pic(w.en, w.vi)}</div><h2 class="spell" lang="en">${mark(w)}</h2><p class="vi">${w.vi}</p><div class="row">${speaker(w.en)}${speaker(w.en, 'Nghe chậm', true)}<button type="button" class="btn small repeat" data-repeat="${esc(w.en)}">Bé nhắc lại</button></div><p class="turn" role="status"></p></article>`,
        w => w.en, { title: now.step.title, exit: now.exit, done: () => quizOf(now, shuffle(words).map((w, k) => ({ type: k % 3 === 2 ? 'hear' : 'pattern', w, spell: id }))) });
    },
    grammar(now, id) {
      const g = GRAMMAR[id];
      Play.slides(g.say, ([en, vi, img]) => sayCard(en, vi, Play.art(img), `<p class="note">${g.rule}</p>`), s => s[0], { title: now.step.title, exit: now.exit, done: () => quizOf(now, shuffle(g.drills).map(drill)) });
    },
    text(now, id) {
      const t = TEXTS[id];
      stage(now, `<span lang="en">${t.en}</span>`, `<div class="word-card reading"><ul class="illustrated">${t.lines.map(([en, vi], k) => `<li>${lineArt(id, k)}${speaker(en)}<div><p lang="en">${en}</p><details><summary>Nghĩa</summary>${vi}</details></div></li>`).join('')}</ul></div>
        <p>Bé tự đọc trước, câu nào khó thì bấm loa.</p><div class="row foot"><button type="button" class="btn line" id="all">Nghe cả bài</button><button type="button" class="btn" id="go">Trả lời câu hỏi</button></div>`);
      focusHead();
      $('#all').addEventListener('click', () => readAll(t));
      $('#go').addEventListener('click', () => quizOf(now, asksOf(t, true), { base: 5 }));
    },
    hear(now, id) {
      const t = TEXTS[id];
      stage(now, 'Nghe rồi trả lời', `<div class="word-card">${pic(t.img)}<p>Bấm loa để nghe cả đoạn. Nghe mấy lần cũng được.</p><button type="button" class="btn big" id="all">Nghe</button></div>
        <details><summary>Xem chữ nếu khó quá</summary><p class="passage" lang="en">${t.lines.map(l => l[0]).join(' ')}</p></details><div class="row foot"><button type="button" class="btn" id="go">Trả lời câu hỏi</button></div>`);
      focusHead();
      $('#all').addEventListener('click', () => readAll(t));
      $('#go').addEventListener('click', () => quizOf(now, asksOf(t, false), { base: 5 }));
    },
    sounds(now) {
      const kinds = now.it.p.id === 'B' ? ['listen', 'pic', 'hear'] : ['read', 'spell', 'pic', 'spell'];
      const words = shuffle(now.it.sounds).slice(0, 8);
      quizOf(now, words.map((w, k) => ({ type: kinds[k % kinds.length] === 'spell' && !Play.simple(w) ? 'hear' : kinds[k % kinds.length], w })), { words });
    },
    line(now) {
      const kinds = now.it.p.id === 'B' ? ['sent', 'sent', 'read'] : ['order', 'read', 'sent'];
      const words = shuffle(withPic(now.it.before.slice(-40))).slice(0, 6);
      quizOf(now, words.map((w, k) => ({ type: kinds[k % 3] === 'order' && !Play.orderable(w) ? 'read' : kinds[k % 3], w })), { words });
    },
    talk(now, id) { Play.actOut(LESSONS.find(l => l.id === id), now.exit, () => { now.done(); return { next: now.next() }; }); },
    story(now, id) { Pages.storyPage(STORIES.find(s => s.id === id), { exit: now.exit, after: () => { now.done(); return { next: now.next() }; } }); },
    blend(now) { quizOf(now, shuffle(Play.BLEND).slice(0, 5).map(w => ({ type: 'blend', w }))); },
    // Viết theo mẫu: không chấm, chữ bé viết không được lưu lại.
    frame(now, id) {
      const f = FRAMES[id];
      stage(now, f.title, `${pic(f.img, '', 'big')}<form class="frame">${f.lines.map(([line, hint], k) => { const [a, b] = line.split('___'); return `<label><span lang="en">${a}</span><input class="field" name="l${k}" lang="en" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${hint}"><span lang="en">${b}</span></label>`; }).join('')}
        <p role="status" id="tip" class="mute">Bé viết bằng tiếng Anh. Ba mẹ đọc cùng bé, app không chấm bài viết.</p><button class="btn">Xem bài của bé</button></form>`);
      focusHead();
      const kept = $('form');
      kept.addEventListener('submit', e => {
        e.preventDefault();
        const vals = f.lines.map((_, k) => kept.elements[`l${k}`].value.trim());
        if (vals.some(v => !v)) { $('#tip').textContent = 'Còn chỗ trống, bé viết thêm nhé.'; kept.elements[`l${vals.findIndex(v => !v)}`].focus(); return; }
        const lines = f.lines.map(([line], k) => line.replace('___', () => vals[k].replace(/\.+$/, '')));
        stage(now, 'Bài viết của bé', `<div class="word-card reading">${pic(f.img)}<ul>${lines.map(l => `<li>${speaker(l)}<p lang="en">${esc(l)}</p></li>`).join('')}</ul></div><p>Bé đọc to cả bài cho ba mẹ nghe nhé.</p><div class="row foot"><button type="button" class="btn" id="go">Đọc xong rồi</button></div>`);
        focusHead();
        $('#go').addEventListener('click', () => cheer(now, 10, 'Bé viết được cả đoạn rồi!'));
      });
    },
    fetch(now) { const words = memoryWords(now.it, now.it.p.id === 'B' ? 6 : 8); quest(now, words, (end, exit) => Quest.fetch(words, end, exit)); },
    gone(now) { const words = memoryWords(now.it, 5); quest(now, words, (end, exit) => Quest.gone(words, end, exit)); },
    bridge(now, id) {
      const lines = id ? shuffle(Quest.fromGrammar(id)).slice(0, 2) : [];
      lines.push(...memoryWords(now.it, 5 - lines.length, w => Quest.fits(w.ex) && !lines.some(l => l.en === w.ex)).map(Quest.fromWord));
      quest(now, lines.map(l => l.w).filter(Boolean), (end, exit) => Quest.bridge(shuffle(lines), end, exit));
    },
    place(now) { quest(now, [], (end, exit) => Quest.place(5, end, exit)); },
    test(now) { bigTest(now); },
  };
  const drill = ([en, right, others, vi, img]) => ({ type: en.includes('___') ? 'gap' : 'choose', en, right, others, vi, img, skill: 'line' });
  const asksOf = (t, withText) => t.ask.map(([en, vi, right, others]) => ({ type: 'choose', en, vi, right, others, img: withText ? '' : t.img, text: withText ? t.lines.map(l => l[0]).join(' ') : '', skill: withText ? 'read' : 'hear' }));
  const lineArt = (id, k) => { const img = LINE_ART[id]?.[k]; return img && img !== '-' ? pic(img) : '<span class="pic"></span>'; };
  // Đọc đến câu nào thì câu đó sáng lên.
  async function readAll(t) {
    const b = $('#all');
    b.disabled = true;
    const rows = $$('.illustrated li');
    for (const [k, [en]] of t.lines.entries()) {
      rows.forEach((r, i) => r.classList.toggle('lit', i === k));
      if (!b.isConnected || !await speak(en)) break;
    }
    rows.forEach(r => r.classList.remove('lit'));
    b.disabled = false;
  }

  /* Buổi ôn vui cuối tuần */
  function funReview(id) {
    const p = Course.program();
    const done = () => Course.mark(id, 0);
    const words = p ? Course.recentWords(p) : [];
    if (!p) { location.hash = 'hoc'; return; }
    if (p.id === 'A') {
      const last = lessonsOf(p).filter(isDone).slice(-4);
      const letters = last.at(-1)?.u === 'abc';
      const units = last.filter(l => (l.u === 'abc') === letters);
      tinyRun({ mix: units.slice(-3).map(unitOf), id: 'on', scene: 'meadow', title: 'Ôn vui', hue: 45, letters }, ['find', 'basket', 'hide'][today() % 3], done, null);
      return;
    }
    const now = { it: { title: 'Buổi ôn vui', need: [] }, step: { title: 'Buổi ôn vui' }, done, next: () => HOME, exit: () => { location.hash = 'hoc'; } };
    if (words.length < 4) {
      const letters = lessonsOf(p).filter(isDone).flatMap(l => l.letters || []);
      quizOf(now, Play.letterQuestions(shuffle(letters.length ? letters : LETTERS).slice(0, 5)));
      return;
    }
    const weak = words.filter(w => App.saved.words[w.en]?.[0] === 0);
    const list = [...new Set([...weak, ...shuffle(words)])].slice(0, 10);
    quizOf(now, Play.wordQuestions(list, 1, p.age).slice(0, list.length), { words: list });
  }

  /* Góc 3–4 tuổi */
  function unitOf(l) {
    if (l.mix) return { mix: l.mix.map(m => { const [id, list] = m.split(': '); return { ...TODDLER.find(u => u.id === id), words: list.split(', ') }; }) };
    const base = TODDLER.find(u => u.id === l.u);
    if (base.letters) return { ...base, only: l.words };
    return { ...base, words: l.words.length ? l.words : base.words };
  }
  const fix = u => (u.mix ? { ...u, mix: u.mix.map(fix) } : u.letters ? u : { ...u, words: u.words.map(w => (Array.isArray(w) ? w : TODDLER.find(x => x.id === u.id).words.find(b => Array.isArray(b) && b[0] === w) || w)) });
  function tinyRun(u, act, done, next) {
    Tiny.run({ ...fix(u), cover: 'ui-target', back: '#be-hoc', course: { done, next: () => next?.() || { href: '#nha-ha-phuong', img: 'house' } } }, act);
  }
  const tinyItems = l => Tiny.itemsOf(fix(unitOf(l)));
  function runTiny(it, i) {
    const s = it.steps[i];
    const done = () => Course.mark(it.id, i);
    const next = () => onward(it, i);
    if (s.k === 'test') { tinyTest(it); return; }
    const base = it.mix ? { id: 'on', title: it.title, scene: 'meadow', hue: 45 } : TODDLER.find(u => u.id === it.u);
    let u = { ...base, ...unitOf(it) };
    if (s.k === 'count') u = TODDLER.find(x => x.id === 'so');
    // Trò nghe và ghép có thêm vài từ của bài trước, để bé gặp lại từ cũ.
    if (['find', 'same', 'pop'].includes(s.k) && !it.mix && it.u !== 'abc') {
      const need = Math.max(0, (s.k === 'pop' ? 6 : 5) - (it.words.length || 5));
      const before = lessonsOf(it.p).slice(0, lessonsOf(it.p).indexOf(it)).filter(l => l.u !== 'abc' && l.words.length && !l.mix).reverse();
      const mix = [unitOf(it)];
      let n = need;
      for (const l of before) { if (!n) break; const words = l.words.slice(0, n); n -= words.length; mix.push({ ...unitOf(l), words }); }
      u = { ...base, mix };
    }
    tinyRun(u, s.k === 'song' ? `song:${s.arg}` : s.k, done, next);
  }
  function tinyTest(it) {
    const rounds = shuffle(it.mods.flatMap(m => Course.counted(m.items).filter(l => l.u && l.words.length).flatMap(l => tinyItems(l).map(x => ({ x, m, u: l.u })))));
    const per = it.start ? 1 : Math.max(1, Math.ceil((it.mods.length > 4 ? 12 : 8) / it.mods.length));
    const mods = it.mods.filter(m => rounds.some(r => r.m === m));
    const list = mods.flatMap(m => rounds.filter(r => r.m === m).slice(0, Math.min(per, it.mods.length === 1 ? 6 : per))).slice(0, 12).map((r, k) => {
      const all = rounds.filter(o => (o.u === 'abc') === (r.u === 'abc')).filter(o => o.u === r.u || mods.length === 1).map(o => o.x);
      return { it: r.x, m: r.m, all, kind: r.x.cry && k % 2 ? 'cry' : r.u !== 'abc' && k % 3 === 2 ? 'hear' : 'picture' };
    });
    Tiny.check(list, it.title, '#be-hoc', (tally, done) => {
      const lost = done.find(r => !r.ok);
      tinyFinish(it, () => Course.saveTest(it, tally, { w: done.filter(r => !r.ok).map(r => r.it.id), ...(it.start ? { m: lost ? lost.m.n : 12 } : {}) }));
    });
  }
  const tinyFinish = (it, done) => Tiny.finish({ id: 'on', cover: 'ui-target', back: '#be-hoc', hue: 45, course: { done, next: () => onward(it, 0) || { href: '#nha-ha-phuong', img: 'house' } } }, '');
  function tinyToday() {
    if (Course.program()?.id !== 'A') { location.hash = 'be'; return; }
    const { tasks } = Course.todayTasks();
    const next = tasks.find(t => !t.done);
    const more = !next && Course.nextItem(Course.program());
    const list = more && !tasks.length ? more.need.map(i => ({ id: more.id, i, step: more.steps[i], item: more })) : tasks;
    const cover = (next || list[0])?.item;
    const img = cover ? imgOf(cover) : 'ui-party';
    Tiny.page(`<div class="cover today-cover">${pic(img)}${bip(next ? 'happy' : 'cheer', next ? 'HI!' : 'YAY!')}</div>
      <ul class="acts">${list.map(t => `<li><a class="act ${t === next ? 'now' : ''}" href="${Course.hrefOf(t)}" aria-label="${t.step.title}">${pic(t.step.img)}${t.done ? `<i>${pic('ui-star')}</i>` : ''}</a></li>`).join('')}</ul>`, 'Bài hôm nay', { hue: 45 });
    App.speakVi(next ? GUIDE.today : GUIDE.done);
  }

  /* Bài đánh giá 5–8 tuổi */
  const LEVEL = n => (n >= .8 ? 'Rất vững' : n >= .5 ? 'Đang tiến bộ' : 'Cần chơi thêm');
  function questionsOf(it) {
    const { p } = it;
    const letterOf = m => Course.counted(m.items).flatMap(l => l.letters || []);
    const args = (m, k) => Course.counted(m.items).flatMap(l => l.steps.filter(s => s.k === k).map(s => s.arg));
    const make = (m, n, big) => {
      const out = [];
      const words = shuffle(withPic([...new Set(Course.moduleWords(m))]));
      const kinds = p.id === 'B' ? [['listen', 'hear'], ['pic', 'word'], ['sent', 'hear'], ['missing', 'sound']] : [['meaning', 'word'], ['sent', 'hear'], ['read', 'read'], ['spell', 'write'], ['order', 'line'], ['hear', 'hear']];
      words.slice(0, n).forEach((w, k) => {
        let [type, skill] = kinds[k % kinds.length];
        if (['missing', 'spell'].includes(type) && !Play.simple(w)) [type, skill] = ['hear', 'hear'];
        if (type === 'order' && !Play.orderable(w)) [type, skill] = ['read', 'read'];
        out.push({ type, w, skill, m });
      });
      if (p.id === 'B' && letterOf(m).length) out.push(...shuffle(Play.letterQuestions(letterOf(m))).slice(0, big ? 3 : 6).map(q => ({ ...q, skill: 'sound', m })));
      if (big) return out;
      args(m, 'phonics').slice(0, 2).forEach(id => { const w = byEn.get(shuffle(PHONICS[id].words.split(', '))[0]); out.push({ type: 'pattern', w, spell: id, skill: 'sound', m }); });
      args(m, 'grammar').slice(0, 2).forEach(id => out.push(...shuffle(GRAMMAR[id].drills).slice(0, 2).map(d => ({ ...drill(d), m }))));
      const [read] = [...args(m, 'text'), ...args(m, 'hear')];
      if (read) out.push(...shuffle(asksOf(TEXTS[read], true)).slice(0, 2).map(q => ({ ...q, m })));
      if (p.id === 'C') { const w = words.find(x => Play.orderable(x) && x.ex.length < 26); if (w) out.push({ type: 'write', w, skill: 'write', m }); }
      return out;
    };
    if (it.start) return p.modules.flatMap(m => make(m, 2, true).slice(0, 2));
    if (it.mods.length === 1) return make(it.mods[0], 6, false);
    const list = it.mods.flatMap(m => make(m, it.mods.length === 4 ? 3 : 2, true).slice(0, it.mods.length === 4 ? 3 : 2));
    const last = it.mods.flatMap(m => make(m, 0, false)).filter(q => ['line', 'read', 'write'].includes(q.skill));
    return [...list, ...['line', 'read', 'write'].flatMap(k => shuffle(last.filter(q => q.skill === k)).slice(0, 2))];
  }
  function bigTest(now) {
    const { it } = now;
    const tally = {};
    const byModule = new Map();
    const list = questionsOf(it);
    const note = (q, right) => {
      const [r, t] = tally[q.skill] || [0, 0];
      tally[q.skill] = [r + (right ? 1 : 0), t + 1];
      const [a, b] = byModule.get(q.m) || [0, 0];
      byModule.set(q.m, [a + (right ? 1 : 0), b + 1]);
      return it.start && b === 1 && a + (right ? 1 : 0) === 0; // xếp chỗ: tới học phần bé chưa biết gì thì dừng, không hỏi khó thêm
    };
    Play.quiz(list, { exit: now.exit, note, finish: ({ wrong }) => ({ show() {
      wrong.forEach(w => grade(w, false));
      const end = () => {
        const weak = [...byModule].find(([, [r, t]]) => r < t)?.[0];
        Course.saveTest(it, tally, { w: [...wrong].map(w => w.en), ...(it.start ? { m: (weak || it.p.modules.at(-1)).n } : {}) });
        const fresh = reward(15);
        show(`<div class="page narrow test-end">${bip('cheer', 'WOW!')}<h1>Bé làm xong rồi, giỏi lắm!</h1>${resultPanel(it, Course.lastTest(it.id))}${fresh.map(b => `<div class="new-badge">${pic(b.img)}<p><b>Huy hiệu mới: ${b.title}</b><br>${b.about}</p></div>`).join('')}
          <div class="row"><a class="btn" href="${it.start ? '#dat-lich' : now.next().href}">${it.start ? 'Ba mẹ đặt lịch học' : now.next().text}</a>${it.start || now.next() !== HOME ? '<a class="btn line" href="#hoc">Xem buổi hôm nay</a>' : ''}</div></div>`, it.title);
        App.confetti();
        sfx.win();
        focusHead();
      };
      if (it.start) end(); else speakTest(now, withPic(it.mods.flatMap(Course.moduleWords)), tally, end);
    } }) });
  }
  // Phần nói: app không chấm phát âm, ba mẹ hoặc bé tự đánh dấu.
  function speakTest(now, words, tally, end) {
    const list = shuffle([...new Set(words)]).slice(0, 2);
    if (!list.length) { end(); return; }
    let k = 0;
    (function ask() {
      const w = list[k];
      stage(now, 'Bé nói câu này nhé', `${sayCard(w.ex, w.exVi, pic(w.en, w.vi))}<p>Bé nghe được rõ và nói lại được chưa? Ba mẹ hoặc bé tự chọn.</p><div class="row foot"><button type="button" class="btn line" data-ok="">Cần luyện thêm</button><button type="button" class="btn" data-ok="1">Nói được rồi</button></div>`);
      focusHead();
      speak(w.ex);
      $$('[data-ok]').forEach(b => b.addEventListener('click', () => {
        const [r, t] = tally.speak || [0, 0];
        tally.speak = [r + (b.dataset.ok ? 1 : 0), t + 1];
        k++;
        if (k < list.length) ask(); else end();
      }));
    })();
  }
  const skillRows = sum => `<ul class="skills wide">${Object.keys(SKILLS).filter(k => sum[k]?.[1]).map(k => { const [r, t] = sum[k]; return `<li><span>${SKILLS[k]}</span>${meter(r, t, `${SKILLS[k]}: ${r} trên ${t}`)}<b>${LEVEL(r / t)}</b><small class="mute">${r}/${t}${k === 'speak' ? ' tự đánh dấu' : ''}</small></li>`; }).join('')}</ul>`;
  const resultPanel = (it, t) => `<section class="panel"><h2>Kết quả ngày ${dm(t.d)}</h2>${skillRows(t.s)}${t.m ? `<p>Gợi ý: bắt đầu từ <b>học phần ${t.m}, ${it.p.modules[t.m - 1].title}</b>. Ba mẹ chọn chỗ bắt đầu ở trang <a href="#dat-lich">Đặt lịch</a>.</p>${t.m === 1 && it.p.id === 'C' ? `<p>${BASICS}</p>` : ''}` : ''}
    ${t.w?.length ? `<p>Nên xem lại: ${t.w.map(w => `<span lang="en">${esc(w)}</span>${byEn.get(w) ? ` (${byEn.get(w).vi})` : ''}`).join(', ')}.</p>` : ''}<p class="mute">Kết quả chỉ để biết bé cần chơi thêm phần nào, không phải điểm thi.</p></section>`;

  /* Lịch: ngày, tuần, tháng */
  const look = { view: 'tuan', d: 0 };
  function calendarPage(rest = '') {
    const p = Course.program();
    if (!p) { choosePage(); return; }
    const [view, day] = rest.split('-');
    if (['ngay', 'tuan', 'thang'].includes(view)) { look.view = view; look.d = Number(day) || today(); }
    if (!look.d) look.d = today();
    const { plan } = data();
    const { d } = look;
    const first = look.view === 'thang' ? Date.UTC(at(d).getUTCFullYear(), at(d).getUTCMonth(), 1) / 864e5 : look.view === 'tuan' ? Course.monday(d) : d;
    const last = look.view === 'thang' ? Date.UTC(at(d).getUTCFullYear(), at(d).getUTCMonth() + 1, 0) / 864e5 : look.view === 'tuan' ? first + 6 : d;
    const from = look.view === 'thang' ? Course.monday(first) : first;
    const to = look.view === 'thang' ? Course.monday(last) + 6 : last;
    const days = Course.calendar(from, to);
    const go = (n, text, label) => `<a class="btn line small" href="#lich-${look.view}-${n}" aria-label="${label}">${text}</a>`;
    const title = look.view === 'thang' ? `Tháng ${at(first).getUTCMonth() + 1}, ${at(first).getUTCFullYear()}` : look.view === 'tuan' ? `${plan && first >= Course.monday(plan.start) ? `Tuần ${(first - Course.monday(plan.start)) / 7 + 1}: ` : 'Tuần '}${dm(first)} đến ${dm(last)}` : `${DAYS[Course.dow(d)]}, ${dm(d)}`;
    const inside = days.filter(x => x.d >= first && x.d <= last);
    const items = [...new Set(inside.flatMap(x => x.entries.filter(e => !e.r).map(e => e.item)))];
    const words = new Set(items.flatMap(Course.vocab)).size;
    const finished = items.filter(isDone).length;
    const ends = [...Course.milestones(p)].filter(([, n]) => n >= first && n <= last);
    const past = p.modules.filter(m => Course.counted(m.items).every(isDone)).map(m => [m, Math.max(...m.items.filter(it => !it.plus).map(Course.finishedOn))]).filter(([, n]) => n >= first && n <= last);
    const goal = items.length ? `<section class="panel"><h2>${look.view === 'thang' ? 'Mục tiêu tháng' : look.view === 'tuan' ? 'Mục tiêu tuần' : 'Mục tiêu trong ngày'}</h2><p>${items.length} bài${words ? `, ${words} ${p.id === 'A' ? 'từ và chữ cái' : 'từ'} mới` : ''}. Đã xong ${finished} bài.</p>${look.view === 'ngay' ? `<ul class="dots">${[...new Set(items.flatMap(Course.goalsOf))].map(g => `<li>${g}</li>`).join('')}</ul>` : ''}
      ${past.length || ends.length ? `<h2>Cột mốc</h2><ul class="dots">${past.map(([m, n]) => `<li>✓ ${dm(n)}: xong học phần ${m.n}, ${m.title}</li>`).join('')}${ends.map(([m, n]) => `<li>Khoảng ${dm(n)}: xong học phần ${m.n}, ${m.title}</li>`).join('')}</ul>` : ''}</section>` : '';
    show(`<div class="page">${head('Lịch học', p.title, 'ui-clock')}${links('#lich')}
      ${plan ? '' : '<div class="note row between"><p>Chưa có lịch. Ba mẹ đặt lịch thì các bài sẽ hiện ra ở đây.</p><a class="btn small" href="#dat-lich">Đặt lịch học</a></div>'}
      ${plan?.pause ? '<div class="note row between"><p>Lịch đang tạm dừng nên chưa xếp bài sắp tới.</p><a class="btn small" href="#dat-lich">Tiếp tục lịch</a></div>' : ''}
      <div class="row between"><nav class="chips" aria-label="Kiểu xem">${[['ngay', 'Ngày'], ['tuan', 'Tuần'], ['thang', 'Tháng']].map(([v, t]) => `<a href="#lich-${v}-${d}"${v === look.view ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</nav>
        <div class="row">${go(look.view === 'thang' ? first - 1 : first - (look.view === 'tuan' ? 7 : 1), '‹', 'Trước đó')}${go(today(), 'Hôm nay', 'Về hôm nay')}${go(last + 1, '›', 'Tiếp theo')}</div></div>
      <section><h2 id="when">${title}</h2>${look.view === 'thang' ? monthGrid(days, first, last) : look.view === 'tuan' ? weekTable(days, plan) : dayView(days[0], plan)}</section>${goal}
      <ul class="legend">${[['done', 'Đã xong'], ['plan', 'Sắp học'], ['missed', 'Lỡ, đã dời sang ngày khác'], ['rest', 'Nghỉ']].map(([c, t]) => `<li><i class="${c}"></i>${t}</li>`).join('')}</ul></div>`, 'Lịch học');
  }
  function entryRow(e, d) {
    const to = e.moved ? Course.movedTo(e) : 0;
    const note = e.ok ? '✓ Đã xong' : e.moved ? (e.r ? 'Bỏ qua, không sao cả' : to > today() || to === today() ? `Dời sang ${to === today() ? 'hôm nay' : dm(to)}` : to ? `✓ Học bù ${dm(to)}` : 'Chờ xếp lại') : d.state === 'today' ? 'Hôm nay' : '';
    const part = e.r || e.s.length === e.item.need.length ? '' : `phần ${e.item.need.indexOf(e.s[0]) ? 'tiếp theo' : 'đầu'}, `;
    return `<li class="${e.ok ? 'done' : e.moved ? 'missed' : 'plan'}"><a href="${e.r ? (d.state === 'today' ? `#lam-R.${d.d}.0` : '#on-tap') : `#mo-${e.item.id}`}">${pic(e.r ? 'ui-brain' : imgOf(e.item))}<span><b>${entryName(e)}</b><small>${part}${e.min} phút${note ? ` · ${note}` : ''}</small></span></a></li>`;
  }
  const extraRow = it => `<li class="done"><a href="#mo-${it.id}">${pic(imgOf(it))}<span><b>${it.title}</b><small>✓ Học thêm</small></span></a></li>`;
  const restText = (d, plan) => (Course.dow(d.d) === 6 && plan && !plan.pause && d.d >= plan.start ? '<a href="#on-tap">Ôn vui, tùy thích</a>' : plan ? 'Nghỉ' : 'Chưa xếp bài');
  const weekTable = (days, plan) => `<ol class="week">${days.map(d => `<li class="${d.state === 'today' ? 'today-cell' : ''}"><h3><a href="#lich-ngay-${d.d}">${DAYS[Course.dow(d.d)]}</a> <span class="mute">${dm(d.d)}</span></h3>${d.entries.length && plan ? `<p class="mute">${plan.time}, ${d.entries.reduce((n, e) => n + e.min, 0)} phút</p>` : ''}
    ${d.entries.length || d.extra.length ? `<ul>${d.entries.map(e => entryRow(e, d)).join('')}${d.extra.map(extraRow).join('')}</ul>` : `<p class="off">${restText(d, plan)}</p>`}</li>`).join('')}</ol>`;
  function dayView(d, plan) {
    if (!d.entries.length && !d.extra.length) return `<div class="panel"><p>${d.state === 'past' ? 'Ngày này không có bài.' : !plan ? 'Chưa xếp bài cho ngày này.' : `Ngày nghỉ, bé chơi thoải mái. ${restText(d, plan) === 'Nghỉ' ? '' : restText(d, plan)}`}</p></div>`;
    return `<div class="panel">${plan && d.entries.length ? `<p>Bắt đầu lúc <b>${plan.time}</b>, khoảng ${d.entries.reduce((n, e) => n + e.min, 0)} phút.</p>` : ''}${d.entries.map(e => `<ul class="week one">${entryRow(e, d)}</ul>${e.r ? '' : `<ol class="tasks">${e.s.map(i => { const s = e.item.steps[i]; const ok = doneDay(e.item.id, i); return `<li class="${ok ? 'done' : ''}">${pic(s.img)}<div><b>${s.title}</b><span>${s.min} phút</span></div>${ok ? `<span class="tag ok">✓ ${dm(ok)}</span>` : ''}</li>`; }).join('')}</ol>`}`).join('')}
      ${d.extra.length ? `<ul class="week one">${d.extra.map(extraRow).join('')}</ul>` : ''}${d.state === 'today' && Course.nextTask() ? '<a class="btn" href="#hoc">Vào buổi hôm nay</a>' : ''}</div>`;
  }
  const monthGrid = (days, first, last) => `<ol class="month" role="list">${[1, 2, 3, 4, 5, 6, 0].map(n => `<li class="dow" aria-hidden="true">${SHORT[n]}</li>`).join('')}${days.map(d => `<li class="${d.d < first || d.d > last ? 'other ' : ''}${d.state === 'today' ? 'today-cell ' : ''}${d.extra.length && !d.entries.length ? 'done' : stateOf(d)}"><a href="#lich-ngay-${d.d}" aria-label="${DAYS[Course.dow(d.d)]} ${dm(d.d)}: ${d.entries.length ? d.entries.map(entryName).join(', ') : d.extra.length ? 'học thêm' : 'nghỉ'}"><b>${at(d.d).getUTCDate()}</b>${d.entries.slice(0, 2).map(e => `<span class="${e.ok ? 'done' : e.moved ? 'missed' : ''}">${pic(e.r ? 'ui-brain' : imgOf(e.item))}<em>${entryName(e)}</em></span>`).join('')}${d.entries.length ? '' : d.extra.slice(0, 2).map(it => `<span class="done">${pic(imgOf(it))}<em>${it.title}</em></span>`).join('')}</a></li>`).join('')}</ol>`;

  /* Đặt lịch, dành cho ba mẹ */
  function setupPage() { guard(setup, 'Đặt lịch học', 'Trang này dành cho ba mẹ. Mời ba mẹ trả lời một phép tính.'); }
  function setup() {
    const c = data();
    const p = Course.program();
    if (!p) { choosePage(); return; }
    const now = c.plan || Course.suggest(p);
    const test = Course.lastTest(p.start.id);
    const from = Number(c.from[p.id]) || (c.plan ? 1 : test?.m || 1);
    const radio = (name, list, val) => `<div class="chips">${list.map(([v, t]) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${String(v) === String(val) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
    const minutes = [...new Set([5, 10, 15, 20, 25, 30, now.mins])].sort((a, b) => a - b);
    show(`<div class="page narrow">${head('Đặt lịch học', 'Ba mẹ đổi lại lúc nào cũng được. Bài đã học vẫn giữ nguyên.', 'ui-clock')}${links('#dat-lich')}
      <form class="panel plan-form" id="plan-form">
        <fieldset><legend>Chương trình</legend>${radio('prog', PROGRAMS.map(x => [x.id, x.title.replace('Chương trình ', '')]), p.id)}<p class="mute">Gợi ý cho chương trình này: ${p.advice} Đây chỉ là gợi ý, nhà mình học ít hơn cũng tốt.</p></fieldset>
        <div class="cols"><label>Ngày bắt đầu <input class="field" type="date" name="start" value="${iso(now.start)}" required></label><label>Giờ học <input class="field" type="time" name="time" value="${now.time}" required></label></div>
        <fieldset><legend>Ngày học trong tuần</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(n => `<label class="chip"><input type="checkbox" name="day" value="${n}" ${now.days.includes(n) ? 'checked' : ''}><span>${SHORT[n]}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>Mỗi ngày học bao lâu</legend>${radio('mins', minutes.map(n => [n, `${n} phút`]), now.mins)}</fieldset>
        <fieldset><legend>Nhịp học</legend>${radio('load', Object.entries(LOADS).map(([k, [t, a]]) => [k, `${t}: ${a.toLowerCase()}`]), now.load)}</fieldset>
        <label>Bắt đầu từ <select name="from">${p.modules.map(m => `<option value="${m.n}" ${m.n === from ? 'selected' : ''}>Học phần ${m.n}: ${m.title}</option>`).join('')}</select></label>
        <p class="mute">${test ? `Bài xếp chỗ ngày ${dm(test.d)} gợi ý học phần ${test.m}.` : `Chưa rõ bé ở đâu? <a href="#mo-${p.start.id}">Cho bé làm bài xếp chỗ ngắn</a>.`} Các học phần trước đó vẫn mở để ôn.</p>
        <label class="check"><input type="checkbox" name="free" ${c.free ? 'checked' : ''}> Mở hết các bài, không cần học theo thứ tự</label>
        <section class="preview" aria-live="polite"></section>
        <div class="row start"><button class="btn">${c.plan ? 'Lưu lịch' : 'Tạo lịch học'}</button>${c.plan ? `<button type="button" class="btn line" id="pause">${c.plan.pause ? 'Tiếp tục lịch' : 'Tạm dừng lịch'}</button>` : ''}<button type="button" class="btn line" id="default">Về lịch gợi ý</button></div>
        <p role="status" id="told"></p></form>
      ${c.plan ? `<section class="panel"><h2>Nhắc giờ học</h2><p>App không tự gửi thông báo được. Ba mẹ tải file lịch rồi mở bằng Google Lịch, Lịch của iPhone hoặc Outlook để điện thoại nhắc đúng giờ.</p><button type="button" class="btn line small" id="ics">Tải file nhắc lịch</button></section>` : ''}</div>`, 'Đặt lịch học');
    const form = $('#plan-form');
    const read = () => {
      const f = form.elements;
      const days = $$('[name=day]:checked').map(x => Number(x.value));
      const start = Math.round(Date.parse(`${f.start.value}T00:00:00Z`) / 864e5);
      return { start: Number.isFinite(start) ? start : today(), days, time: f.time.value.slice(0, 5) || '19:00', mins: Number(f.mins.value), load: f.load.value, pause: !!c.plan?.pause };
    };
    const paint = () => {
      const plan = read();
      const box = $('.preview');
      if (!plan.days.length) { box.innerHTML = '<p>Ba mẹ chọn ít nhất một ngày học nhé.</p>'; return; }
      const first = Math.max(plan.start, today());
      const kept = c.from[p.id];
      c.from[p.id] = Number(form.elements.from.value); // xem trước với chỗ bắt đầu đang chọn
      const days = Course.simulate(p, { ...plan, pause: false }, first, first + 6);
      const all = Course.simulate(p, { ...plan, pause: false }, first, first + 1500);
      if (kept) c.from[p.id] = kept; else delete c.from[p.id];
      const end = [...all.keys()].at(-1);
      box.innerHTML = `<h2>Bảy ngày đầu sẽ như sau</h2><ul>${Array.from({ length: 7 }, (_, k) => first + k).map(d => `<li><b>${SHORT[Course.dow(d)]} ${dm(d)}</b> ${(days.get(d) || []).map(e => (e.r ? 'Buổi ôn vui' : ALL.get(e.l).title)).join(', ') || 'Nghỉ'}</li>`).join('')}</ul>${end ? `<p>Học đều theo lịch này thì xong chương trình khoảng tháng ${at(end).getUTCMonth() + 1} năm ${at(end).getUTCFullYear()}. Xong sớm hay muộn đều được.</p>` : ''}`;
    };
    paint();
    form.addEventListener('change', e => { if (e.target.name === 'prog') { pick(e.target.value); setup(); return; } paint(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const plan = read();
      if (!plan.days.length) { $('#told').textContent = 'Ba mẹ chọn ít nhất một ngày học nhé.'; return; }
      c.prog = p.id;
      c.plan = plan;
      c.from[p.id] = Number(form.elements.from.value);
      c.free = form.elements.free.checked;
      Course.sync();
      App.save();
      setup();
      $('#told').innerHTML = `Đã lưu lịch. <a href="${App.saved.age === 3 ? '#lich' : '#hoc'}">${App.saved.age === 3 ? 'Xem lịch tuần' : 'Xem buổi hôm nay'}</a>`;
      $('#told').scrollIntoView({ block: 'center' });
    });
    $('#pause')?.addEventListener('click', () => { c.plan = { ...c.plan, pause: !c.plan.pause, ...(c.plan.pause ? { start: Math.max(c.plan.start, today()) } : {}) }; Course.sync(); App.save(); setup(); $('#told').textContent = c.plan.pause ? 'Đã tạm dừng. Không bài nào bị tính là lỡ trong lúc nghỉ.' : 'Lịch chạy lại từ hôm nay.'; });
    $('#default').addEventListener('click', () => {
      const s = Course.suggest(p);
      $$('[name=day]').forEach(x => { x.checked = s.days.includes(Number(x.value)); });
      form.elements.mins.value = s.mins;
      form.elements.load.value = s.load;
      form.elements.time.value = s.time;
      paint();
    });
    $('#ics')?.addEventListener('click', () => {
      const { plan } = c;
      let d = Math.max(plan.start, today());
      while (!plan.days.includes(Course.dow(d))) d++;
      const stamp = `${iso(d).replace(/-/g, '')}T${plan.time.replace(':', '')}00`;
      const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hà Phương English//VI', 'BEGIN:VEVENT', `UID:chung-pham-english-${p.id}@english`, `DTSTAMP:${iso(today()).replace(/-/g, '')}T000000Z`, `DTSTART:${stamp}`, `DURATION:PT${plan.mins}M`, `RRULE:FREQ=WEEKLY;BYDAY=${Course.week(plan).map(n => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][n]).join(',')}`, 'SUMMARY:Giờ học tiếng Anh', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Giờ học tiếng Anh', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
      a.download = 'lich-hoc-tieng-anh.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
  }

  /* Báo cáo tuần, dành cho ba mẹ */
  const ADVICE = { hear: 'Nghe: mở “Nghe và chọn” hoặc nghe lại truyện tranh 5 phút trước khi ngủ.', word: 'Từ vựng: lật lại thẻ từ của bài trong tuần, mỗi lần 5 từ.', sound: 'Chữ và âm: chơi “Ghép âm” và chạm lại bảng chữ cái.', read: 'Đọc hiểu: bé đọc to từng câu, ba mẹ hỏi lại “ai, cái gì, ở đâu”.', line: 'Mẫu câu: hỏi đáp bằng mẫu câu tuần này trong lúc ăn hoặc đi đường.',
    write: 'Viết: chép 2 đến 3 câu ngắn ra giấy rồi đọc to.', speak: 'Nói: bật “Bé nhắc lại” và nói cùng bé, không cần sửa từng âm.', picture: 'Nhận hình: chỉ đồ vật thật trong nhà rồi gọi tên tiếng Anh.', cry: 'Âm thanh: chơi trò bắt chước tiếng con vật.' };
  function reportPage(rest) { guard(() => report(Number(rest) || Course.monday(today())), 'Báo cáo tuần', 'Trang này dành cho ba mẹ. Mời ba mẹ trả lời một phép tính.'); }
  function report(day) {
    const p = Course.program();
    if (!p) { choosePage(); return; }
    const c = data();
    const first = Course.monday(day);
    const now = today();
    const days = Course.calendar(first, first + 6);
    const learned = p.items.filter(it => { const d = Course.finishedOn(it); return d >= first && d <= first + 6; });
    const words = [...new Set(learned.flatMap(Course.vocab))];
    const total = new Set(p.items.filter(isDone).flatMap(Course.vocab)).size;
    const logs = days.map(d => ({ d: d.d, ...App.dayLog(d.d) }));
    const mins = Math.round(logs.reduce((n, d) => n + d.sec, 0) / 60);
    const studied = logs.filter(d => d.sec >= 60).length;
    const due = days.filter(d => d.d <= now).flatMap(d => d.entries);
    const ok = due.filter(e => e.ok).length;
    const moved = due.filter(e => e.moved && !e.r).length;
    const sum = Course.skillSum(p);
    const rate = k => sum[k][0] / sum[k][1];
    const known = Object.keys(sum).filter(k => sum[k][1] >= 2).sort((a, b) => rate(b) - rate(a));
    const strong = known.filter(k => rate(k) >= .8).slice(0, 3);
    const weak = known.filter(k => rate(k) < .7).reverse().slice(0, 3);
    const here = Course.nextItem(p);
    const tests = [p.start, ...p.items.filter(it => it.test)].map(it => [it, Course.lastTest(it.id)]).filter(([, t]) => t).reverse();
    const ahead = first + 7 > now ? Course.calendar(first + 7, first + 13) : [];
    const coming = [...new Set(ahead.flatMap(d => d.entries).filter(e => e.item).map(e => e.item))];
    const again = p.id === 'A' ? [] : App.weak().slice(0, 8);
    const tips = [
      moved ? `Có ${moved} phần học lỡ trong tuần. App đã dời sang các ngày sau, bé không phải học bù dồn. Nếu nhà mình bận, giảm số ngày hoặc số phút ở <a href="#dat-lich">Đặt lịch</a>.` : ok ? 'Bé học đều theo lịch. Giữ nhịp này là đủ, không cần thêm bài.' : 'Tuần này chưa có buổi học nào. Bắt đầu lại bằng một bài ngắn là được.',
      ...(weak.length ? weak : known.slice(-1)).map(k => ADVICE[k]),
      again.length ? `Ôn các từ hay nhầm: ${again.map(w => `<span lang="en">${w.en}</span> (${w.vi})`).join(', ')}.` : '',
      p.id === 'A' && studied && mins / studied > 20 ? 'Mỗi buổi đang dài hơn 20 phút. Ở tuổi này nên chia nhỏ, 5 đến 10 phút một lần.' : '',
      coming.length ? `Tuần tới học: ${coming.map(it => it.title).join(', ')}.` : '',
    ].filter(Boolean);
    const lines = [`Báo cáo tuần ${dm(first)} đến ${dm(first + 6)}`, `${p.title}, ${here ? place(here) : 'đã học hết'}`, `Thời gian học: ${mins} phút trong ${studied} ngày`, `Bài đã xong: ${learned.map(it => it.title).join(', ') || 'chưa có'}`, `Từ mới: ${words.join(', ') || 'chưa có'}`, strong.length ? `Điểm mạnh: ${strong.map(k => SKILLS[k]).join(', ')}` : '', weak.length ? `Cần luyện: ${weak.map(k => SKILLS[k]).join(', ')}` : ''].filter(Boolean);
    show(`<div class="page parent report">${head('Báo cáo tuần', `${dm(first)} đến ${dm(first + 6)}`, 'ui-family')}${links('#bao-cao')}
      <div class="row between noprint"><div class="row"><a class="btn line small" href="#bao-cao-${first - 7}">‹ Tuần trước</a>${first + 7 <= now ? `<a class="btn line small" href="#bao-cao-${first + 7}">Tuần sau ›</a>` : ''}</div><div class="row"><button type="button" class="btn line small" id="copy">Chép báo cáo</button><button type="button" class="btn line small" id="print">In hoặc lưu PDF</button></div></div><p role="status" id="told" class="sr"></p>
      <dl class="tiles-row">${[['Chương trình', p.title.replace('Chương trình ', '')], ['Đang ở', here ? `Học phần ${here.m.n}` : 'Đã học hết'], ['Bài đã xong', `${lessonsOf(p).filter(isDone).length}/${lessonsOf(p).length}`], [p.id === 'A' ? 'Từ và chữ đã học' : 'Từ đã học', total], ['Học trong tuần', `${mins} phút`], ['Theo lịch', due.length ? `${ok}/${due.length} phần` : 'Chưa có']].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <section class="panel"><h2>Thời khóa biểu trong tuần</h2>${strip(days)}<p><a href="#lich-tuan-${first}">Xem chi tiết tuần</a> · <a href="#lich-thang-${first}">Xem lịch tháng</a></p></section>
      <section class="panel"><h2>Bé học được trong tuần</h2>${learned.length ? `<ul class="dots">${learned.map(it => `<li><b>${it.title}</b>${Course.vocab(it).length ? `: <span lang="en">${Course.vocab(it).join(', ')}</span>` : ''}</li>`).join('')}</ul>` : '<p class="mute">Chưa có bài nào xong trong tuần này.</p>'}</section>
      <div class="cols"><section class="panel"><h2>Điểm mạnh</h2>${strong.length ? `<ul class="dots">${strong.map(k => `<li>${SKILLS[k]}: ${sum[k][0]}/${sum[k][1]}</li>`).join('')}</ul>` : '<p class="mute">Có thêm bài đánh giá thì mới nói được.</p>'}</section>
        <section class="panel"><h2>Cần luyện thêm</h2>${weak.length ? `<ul class="dots">${weak.map(k => `<li>${SKILLS[k]}: ${sum[k][0]}/${sum[k][1]}</li>`).join('')}</ul>` : `<p class="mute">${known.length ? 'Chưa thấy phần nào yếu rõ.' : 'Có thêm bài đánh giá thì mới nói được.'}</p>`}</section></div>
      <section class="panel"><h2>Gợi ý cho tuần tới</h2><ul class="dots">${tips.map(t => `<li>${t}</li>`).join('')}</ul></section>
      <section class="panel"><h2>Kết quả đánh giá</h2>${tests.length ? tests.map(([it, t], k) => `<details${k ? '' : ' open'}><summary>${it.title}, ${dm(t.d)}</summary>${skillRows(t.s)}${t.w?.length ? `<p>Nên xem lại: <span lang="en">${t.w.map(esc).join(', ')}</span></p>` : ''}</details>`).join('') : '<p class="mute">Chưa có bài đánh giá nào. Bài đầu tiên nằm ở cuối học phần 1.</p>'}</section>
      <p class="noprint"><a href="#phu-huynh">Xem thêm thời gian học, chủ đề và cài đặt</a></p></div>`, 'Báo cáo tuần');
    if (!c.plan) $('.parent .tiles-row').insertAdjacentHTML('beforebegin', '<div class="note row between"><p>Chưa đặt lịch nên chưa so được với kế hoạch.</p><a class="btn small" href="#dat-lich">Đặt lịch học</a></div>');
    $('#print').addEventListener('click', () => window.print());
    $('#copy').addEventListener('click', async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(lines.join('\n')); b.textContent = '✓ Đã chép'; } catch { b.textContent = 'Máy không cho chép'; }
      $('#told').textContent = b.textContent;
    });
  }

  /* Mảnh dùng ở trang khác */
  function homeCard() {
    const p = Course.program();
    if (!p) return ['Lịch học theo tuổi', 'Chương trình 12 học phần, có lịch từng ngày'];
    const { tasks, planned } = Course.todayTasks();
    const left = tasks.filter(t => !t.done).length;
    return ['Buổi học hôm nay', !tasks.length ? 'Đã học hết chương trình' : !left ? '✓ Xong buổi hôm nay' : planned ? `Còn ${left} hoạt động, ${tasks.filter(t => !t.done).reduce((n, t) => n + t.step.min, 0)} phút` : `Bài kế tiếp: ${tasks[0].item?.title ?? ''}`];
  }
  // Có lịch thì nút lớn ở trang chủ mở đúng buổi học trong lịch: [lời chào, dòng dưới, chữ trên nút, liên kết]
  function hero() {
    const { plan } = data();
    const p = Course.program();
    if (!p || (plan ? plan.pause || plan.start > today() : !Course.begun(p))) return null;
    const { tasks, planned } = Course.todayTasks();
    const next = tasks.find(t => !t.done);
    if (!tasks.length) return null;
    if (!next) return ['Bé học xong buổi hôm nay rồi!', 'Mình về nhà chào Hà Phương nhé.', 'Về nhà Hà Phương', '#nha-ha-phuong'];
    if (plan && !planned) return ['Hôm nay là ngày nghỉ!', 'Bé chơi thoải mái, hoặc xem trước bài kế tiếp.', 'Xem bài kế tiếp', '#hoc'];
    const more = tasks.some(t => t.done);
    return [more ? 'Mình học tiếp nào!' : World.hello(), `${more ? 'Tiếp theo' : 'Bài hôm nay'}: <b>${more || !next.item ? next.step.title : next.item.title}</b>`, more ? 'Học tiếp' : 'Bắt đầu học', Course.hrefOf(next)];
  }
  function parentPanel() {
    const p = Course.program();
    const it = p && Course.nextItem(p);
    return `<section class="panel"><h2>Chương trình và lịch học</h2><p>${p ? `${p.title}, ${it ? place(it).toLowerCase() : 'đã học hết'}. Xong ${doneStars(p)}/${allOf(p)} bài.` : 'Chưa chọn chương trình. Mỗi độ tuổi có 12 học phần, học theo lịch ba mẹ đặt.'}</p><div class="row start">${[['#bao-cao', 'Báo cáo tuần'], ['#lich', 'Lịch học'], ['#dat-lich', 'Đặt lịch'], ['#chuong-trinh', 'Chương trình']].map(([h, t], k) => `<a class="btn small${k ? ' line' : ''}" href="${h}">${t}</a>`).join('')}</div></section>`;
  }

  // Trả về true nếu địa chỉ thuộc phần chương trình học.
  function open(hash) {
    const rest = prefix => (hash.startsWith(prefix) ? hash.slice(prefix.length) : null);
    if (hash === 'hoc') forParent(dayPage);
    else if (hash === 'lich' || rest('lich-')) forParent(() => calendarPage(rest('lich-') || ''));
    else if (hash === 'chuong-trinh' || rest('chuong-trinh-')) forParent(() => programPage(rest('chuong-trinh-')));
    else if (hash === 'dat-lich') setupPage();
    else if (hash === 'bao-cao' || rest('bao-cao-')) reportPage(rest('bao-cao-'));
    else if (rest('mo-') && ALL.has(rest('mo-'))) forParent(() => lessonPage(ALL.get(rest('mo-'))));
    else if (rest('lam-')) runPage(rest('lam-'));
    else return false;
    return true;
  }
  return { open, tinyToday, homeCard, hero, parentPanel };
})();
