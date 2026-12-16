/* «Мои видео» (ИИшница): карточки из /js/videos-data.js, как на основном сайте */
(function () {
  var grid = document.getElementById('iiVideoGrid');
  if (!grid) return;
  // Тот же порядок карточек, что в основной ИИшнице.
  var items = (window.RUDIK_VIDEOS || []).slice();
  function group(v) {
    if (v.file || (v.rutube && v.review !== 'pending') || v.youtube || v.vk || v.yadisk) return 0;
    if (v.rutube || v.review === 'pending') return 1;
    return 2;
  }
  items.sort(function (a, b) {
    var ar = typeof a.order === 'number' ? a.order : 1000;
    var br = typeof b.order === 'number' ? b.order : 1000;
    return ar - br || group(a) - group(b);
  });
  items.forEach(function (v) {
    var c = document.createElement('div'); c.className = 'rv-card';
    var t = document.createElement('div'); t.className = 'rv-t'; t.textContent = v.title; c.appendChild(t);
    if (v.subtitle) {
      var subtitle = document.createElement('div'); subtitle.className = 'rv-subtitle';
      subtitle.textContent = v.subtitle; t.appendChild(subtitle);
    }
    if (v.credit) {
      var credit = document.createElement('div'); credit.className = 'rv-subtitle';
      credit.textContent = v.credit; t.appendChild(credit);
    }
    var b = document.createElement('div'); b.className = 'rv-box';
    if (v.file) {
      var vd = document.createElement('video');
      vd.controls = true; vd.preload = 'none'; vd.setAttribute('playsinline', '');
      if (v.poster) vd.poster = v.poster;
      vd.src = v.file; vd.title = v.title; b.appendChild(vd);
    } else if (v.rutube) {
      var rf = document.createElement('iframe');
      rf.src = 'https://rutube.ru/play/embed/' + v.rutube; rf.title = v.title; rf.loading = 'lazy';
      rf.allow = 'clipboard-write; autoplay; fullscreen'; rf.allowFullscreen = true; b.appendChild(rf);
    } else if (v.youtube) {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + v.youtube + '?controls=1' + (v.start ? '&start=' + v.start : '');
      f.title = v.title; f.loading = 'lazy'; f.allowFullscreen = true; b.appendChild(f);
    } else if (v.vk && typeof v.vk.oid === 'number' && typeof v.vk.id === 'number') {
      b.className += ' rv-vk-wide';
      var vf = document.createElement('iframe');
      vf.src = 'https://vk.com/video_ext.php?oid=' + v.vk.oid + '&id=' + v.vk.id + '&hd=2';
      vf.title = v.title; vf.loading = 'lazy'; vf.allowFullscreen = true;
      vf.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock';
      b.appendChild(vf);
      if (v.poster) {
        var posterBtn = document.createElement('button');
        posterBtn.type = 'button'; posterBtn.className = 'rv-poster';
        posterBtn.setAttribute('aria-label', 'Смотреть: ' + v.title);
        var posterImg = document.createElement('img');
        posterImg.src = v.poster; posterImg.alt = '';
        posterBtn.appendChild(posterImg);
        var play = document.createElement('div'); play.className = 'rv-play';
        posterBtn.appendChild(play);
        b.appendChild(posterBtn);
        posterBtn.addEventListener('click', function () {
          if (posterBtn.parentNode) posterBtn.parentNode.removeChild(posterBtn);
          if (vf.src.indexOf('autoplay=') < 0) vf.src += '&autoplay=1';
        });
      }
    } else if (v.yadisk && /^https:\/\/yadi\.sk\/i\/[A-Za-z0-9_-]{6,}$/.test(v.yadisk.key || '')) {
      var yPoster = document.createElement('button');
      yPoster.type = 'button'; yPoster.className = 'rv-poster';
      yPoster.setAttribute('aria-label', 'Смотреть: ' + v.title);
      if (v.poster) { var yImg = document.createElement('img'); yImg.src = v.poster; yImg.alt = ''; yPoster.appendChild(yImg); }
      var yPlay = document.createElement('div'); yPlay.className = 'rv-play'; yPoster.appendChild(yPlay);
      b.appendChild(yPoster);
      yPoster.addEventListener('click', function () {
        var yf = document.createElement('iframe');
        yf.src = '/video/' + (v.yadisk.player === 'yadisk' ? 'yadisk-player.html' : 'senezh-player.html') + '?k=' + encodeURIComponent(v.yadisk.key) + '&autoplay=1';
        yf.title = v.title; yf.allow = 'autoplay; fullscreen; picture-in-picture'; yf.allowFullscreen = true;
        b.insertBefore(yf, yPoster); yPoster.parentNode.removeChild(yPoster);
      });
    } else {
      b.innerHTML = '<div class="rv-soon">скоро</div>';
    }
    c.appendChild(b);
    if (v.yadisk && /^https:\/\/yadi\.sk\/i\/[A-Za-z0-9_-]{6,}$/.test(v.yadisk.key || '')) {
      var ysrc = document.createElement('a');
      ysrc.href = v.yadisk.key; ysrc.textContent = 'Открыть оригинал на Яндекс Диске';
      ysrc.className = 'rv-source'; ysrc.target = '_blank'; ysrc.rel = 'noopener noreferrer';
      c.appendChild(ysrc);
    }
    if (v.vk && typeof v.vk.href === 'string') {
      var source = document.createElement('a');
      source.href = v.vk.href; source.textContent = 'Открыть во ВКонтакте';
      source.className = 'rv-source'; source.target = '_blank'; source.rel = 'noopener noreferrer';
      c.appendChild(source);
    }
    grid.appendChild(c);
  });
})();

