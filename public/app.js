// Điều hướng theo địa chỉ và các nút dùng chung trên mọi trang.
(() => {
  'use strict';

  const { main, focusHead, speak } = App;
  const word = document.getElementById('word');
  const reset = document.getElementById('reset');

  function route() {
    const hash = location.hash.slice(1);
    const rest = prefix => (hash.startsWith(prefix) ? hash.slice(prefix.length) : null);
    const lesson = App.LESSON_LIST.find(l => l.key === rest('bai-'));
    const unit = hash === 'chu-cai' ? Pages.unitBy(hash) : rest('the-') && Pages.unitBy(rest('the-'));
    const video = VIDEOS.find(v => v.id === rest('xem-'));
    const story = STORIES.find(s => s.id === rest('truyen-'));
    let tab = hash;
    if (word.open) word.close();
    Course.sync();
    App.setView('meadow');
    if (Plan.open(hash)) tab = 'hoc';
    else if (lesson) Pages.lessonPage(lesson);
    else if (unit) Pages.unitPage(unit);
    else if (rest('choi-')) { Pages.gamePage(rest('choi-')); tab = 'tro-choi'; }
    else if (video) { Pages.videoPage(video); tab = 'video'; }
    else if (story) { Pages.storyPage(story); tab = 'truyen'; }
    else if (hash === 'nha-ha-phuong') World.house();
    else if (hash === 'ban-do' || rest('ban-do-')) World.map(rest('ban-do-'));
    else if (rest('vung-')) World.land(rest('vung-'));
    else if (hash === 'be' || rest('be-')) Tiny.open(rest('be-') || '');
    else if (hash === 'tro-choi') Pages.gamesPage();
    else if (hash === 'video') Pages.videosPage();
    else if (hash === 'truyen') Pages.storiesPage();
    else if (hash === 'on-tap') Pages.reviewPage();
    else if (hash === 'tu-vung') Pages.vocabPage();
    else if (hash === 'chon-tuoi') Pages.switchPage();
    else if (hash === 'phu-huynh') Pages.parentPage();
    else Pages.home();
    if (![...document.querySelectorAll('.tabs a, .stats a')].some(a => a.hash === `#${tab}`)) tab = 'lo-trinh';
    document.querySelectorAll('.tabs a, .stats a').forEach(a => {
      if (a.hash === `#${tab}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    App.paintStats();
  }

  // Quay lại một danh sách thì về đúng chỗ đang xem dở. Bấm thẳng vào mục trên thanh điều hướng thì về đầu trang.
  history.scrollRestoration = 'manual';
  const spots = new Map();
  let here = location.hash;
  let fromTab = false;
  let top = 0;
  addEventListener('scroll', () => { top = scrollY; }, { passive: true });
  function move() {
    spots.set(here, main.querySelector('.stage') ? 0 : top);
    const from = here;
    here = location.hash;
    route();
    const link = !fromTab && spots.get(here) && main.querySelector(`.page a[href="${from}"]`);
    if (!fromTab && spots.get(here) && !main.querySelector('.stage')) scrollTo(0, spots.get(here));
    fromTab = false;
    if (link) link.focus({ preventScroll: true }); else focusHead();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-say], [data-word], [data-fav], [data-repeat], [data-know], a[href^="#"]');
    if (!b) return;
    const d = b.dataset;
    fromTab = !!b.closest('.tabs, .stats, .brand');
    if (d.say) speak(d.say, !!d.slow);
    else if (d.word) Pages.openWord(App.byEn.get(d.word));
    else if (d.repeat) Play.repeat(b);
    else if (d.fav) {
      const { fav } = App.saved;
      if (fav[d.fav]) delete fav[d.fav]; else fav[d.fav] = 1;
      b.setAttribute('aria-pressed', !!fav[d.fav]);
      App.save();
    } else if (d.know) {
      App.grade(App.byEn.get(d.know), true);
      App.reward(1);
      b.disabled = true;
      b.textContent = '✓ Bé đã thuộc';
    } else if (b.id === 'skip') {
      e.preventDefault();
      main.focus();
    } else if (b.hash === location.hash) { // bấm lại mục đang mở thì hash không đổi, phải tự vẽ lại
      route();
      focusHead();
    }
  });
  word.addEventListener('click', e => { if (e.target === word || e.target.closest('.close')) word.close(); });
  word.addEventListener('close', () => {
    App.hush();
    word.innerHTML = '';
    // Trạng thái thuộc và yêu thích có thể vừa đổi, vẽ lại danh sách nếu đang ở trang có danh sách.
    if (location.hash === '#tu-vung') main.querySelector('form')?.dispatchEvent(new Event('refresh'));
  });
  reset.addEventListener('close', () => {
    if (reset.returnValue !== 'yes') return;
    App.reset();
    location.hash = 'lo-trinh';
  });

  addEventListener('hashchange', move);
  route();
})();
