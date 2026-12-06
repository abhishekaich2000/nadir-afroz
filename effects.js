/* Animations & interactive extras. Driven by config.js (features + scratch + moments). */
(function () {
  'use strict';
  var C = window.INVITE; if (!C) return;
  var F = C.features || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cs = getComputedStyle(document.documentElement);
  var ACCENT = cs.getPropertyValue('--accent').trim() || '#c9a15a';
  var PRIMARY = cs.getPropertyValue('--primary').trim() || '#8a3450';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  /* ---------- Gold burst ---------- */
  function burst(x, y, n) {
    if (reduce) return;
    n = n || 26;
    for (var i = 0; i < n; i++) {
      var p = el('div', 'gold-p'), a = Math.random() * 6.283, d = 50 + Math.random() * 130;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.animationDelay = Math.random() * .12 + 's';
      document.body.append(p);
      setTimeout(function (q) { q.remove(); }.bind(null, p), 1400);
    }
  }
  window.FX = { burst: burst };

  var openBtn = $('#openBtn');
  if (openBtn) openBtn.addEventListener('click', function () {
    var r = openBtn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 38);
  });

  /* ---------- Scroll progress bar ---------- */
  var bar = $('#progress');
  function prog() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
  }
  addEventListener('scroll', prog, { passive: true }); prog();

  /* ---------- Falling petals ---------- */
  if (F.petals !== false && !reduce) {
    var pc = el('canvas', ''); pc.id = 'petals'; pc.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(pc, document.body.firstChild);
    var px = pc.getContext('2d'), W, H;
    var fit = function () { W = pc.width = innerWidth; H = pc.height = innerHeight; };
    fit(); addEventListener('resize', fit);
    var colors = ['#f6c1cc', '#f3a9ba', '#fde3d3', ACCENT];
    var count = innerWidth < 700 ? 14 : 24;
    var mk = function (top) {
      return { x: Math.random() * W, y: top ? -20 : Math.random() * H, s: 6 + Math.random() * 9, vy: .4 + Math.random() * .8,
        vx: (Math.random() - .5) * .5, r: Math.random() * 6.28, vr: (Math.random() - .5) * .03, sw: Math.random() * 6.28,
        c: colors[(Math.random() * colors.length) | 0], a: .45 + Math.random() * .4 };
    };
    var petals = []; for (var i = 0; i < count; i++) petals.push(mk(false));
    (function loop() {
      px.clearRect(0, 0, W, H);
      petals.forEach(function (p, i) {
        p.y += p.vy; p.sw += .018; p.x += p.vx + Math.sin(p.sw) * .6; p.r += p.vr;
        if (p.y > H + 20) petals[i] = mk(true);
        px.save(); px.translate(p.x, p.y); px.rotate(p.r); px.globalAlpha = p.a; px.fillStyle = p.c;
        px.beginPath(); px.moveTo(0, -p.s);
        px.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .7, p.s * .6, 0, p.s);
        px.bezierCurveTo(-p.s * .7, p.s * .6, -p.s * .9, -p.s * .5, 0, -p.s);
        px.fill(); px.restore();
      });
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Birds over the hero ---------- */
  var birds = $('#birds');
  if (F.birds === false || reduce) { if (birds) birds.hidden = true; }
  else if (birds) {
    var svg = '<svg viewBox="0 0 40 20" width="30" height="15"><path d="M2 13 Q10 -1 20 11 Q30 -1 38 13" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
    for (var b = 0; b < 8; b++) {
      var d = el('div', 'bird', svg);
      d.style.top = (6 + Math.random() * 34) + '%';
      d.style.opacity = (.5 + Math.random() * .4).toFixed(2);
      d.style.setProperty('--dur', (16 + Math.random() * 12) + 's');
      d.style.setProperty('--delay', (-Math.random() * 20) + 's');
      d.style.setProperty('--rise', (-14 - Math.random() * 30) + 'px');
      d.firstChild.style.animationDuration = (.4 + Math.random() * .3) + 's';
      birds.append(d);
    }
    addEventListener('scroll', function () {
      if (scrollY < innerHeight * 1.2) birds.style.transform = 'translateY(' + scrollY * .2 + 'px)';
    }, { passive: true });
  }

  /* ---------- Scratch to reveal ---------- */
  var sc = $('#scratch');
  if (F.scratch === false || !C.scratch) { $('#surprise').hidden = true; }
  else if (sc) {
    var under = $('#scratchUnder');
    (C.scratch.lines || []).forEach(function (l) { var p = el('p', 'sc-' + (l.style || 'small')); p.textContent = l.text; under.append(p); });
    $('#scratchHint').textContent = C.scratch.hint || '';
    var cv = $('#scratchCanvas'), g = cv.getContext('2d'), lastW = 0, done = false, down = false, moves = 0;
    var paint = function () {
      var r = sc.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (Math.abs(r.width - lastW) < 2 && lastW) return; // ignore mobile address-bar height jitter
      lastW = r.width;
      cv.width = r.width * dpr; cv.height = r.height * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over';
      var gr = g.createLinearGradient(0, 0, r.width, r.height);
      gr.addColorStop(0, '#e9d3a0'); gr.addColorStop(.35, '#c9a15a'); gr.addColorStop(.6, '#f1dfae'); gr.addColorStop(1, '#b88f48');
      g.fillStyle = gr; g.fillRect(0, 0, r.width, r.height);
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1;
      for (var x = -r.height; x < r.width; x += 22) { g.beginPath(); g.moveTo(x, r.height); g.lineTo(x + r.height, 0); g.stroke(); }
      g.fillStyle = 'rgba(94,31,53,.85)'; g.textAlign = 'center';
      g.font = '500 13px Jost, sans-serif'; g.fillText('✦  SCRATCH HERE  ✦', r.width / 2, r.height / 2 + 4);
      g.font = 'italic 600 20px "Cormorant Garamond", serif'; g.fillText('a little surprise', r.width / 2, r.height / 2 + 32);
      g.globalCompositeOperation = 'destination-out';
      done = false; cv.style.opacity = 1; cv.style.pointerEvents = 'auto';
    };
    paint(); addEventListener('resize', paint);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastW = 0; paint(); });
    var scratchAt = function (e) {
      var r = cv.getBoundingClientRect();
      g.beginPath(); g.arc(e.clientX - r.left, e.clientY - r.top, 24, 0, 6.283); g.fill();
      if (!done && ++moves % 6 === 0) check(r);
    };
    var check = function (r) {
      var w = cv.width, h = cv.height, data = g.getImageData(0, 0, w, h).data, clear = 0, total = 0;
      for (var i = 3; i < data.length; i += 4 * 40) { total++; if (!data[i]) clear++; }
      if (total && clear / total > .5) {
        done = true; cv.style.opacity = 0; cv.style.pointerEvents = 'none';
        burst(r.left + r.width / 2, r.top + r.height / 2, 36);
      }
    };
    cv.addEventListener('pointerdown', function (e) { down = true; cv.setPointerCapture(e.pointerId); scratchAt(e); });
    cv.addEventListener('pointermove', function (e) { if (down) scratchAt(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { down = false; }); });
  }

  /* ---------- Blessings carousel ---------- */
  var ICONS = {
    heart: '<path d="M50 85 C20 65 10 40 25 25 C35 15 50 20 50 35 C50 20 65 15 75 25 C90 40 80 65 50 85Z"/>',
    rings: '<circle cx="36" cy="55" r="18"/><circle cx="64" cy="55" r="18"/><path d="M50 30 l4 7 l-8 0z"/>',
    star:  '<path d="M50 14 L59 40 L86 50 L59 60 L50 86 L41 60 L14 50 L41 40Z"/><circle cx="50" cy="50" r="6"/>',
    moon:  '<path d="M62 18 A34 34 0 1 0 82 66 A28 28 0 0 1 62 18Z"/>'
  };
  var track = $('#carTrack'), dots = $('#carDots');
  if (F.moments === false || !(C.moments || []).length) { $('#moments').hidden = true; }
  else if (track) {
    C.moments.forEach(function (m, i) {
      var s = el('div', 'slide s' + (i % 3));
      s.append(el('svg', ''));
      s.innerHTML = '<svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round">' + (ICONS[m.icon] || ICONS.heart) + '</svg>';
      var h3 = el('h3', 'script'); h3.textContent = m.title;
      var p = el('p'); p.textContent = m.text;
      s.append(h3, p); track.append(s);
      var d = el('button', 'dot' + (i ? '' : ' on')); d.type = 'button'; d.setAttribute('aria-label', 'Slide ' + (i + 1));
      d.addEventListener('click', function () { go(i); restart(); }); dots.append(d);
    });
    var idx = 0, n = C.moments.length, timer;
    var go = function (i) {
      idx = (i + n) % n; track.style.transform = 'translateX(' + (-100 * idx) + '%)';
      $$('.dot', dots).forEach(function (d, k) { d.classList.toggle('on', k === idx); });
    };
    var restart = function () { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(idx + 1); }, 4800); };
    restart();
    var x0 = null, car = $('#carousel');
    car.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); restart(); } x0 = null;
    });
    car.addEventListener('mouseenter', function () { clearInterval(timer); });
    car.addEventListener('mouseleave', restart);
  }

  /* ---------- Countdown flip ---------- */
  $$('.cd span').forEach(function (sp) {
    new MutationObserver(function () { sp.classList.remove('flip'); void sp.offsetWidth; sp.classList.add('flip'); })
      .observe(sp, { childList: true, characterData: true, subtree: true });
  });

  /* ---------- Gentle 3D tilt on cards (mouse only) ---------- */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.event, .venue').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(800px) rotateY(' + x * 6 + 'deg) rotateX(' + -y * 5 + 'deg) translateY(-6px)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }

  /* ---------- Burst when a message is sent ---------- */
  var form = $('#wishForm');
  if (form) new MutationObserver(function () {
    if (form.classList.contains('sent')) { var r = form.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 80, 40); }
  }).observe(form, { attributes: true, attributeFilter: ['class'] });
})();