(function () {
  var root = document.documentElement, btn = document.getElementById('themeBtn');
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function cur() { return root.getAttribute('data-theme') || (mq && mq.matches ? 'dark' : 'light'); }
  function sync() { var d = cur() === 'dark'; if (btn) { btn.setAttribute('aria-pressed', d); btn.querySelector('.tx').textContent = d ? 'Светлая' : 'Тёмная'; btn.setAttribute('aria-label', d ? 'Включить светлую тему' : 'Включить тёмную тему'); } }
  if (btn) btn.addEventListener('click', function () {
    var n = cur() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n);
    try { localStorage.setItem('rd-theme', n); } catch (e) {}
    sync();
  });
  if (mq && mq.addEventListener) mq.addEventListener('change', sync);
  sync();

  /* видео-петли играют только в зоне видимости */
  var vids = [].slice.call(document.querySelectorAll('video.lv'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.preload = 'auto'; play(e.target); } else e.target.pause();
      });
    }, { rootMargin: '200px 0px' });
    vids.forEach(function (v) { io.observe(v); });
  } else if (!reduce) { vids.forEach(play); }

  var up = document.getElementById('toTop');
  if (up) {
    window.addEventListener('scroll', function () { up.hidden = window.scrollY < 700; }, { passive: true });
    up.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  }
})();

/* «Видео» ведёт в «Видео со мной», заголовок ниже закреплённой шапки.
   Снимки «Фото» без заранее известной высоты сдвигают раздел уже после прыжка —
   держим заголовок на месте, пока сетка не устоится. */
(function () {
  function bar() {
    var header = document.querySelector('header.top');
    return (header ? Math.round(header.getBoundingClientRect().height) : 58) + 12;
  }
  function yOf() {
    var sec = document.getElementById('video');
    if (!sec) return 0;
    var h = sec.querySelector('h2') || sec;
    return Math.max(0, Math.round(h.getBoundingClientRect().top + window.pageYOffset - bar()));
  }
  function go(y) {
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    root.style.scrollBehavior = prev;
  }
  var token = 0;
  function settle() {
    var mine = ++token;
    var stable = 0;
    var ticks = 0;
    function step() {
      if (mine !== token || location.hash !== '#video') return;
      ticks++;
      var y = yOf();
      if (Math.abs(window.scrollY - y) > 3) { go(y); stable = 0; }
      else stable++;
      if (stable < 3 && ticks < 8) setTimeout(step, 80);
    }
    step();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.getAttribute('href') !== '#video') { token++; return; }
    e.preventDefault();
    if (location.hash !== '#video') history.pushState(null, '', '#video');
    go(yOf());
    settle();
  }, true);
  if (location.hash === '#video') window.addEventListener('load', function () { go(yOf()); settle(); });
})();
