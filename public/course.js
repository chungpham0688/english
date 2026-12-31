// Bộ máy của chương trình học: dựng bài từ curriculum.js, tính thứ tự học, xếp lịch, dời bài lỡ, ghi kết quả đánh giá.
const Course = (() => {
  'use strict';

  const { byEn, today } = App;
  const split = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

  /* Dựng bài: mỗi bài là một chuỗi hoạt động { k: loại, arg, title, img, min, opt }. */
  const KINDS = {
    review: ['Ôn từ cũ', 'ui-brain', 2], cards: ['Thẻ từ mới', 'ui-books', 3], say: ['Nói theo Hà Phương', 'speak', 2], guide: ['Luyện cùng Hà Phương', 'ui-bulb', 3], game: ['Trò chơi', 'ui-game', 3], work: ['Bài tập', 'pencil', 3],
    video: ['Video', 'ui-film', 3], letters: ['Thẻ chữ cái', 'ui-abc', 4], lwork: ['Tìm chữ và âm', 'ui-ear', 4], lsay: ['Nói âm theo Hà Phương', 'speak', 3], phonics: ['Âm và chữ', 'ui-ear', 4], grammar: ['Mẫu câu', 'speak', 4], text: ['Đọc hiểu', 'read', 4], hear: ['Nghe hiểu', 'ui-ear', 4], talk: ['Hội thoại đóng vai', 'friend', 4],
    story: ['Truyện tranh', 'read', 4], frame: ['Viết theo mẫu', 'write', 5], blend: ['Ghép âm', 'ui-chat', 2], sounds: ['Đọc từ có âm vừa học', 'ui-abc', 4], line: ['Luyện câu', 'write', 4], test: ['Kiểm tra vui', 'ui-medal', 6],
    song: ['Hát cùng Hà Phương', 'ui-note', 2], film: ['Xem phim ngắn', 'ui-film', 2], book: ['Khám phá tranh', 'ui-search', 2], find: ['Nghe và tìm', 'ui-ear', 2], same: ['Hình giống nhau', 'puzzle', 2], pop: ['Bong bóng', 'balloon', 2],
    fetch: ['Lấy giúp Hà Phương', 'basket', 3], gone: ['Hình nào biến mất?', 'ui-brain', 3], bridge: ['Xây cầu bằng câu', 'bridge', 4], place: ['Nghe và đặt đồ', 'box', 3], basket: ['Lấy giúp Hà Phương', 'basket', 3], hide: ['Trốn tìm', 'ui-gift', 3], count: ['Đếm vịt', 'duck', 2],
  };
  const NAME_OF = {
    phonics: id => `Âm và chữ: ${PHONICS[id].title}`, grammar: id => `Mẫu câu: ${GRAMMAR[id].title}`, text: id => `Đọc: ${TEXTS[id].title}`, hear: id => `Nghe: ${TEXTS[id].title}`, story: id => `Truyện: ${STORIES.find(s => s.id === id).title}`,
    talk: id => `Đóng vai: ${LESSONS.find(l => l.id === id).title}`, frame: id => `Viết: ${FRAMES[id].title}`, video: id => `Video: ${VIDEOS.find(v => v.id === id).title}`, song: id => SONGS.find(s => s.id === id).vi,
  };
  const step = (k, arg = '') => ({ k, arg, title: arg && NAME_OF[k] ? NAME_OF[k](arg) : KINDS[k][0], img: KINDS[k][1], min: KINDS[k][2], opt: k === 'video' });
  const extras = l => (l.x || []).map(x => step(...x.split(':')));
  const lettersOf = n => App.UNITS.find(u => u.id === 'chu-cai').lessons[n].letters;

  function tinySteps(l, i) {
    const x = extras(l);
    if (l.play) return x;
    if (l.mix) return [...x, step('book'), step('find'), step('same'), step('pop')];
    if (!l.w) return [...x, step('find'), step('pop')];
    return [...x, ...(x.some(s => s.k === 'song') ? [] : [step('film')]), step('book'), step('find'), step(['same', 'pop', 'say'][i % 3])];
  }
  function bigSteps(l, before) {
    const words = l.words.length;
    if (l.play) return extras(l);
    if (l.letters) { const n = Number(l.x[0].split(':')[1]); return [...(n ? [step('review', n)] : []), step('letters', n), step('lsay', n), step('lwork', n), ...(l.video ? [step('video', l.video)] : [])]; }
    return [
      ...(before.length >= 4 || l.old.length ? [step('review')] : []),
      ...(words ? [step('cards'), step('say'), step('guide')] : []), ...(l.old.length ? [step('say')] : []),
      ...extras(l), ...(l.sounds.length ? [step('sounds')] : []), ...(!words && !l.old.length && !l.sounds.length && before.length >= 6 ? [step('line')] : []),
      ...(words + l.old.length + l.sounds.length >= 3 || before.length >= 6 ? [step('game')] : []), ...(words ? [step('work')] : []), ...(l.video ? [step('video', l.video)] : []),
    ];
  }

  // items: mọi bài và bài kiểm tra của chương trình, đúng thứ tự học.
  for (const p of PROGRAMS) {
    p.items = [];
    const before = [];
    p.modules.forEach((m, mi) => {
      m.id = p.id + (mi + 1);
      m.n = mi + 1;
      m.phase = Math.floor(mi / 4);
      const videos = VIDEOS.filter(v => v.topic === m.video && v.kind !== 'story').map(v => v.id);
      m.items = m.lessons.map((l, li) => {
        const item = { ...l, id: `${m.id}.${li + 1}`, p, m, title: l.t, words: p.id === 'A' ? split(l.w) : split(l.w).map(en => byEn.get(en)), old: split(l.old).map(en => byEn.get(en)), video: p.id === 'A' ? '' : videos[li] };
        item.letters = l.x?.[0].startsWith('letters:') ? lettersOf(Number(l.x[0].split(':')[1])) : null;
        item.sounds = [...new Set((l.x || []).filter(x => x.startsWith('phonics:')).flatMap(x => split(PHONICS[x.slice(8)].words)))].map(en => byEn.get(en)); // từ của bài âm và chữ
        item.steps = p.id === 'A' ? tinySteps(l, li) : bigSteps(item, before);
        const seen = [...before];
        Object.defineProperty(item, 'before', { get: () => seen.filter(([, from]) => !isExtra(from)).map(([w]) => w) }); // từ đã học trước bài này, để ôn lại
        if (p.id !== 'A') before.push(...[...item.words, ...item.sounds].map(w => [w, item]));
        return item;
      });
      const test = (id, title, mods, img = 'ui-medal') => ({ id, p, m, title, test: true, mods, img, words: [], old: [], before: [], steps: [{ ...step('test'), title }] });
      m.items.push(mi === 11 ? test(`${m.id}.T`, `Đánh giá cuối ${p.level.toLowerCase()}`, p.modules, 'ui-cup') : test(`${m.id}.T`, `Kiểm tra học phần ${m.n}`, [m]));
      if (mi === 3 || mi === 7) m.items.push(test(`${m.id}.K`, `Ôn và đánh giá chặng ${m.phase + 1}`, p.modules.slice(mi - 3, mi + 1)));
      p.items.push(...m.items);
    });
    p.items.forEach((it, i) => { it.at = i; it.need = it.steps.map((s, k) => k).filter(k => !it.steps[k].opt); it.min = it.need.reduce((n, k) => n + it.steps[k].min, 0); });
    p.start = { id: `${p.id}.S`, p, title: 'Xem bé đang ở đâu', test: true, start: true, mods: p.modules, steps: [step('test')], words: [], old: [], need: [0], min: 5 };
  }
  const ALL = new Map(PROGRAMS.flatMap(p => [...p.items, p.start]).map(it => [it.id, it]));
  const imgOf = it => (it.u === 'abc' ? 'ui-abc' : it.test ? it.img || 'ui-search' : it.words.length ? (it.words[0].en ?? it.words[0]) : it.m.cover);
  // Mọi từ bé gặp trong bài, kể cả từ ví dụ của chữ cái và từ của bài âm.
  const vocab = it => [...it.words, ...(it.letters || []), ...(it.sounds || [])].map(w => w.en ?? w);
  // Điều bé làm được sau bài, ghi từ đúng nội dung của bài.
  function goalsOf(it) {
    if (it.test) return [it.start ? 'Tìm chỗ bắt đầu vừa sức với bé' : 'Xem bé nhớ được gì, phần nào cần ôn thêm'];
    const names = it.words.map(w => w.en ?? w);
    const list = [];
    if (it.g) list.push(it.g);
    if (it.play) list.push('Tự nhớ lại từ đã học mà không cần nhìn gợi ý', ...(it.p.id === 'A' ? [] : ['Nghe hết câu rồi mới làm', 'Tự xếp thành câu đúng']));
    if (it.u === 'abc') list.push(`Nhận ra các chữ ${it.w}`);
    else if (names.length) list.push(`Nghe, hiểu và nói được ${names.length} từ: ${names.join(', ')}`);
    if (it.p.id !== 'A' && it.words.length) list.push(`Nói được câu: “${it.words[0].ex}”`);
    const kinds = new Set(it.steps.map(s => s.k));
    if (kinds.has('letters')) list.push(`Nói được tên và âm của các chữ ${it.letters.map(l => l.letter).join(', ')}`, `Nghe và hiểu các từ ${it.letters.map(l => l.en).join(', ')}`);
    if (kinds.has('phonics')) list.push('Nghe âm và chọn đúng cách viết');
    if (kinds.has('talk')) list.push('Đóng vai một đoạn hội thoại ngắn');
    if (kinds.has('grammar')) list.push(`Dùng được mẫu câu: ${it.steps.filter(s => s.k === 'grammar').map(s => GRAMMAR[s.arg].title).join('; ')}`);
    if (kinds.has('text')) list.push('Đọc hiểu một đoạn ngắn');
    return list.length ? list : it.m.goals;
  }

  /* Dữ liệu của bé. Mọi thứ nằm trong saved.course, không đụng tới tiến độ cũ. */
  const checked = new WeakSet();
  function data() {
    const s = App.saved;
    if (!isObj(s.course)) s.course = {};
    const c = s.course;
    if (checked.has(c)) return c;
    checked.add(c);
    for (const k of ['steps', 'tests', 'book', 'from']) if (!isObj(c[k])) c[k] = {};
    for (const [d, day] of Object.entries(c.book)) {
      const good = Array.isArray(day) ? day.filter(e => isObj(e) && (e.r || (ALL.has(e.l) && Array.isArray(e.s) && e.s.every(i => ALL.get(e.l).steps[i])))) : [];
      if (good.length) c.book[d] = good; else delete c.book[d];
    }
    c.plan = goodPlan(c.plan) ? c.plan : null;
    return c;
  }
  const goodPlan = p => isObj(p) && Number.isInteger(p.start) && Array.isArray(p.days) && p.days.length > 0 && p.days.every(d => Number.isInteger(d) && d >= 0 && d < 7) && p.mins >= 5 && p.mins <= 60 && !!LOADS[p.load] && /^\d\d:\d\d$/.test(p.time);
  const BY_AGE = { 3: 'A', 5: 'B', 7: 'C' };
  const program = () => PROGRAMS.find(p => p.id === (BY_AGE[App.saved.age] || data().prog)) || null;
  const doneDay = (id, i) => Number(data().steps[id]?.[i]) || 0;
  const isDone = it => it.need.every(i => doneDay(it.id, i));
  const finishedOn = it => (isDone(it) ? Math.max(...it.need.map(i => doneDay(it.id, i))) : 0);
  const begun = p => p.items.some(it => data().steps[it.id]) || !!data().tests[p.start.id];
  // Bài ở trước học phần bắt đầu (do ba mẹ chọn sau bài xếp chỗ) là tùy thích.
  const fromIndex = p => { const n = Math.min(12, Math.max(1, Number(data().from[p.id]) || 1)); return p.modules[n - 1].items[0].at; };
  // Bài thêm sau (plus) trong học phần bé đã kiểm tra xong: không bắt quay lại, không trừ vào tiến độ. Học hết chương trình rồi mới tới lượt.
  function isExtra(it) { return !!it.plus && !isDone(it) && isDone(it.m.items.find(x => x.test)); }
  const counted = list => list.filter(it => !isExtra(it));
  function pending(p) {
    const left = p.items.slice(fromIndex(p)).filter(it => !isDone(it));
    const main = counted(left);
    return main.length ? main : left;
  }
  const nextItem = p => pending(p)[0] || null;
  const isOpen = it => it.start || !!data().free || isDone(it) || isExtra(it) || it.at <= (nextItem(it.p)?.at ?? Infinity);

  /* Lịch */
  const dow = n => new Date(n * 864e5).getUTCDay(); // 0 là Chủ nhật
  const monday = n => n - (dow(n) + 6) % 7;
  const LOADS = { light: ['Nhẹ nhàng', '2 buổi ôn mỗi tuần, bài mới đi chậm'], normal: ['Vừa sức', '1 buổi ôn vui mỗi tuần'], more: ['Tích cực', 'Buổi nào cũng có bài mới'] };
  const week = plan => [1, 2, 3, 4, 5, 6, 0].filter(d => plan.days.includes(d));
  function reviewDays(plan) {
    const days = week(plan);
    if (plan.load === 'more' || days.length < 3) return [];
    return plan.load === 'light' ? [days[Math.floor((days.length - 1) / 2)], days.at(-1)] : [days.at(-1)];
  }
  const suggest = p => ({ start: today(), days: [...p.days], time: p.id === 'A' ? '18:00' : '19:00', mins: p.mins, load: 'normal', pause: false });

  // Xếp các hoạt động còn lại vào từng ngày. skip: những hoạt động coi như đã xong (đang nằm trong buổi hôm nay).
  function simulate(p, plan, first, last, skip = new Set()) {
    const out = new Map();
    if (!plan || plan.pause) return out;
    const queue = pending(p).map(it => ({ it, left: it.need.filter(i => !doneDay(it.id, i) && !skip.has(`${it.id}.${i}`)) })).filter(x => x.left.length);
    const reviews = reviewDays(plan);
    let learned = p.items.some(isDone);
    for (let d = Math.max(first, plan.start); d <= last && queue.length; d++) {
      if (!plan.days.includes(dow(d))) continue;
      if (learned && reviews.includes(dow(d))) { out.set(d, [{ r: 1 }]); continue; }
      const day = [];
      const cap = plan.mins * 1.25;
      let used = 0;
      while (queue.length) {
        const { it, left } = queue[0];
        const all = left.reduce((n, i) => n + it.steps[i].min, 0);
        // Mỗi buổi chỉ một bài mới để bé không bị dồn. Nhịp tích cực thì học thêm bài nữa nếu cả bài còn vừa giờ.
        // Buổi chỉ học nốt phần còn lại của bài trước thì vẫn được mở bài kế tiếp.
        const fresh = day.filter(e => e.s[0] === ALL.get(e.l).need[0]).length;
        if (fresh && (plan.load !== 'more' || fresh > 1)) break;
        if (used && used + all > cap && used > plan.mins / 2) break;
        const take = [];
        while (left.length && (!used || used + it.steps[left[0]].min <= cap)) { used += it.steps[left[0]].min; take.push(left.shift()); }
        if (take.length) day.push({ l: it.id, s: take });
        if (left.length) break;
        queue.shift();
        learned = true;
        if (it.test) break; // sau bài kiểm tra thì nghỉ, mai học tiếp
      }
      if (day.length) out.set(d, day);
    }
    return out;
  }
  const entrySteps = e => (e.r ? [] : e.s.map(i => `${e.l}.${i}`));
  const entryDone = (e, d, by = Infinity) => (e.r ? !!data().steps[`R.${d}`] : e.s.every(i => { const n = doneDay(e.l, i); return n && n <= by; }));

  // Gọi mỗi lần mở trang: ghi lại những ngày đã qua, chốt buổi của hôm nay. Bài lỡ tự dồn sang sau, mỗi ngày vẫn chỉ một buổi.
  function sync() {
    const c = data();
    const p = program();
    const now = today();
    if (!p || !c.plan) { c.sync = now; return; }
    const sig = JSON.stringify([p.id, c.plan, c.from[p.id] || 1]);
    if (c.sync && c.sync < now && c.sig === sig) {
      for (const [d, day] of simulate(p, c.plan, c.sync + 1, Math.min(now - 1, c.sync + 28))) if (!c.book[d]) c.book[d] = day;
    }
    if (c.sig !== sig && c.book[now]) { // vừa đổi lịch: giữ phần đã học hôm nay, xếp lại phần còn lại
      const kept = c.book[now].filter(e => (e.r ? entryDone(e, now) : e.s.some(i => doneDay(e.l, i) === now)));
      if (kept.length) c.book[now] = kept; else delete c.book[now];
    }
    if (!c.book[now]) {
      const day = simulate(p, c.plan, now, now).get(now);
      if (day) c.book[now] = day;
    }
    c.sig = sig;
    c.sync = now;
    Object.keys(c.book).filter(d => d < now - 400).forEach(d => delete c.book[d]);
    App.save();
  }

  // Lịch của một khoảng ngày: đã qua lấy từ sổ, sắp tới thì tính ra. Cộng thêm bài học ngoài lịch.
  function forecast(last) {
    const c = data();
    const p = program();
    if (!p || !c.plan) return new Map();
    const skip = new Set((c.book[today()] || []).flatMap(entrySteps));
    return simulate(p, c.plan, today() + 1, last, skip);
  }
  function calendar(first, last) {
    const c = data();
    const p = program();
    const now = today();
    const ahead = forecast(Math.max(last, now + 1));
    const extra = new Map();
    if (p) p.items.forEach(it => { const d = finishedOn(it); if (d >= first && d <= last) extra.set(d, [...(extra.get(d) || []), it]); });
    return Array.from({ length: last - first + 1 }, (_, k) => {
      const d = first + k;
      const entries = (d <= now ? c.book[d] || [] : ahead.get(d) || []).map(e => ({ ...e, item: e.r ? null : ALL.get(e.l) })).filter(e => e.r || e.item).map(e => {
        const ok = entryDone(e, d, d < now ? d : Infinity);
        return { ...e, ok, moved: d < now && !ok, min: e.r ? 5 : e.s.reduce((n, i) => n + e.item.steps[i].min, 0) };
      });
      const listed = new Set(entries.map(e => e.l));
      return { d, entries, extra: (extra.get(d) || []).filter(it => !listed.has(it.id)), state: d < now ? 'past' : d === now ? 'today' : 'next', rest: !entries.length };
    });
  }
  // Bài bị lỡ giờ nằm ở ngày nào.
  function movedTo(e) {
    if (e.r) return 0;
    if (entryDone(e, 0)) return Math.max(...e.s.map(i => doneDay(e.l, i)));
    const key = `${e.l}.${e.s.find(i => !doneDay(e.l, i))}`;
    if ((data().book[today()] || []).flatMap(entrySteps).includes(key)) return today();
    for (const [d, day] of forecast(today() + 120)) if (day.flatMap(entrySteps).includes(key)) return d;
    return 0;
  }
  // Ngày dự kiến xong từng học phần.
  function milestones(p) {
    const ends = new Map();
    const last = new Map();
    if (!data().plan || data().plan.pause) return ends;
    for (const e of data().book[today()] || []) if (!e.r) last.set(e.l, today());
    for (const [d, day] of forecast(today() + 400)) for (const e of day) if (!e.r) last.set(e.l, d);
    p.modules.forEach(m => { const ds = counted(m.items).filter(it => !isDone(it)).map(it => last.get(it.id)); if (ds.length && ds.every(Boolean)) ends.set(m, Math.max(...ds)); });
    return ends;
  }

  /* Việc của hôm nay: theo lịch nếu có, không thì gợi ý bài kế tiếp. */
  function todayTasks() {
    const c = data();
    const p = program();
    if (!p) return { tasks: [], planned: false };
    const day = c.plan && !c.plan.pause ? c.book[today()] : null;
    // Ngày không có lịch: gợi ý một bài, học xong bài đó là đủ cho hôm nay.
    const next = p.items.filter(it => finishedOn(it) === today()).at(-1) || nextItem(p);
    const list = day || (next ? [{ l: next.id, s: [...next.need] }] : []);
    const tasks = list.flatMap(e => {
      if (e.r) return [{ id: `R.${today()}`, i: 0, step: { k: 'fun', title: 'Buổi ôn vui', img: 'ui-brain', min: 5 }, item: null, done: !!c.steps[`R.${today()}`] }];
      const item = ALL.get(e.l);
      return item ? e.s.map(i => ({ id: item.id, i, step: item.steps[i], item, done: !!doneDay(item.id, i) })) : [];
    });
    return { tasks, planned: !!day };
  }
  const hrefOf = t => `#lam-${t.id}.${t.i}`;
  const nextTask = () => todayTasks().tasks.find(t => !t.done) || null;

  // Đánh dấu xong một hoạt động. Trả về true nếu cả bài vừa hoàn thành.
  function mark(id, i) {
    const c = data();
    const it = ALL.get(id);
    const was = it && isDone(it);
    if (!isObj(c.steps[id])) c.steps[id] = {};
    if (!c.steps[id][i]) c.steps[id][i] = today();
    const now = !!it && !was && isDone(it);
    if (now) App.log('lessons', 1);
    App.save();
    return now;
  }

  /* Đánh giá */
  const SKILLS = { hear: 'Nghe', word: 'Từ vựng', sound: 'Chữ và âm', read: 'Đọc hiểu', line: 'Mẫu câu', write: 'Viết', speak: 'Nói', picture: 'Nhận hình', cry: 'Nhận âm thanh' };
  function saveTest(it, tally, more = {}) {
    const { tests } = data();
    tests[it.id] = [...(Array.isArray(tests[it.id]) ? tests[it.id] : []), { d: today(), s: tally, ...more }].slice(-5);
    mark(it.id, 0);
  }
  const lastTest = id => { const t = data().tests[id]; return Array.isArray(t) ? t.at(-1) : null; };
  // Cộng kết quả mọi bài đánh giá gần nhất của chương trình theo kỹ năng.
  function skillSum(p) {
    const sum = {};
    [p.start, ...p.items.filter(it => it.test)].forEach(it => Object.entries(lastTest(it.id)?.s || {}).forEach(([k, [r, t]]) => { sum[k] = [(sum[k]?.[0] || 0) + r, (sum[k]?.[1] || 0) + t]; }));
    return sum;
  }
  const moduleWords = m => counted(m.items).flatMap(it => [...it.words, ...it.old, ...(it.sounds || [])]);
  const recentWords = p => { const list = p.items.filter(it => it.words.length && isDone(it)).flatMap(it => it.words); return list.slice(-30); };

  return { ALL, KINDS, LOADS, SKILLS, data, program, isDone, isExtra, counted, doneDay, finishedOn, begun, isOpen, nextItem, pending, fromIndex, imgOf, vocab, goalsOf, dow, monday, week, suggest, sync, calendar, movedTo, milestones, todayTasks, nextTask, hrefOf, mark, saveTest, lastTest, skillSum, moduleWords, recentWords, simulate };
})();
