/* Renders the invitation from config.js. Customise config.js, not this file. */
(function () {
  'use strict';
  var C = window.INVITE;
  if (!C) { console.error('config.js is missing or has an error.'); return; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function h(tag, props) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v === false || v == null) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var kids = [].concat(arguments[i]).flat(Infinity);
      kids.forEach(function (c) { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
    }
    return e;
  }
  function setText(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }
  function enc(s) { return encodeURIComponent(s); }
  var F = C.features || {};
  var couple = C.couple, hosts = C.hosts, T = C.text;

  /* ---------- Theme ---------- */
  var THEMES = {
    rose:     { primary: '#8a3450', primaryDark: '#5e1f35', accent: '#c9a15a', paper: '#fff7f4', sky: ['#4a3b63', '#a2678b', '#e8a1a0', '#fbd9c4'] },
    emerald:  { primary: '#0f4c3a', primaryDark: '#0a3328', accent: '#b8914a', paper: '#fbf7ee', sky: ['#0a3328', '#2b6b5a', '#9cc3a8', '#eadfbd'] },
    burgundy: { primary: '#6d1a2c', primaryDark: '#4a111e', accent: '#c19a5b', paper: '#fcf6f0', sky: ['#3b1630', '#8a3a4f', '#d98f7e', '#f6d3b3'] },
    navy:     { primary: '#1b2f55', primaryDark: '#111e3a', accent: '#c4a15a', paper: '#f8f6f1', sky: ['#111e3a', '#4b5f8c', '#c79aa3', '#f2d1b0'] }
  };
  var th = typeof C.theme === 'object' ? Object.assign({}, THEMES.rose, C.theme) : (THEMES[C.theme] || THEMES.rose);
  var root = document.documentElement.style;
  root.setProperty('--primary', th.primary);
  root.setProperty('--primary-dark', th.primaryDark);
  root.setProperty('--accent', th.accent);
  root.setProperty('--paper', th.paper);
  var sk = th.sky || THEMES.rose.sky;
  root.setProperty('--sky', 'linear-gradient(180deg,' + sk[0] + ' 0%,' + sk[1] + ' 34%,' + sk[2] + ' 66%,' + sk[3] + ' 88%,' + th.paper + ' 100%)');
  var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = th.primary;

  // Eight-pointed star (khatam) tile, drawn in the accent colour
  var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90' viewBox='0 0 90 90'>" +
    "<g fill='none' stroke='" + th.accent + "' stroke-width='1' opacity='.38'>" +
    "<path d='M45 9 L54 36 L81 45 L54 54 L45 81 L36 54 L9 45 L36 36Z'/>" +
    "<rect x='22' y='22' width='46' height='46' transform='rotate(45 45 45)'/>" +
    "<circle cx='45' cy='45' r='5'/><path d='M0 0 L9 9 M90 0 L81 9 M0 90 L9 81 M90 90 L81 81'/></g></svg>";
  root.setProperty('--pattern', 'url("data:image/svg+xml,' + enc(svg) + '")');

  /* ---------- Static text ---------- */
  var names = couple.first + ' & ' + couple.second;
  document.title = names + ' — Wedding Invitation';
  [['introMono', 'monogram'], ['brandImg', 'monogram'], ['footMono', 'monogram']].forEach(function (p) {
    var el = document.getElementById(p[0]); if (el && couple.monogram) el.src = couple.monogram;
  });
  setText('introNames', names);
  setText('brandName', names);
  setText('bismillahEn', T.bismillahEnglish);
  setText('heroLine', T.heroLine);
  setText('heroFirst', couple.first);
  setText('heroSecond', couple.second);
  setText('heroDate', T.heroDateLine);
  setText('heroTag', T.heroTag || '');
  setText('footTag', T.footerTagline || '');
  setText('hostName', hosts.name);
  setText('hostRel', '(' + hosts.relation + ')');
  setText('invIntro', T.invitationIntro);
  setText('groomFull', couple.groomFull);
  setText('brideFull', couple.brideFull);
  setText('brideFamily', couple.brideFamily);
  setText('invOutro', T.invitationOutro);
  setText('guestMessage', T.guestMessage);
  setText('footNames', couple.first + ' weds ' + couple.second);
  setText('footRsvp', hosts.rsvpLine);
  if (hosts.phone) {
    var fr = $('#footRsvp');
    fr.append(h('br'), h('a', { href: 'tel:+91' + hosts.phone, style: 'color:inherit', text: hosts.phone }));
  }
  var fh = $('#footHosts');
  fh.append(hosts.name, h('br'), '& ' + hosts.relation.replace(/^W\/o\s*/i, ''));
  (hosts.complimentsAddress || []).forEach(function (l) { fh.append(h('br'), l); });
  $('#heroLine').dataset.en = T.heroLine;

  /* ---------- Personalised guest (?guest=Name) ---------- */
  var params = new URLSearchParams(location.search);
  var guest = (params.get('guest') || '').trim().slice(0, 60);
  if (guest) {
    var g = $('#guestGreet'); g.textContent = 'Dear ' + guest + ','; g.hidden = false;
    $('#fName').value = guest;
  }

  /* ---------- Events ---------- */
  var venues = C.venues || {};
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  // Read the calendar date straight from the ISO string so it never shifts with the viewer's timezone
  function parts(iso) { var m = iso.match(/(\d{4})-(\d{2})-(\d{2})/); return { y: +m[1], mo: +m[2] - 1, d: +m[3] }; }
  function mapsLink(v) { return 'https://www.google.com/maps/search/?api=1&query=' + enc(v.mapQuery); }

  function icsDate(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function downloadICS(ev) {
    var v = ev.venue && venues[ev.venue];
    var start = new Date(ev.start), end = new Date(+start + (ev.durationHours || 3) * 3600000);
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + ev.id + '@wedding-invitation', 'DTSTAMP:' + icsDate(new Date()), 'DTSTART:' + icsDate(start), 'DTEND:' + icsDate(end),
      'SUMMARY:' + icsEsc(ev.title + ' — ' + names),
      'DESCRIPTION:' + icsEsc([ev.timeText, ev.note].filter(Boolean).join('\n')),
      v ? 'LOCATION:' + icsEsc(v.name + ', ' + v.address.join(' ')) : 'X-NOTE:Venue to be confirmed',
      'END:VEVENT', 'END:VCALENDAR'];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var a = h('a', { href: URL.createObjectURL(blob), download: ev.id + '.ics' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }

  var evWrap = $('#events');
  (C.events || []).forEach(function (ev) {
    var p = parts(ev.start), dt = new Date(p.y, p.mo, p.d);
    var v = ev.venue && venues[ev.venue];
    var card = h('article', { class: 'event reveal' + (ev.featured ? ' featured' : '') },
      h('div', { class: 'ev-date' },
        h('span', { class: 'ev-day', text: String(p.d).padStart(2, '0') }),
        h('span', { class: 'ev-month', text: MONTHS[p.mo] + ' ' + p.y }),
        h('span', { class: 'ev-weekday', text: DAYS[dt.getDay()] })),
      h('h3', { class: 'ev-title', text: ev.title }),
      ev.subtitle && h('p', { class: 'ev-sub', text: '(' + ev.subtitle + ')' }),
      h('p', { class: 'ev-time', text: ev.timeText }),
      ev.details && h('ul', { class: 'ev-details' }, ev.details.map(function (d) { return h('li', { text: d }); })),
      ev.note && h('p', { class: 'ev-note', text: ev.note }),
      v && h('p', { class: 'ev-venue', text: v.name }),
      h('div', { class: 'ev-actions' },
        v && h('a', { class: 'btn small', href: mapsLink(v), target: '_blank', rel: 'noopener', 'data-i18n': 'directions', text: 'Directions' }),
        h('button', { class: 'btn small', type: 'button', 'data-i18n': 'addcal', text: 'Add to calendar', onclick: function () { downloadICS(ev); } })));
    evWrap.append(card);
  });

  /* ---------- Venues (maps load only when asked) ---------- */
  var vGrid = $('#venueGrid');
  var shown = {};
  (C.events || []).forEach(function (ev) { if (ev.venue && venues[ev.venue]) (shown[ev.venue] = shown[ev.venue] || []).push(ev.title); });
  var PIN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  var mapObserver = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      mapObserver.unobserve(e.target);
      var box = e.target, q = box.dataset.q;
      var fr = h('iframe', { src: 'https://www.google.com/maps?q=' + enc(q) + '&output=embed', loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', title: 'Map to ' + box.dataset.name });
      fr.addEventListener('load', function () { box.classList.add('loaded'); });
      box.append(fr);
    });
  }, { rootMargin: '300px' });

  Object.keys(shown).forEach(function (key) {
    var v = venues[key];
    var pin = h('span', { class: 'venue-pin' }); pin.innerHTML = PIN;
    var box = h('div', { class: 'map-box', 'data-q': v.mapQuery, 'data-name': v.name }, h('span', { class: 'map-skel' }));
    mapObserver.observe(box);
    var full = v.name + ', ' + v.address.join(' ');
    vGrid.append(h('article', { class: 'venue reveal' },
      h('div', { class: 'venue-top' },
        pin,
        h('p', { class: 'venue-for', text: shown[key].join(' · ') }),
        h('h3', { class: 'venue-name', text: v.name })),
      h('div', { class: 'venue-body' },
        h('p', { class: 'venue-addr' }, v.address.map(function (l, i) { return i ? [h('br'), l] : l; })),
        box,
        h('div', { class: 'venue-actions' },
          h('a', { class: 'btn primary small', href: mapsLink(v), target: '_blank', rel: 'noopener', 'data-i18n': 'directions', text: 'Directions' }),
          h('button', { class: 'btn small', type: 'button', text: 'Copy address', onclick: function () {
            var b = this, old = b.textContent, done = function () { b.textContent = 'Copied ✓'; setTimeout(function () { b.textContent = old; }, 1600); };
            if (navigator.clipboard) navigator.clipboard.writeText(full).then(done, done); else done();
          } })))));
  });
  if (!Object.keys(shown).length) $('#venues').hidden = true;

  /* ---------- Gallery ---------- */
  if (F.gallery !== false && C.photos && C.photos.length) {
    $('#gallery').hidden = false;
    C.photos.forEach(function (ph) {
      $('#galleryGrid').append(h('figure', { class: 'reveal' }, h('img', { src: ph.src, alt: ph.caption || names, loading: 'lazy' })));
    });
  }

  /* ---------- Countdown ---------- */
  var target = (C.events || []).filter(function (e) { return e.id === C.countdownTo; })[0];
  if (F.countdown === false || !target) { $('#countdown').hidden = true; }
  else {
    setText('cdLabel', 'Until the ' + target.title + (target.subtitle ? ' (' + target.subtitle + ')' : ''));
    var tt = +new Date(target.start);
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var tick = function () {
      var d = Math.max(0, tt - Date.now());
      setText('cd-d', pad(Math.floor(d / 864e5)));
      setText('cd-h', pad(Math.floor(d / 36e5 % 24)));
      setText('cd-m', pad(Math.floor(d / 6e4 % 60)));
      setText('cd-s', pad(Math.floor(d / 1e3 % 60)));
      if (d === 0) { $('#cdGrid').hidden = true; $('#cdDone').hidden = false; clearInterval(timer); }
    };
    var timer = setInterval(tick, 1000); tick();
  }

  /* ---------- Message form → Gmail via FormSubmit ---------- */
  var form = $('#wishForm');
  if (F.rsvpForm === false) { $('#wishes').hidden = true; $('a[href="#wishes"]').hidden = true; }
  else {
    var gsel = $('#fGuests');
    for (var n = 1; n <= ((C.form && C.form.maxGuests) || 6); n++) gsel.append(h('option', { value: n, text: String(n) }));
    var checks = $('#eventChecks');
    (C.events || []).filter(function (e) { return e.rsvp; }).forEach(function (e) {
      checks.append(h('label', { class: 'choice' }, h('input', { type: 'checkbox', name: 'event', value: e.title }), h('span', { text: e.title })));
    });
    form.addEventListener('change', function () {
      var r = form.querySelector('input[name=attending]:checked');
      var yes = r && r.value !== "Sorry, can't make it";
      $('#eventPicks').hidden = !(yes && checks.children.length);
      $('#guestCountWrap').hidden = !yes;
    });

    var status = $('#formStatus'), btn = $('#sendBtn');
    var configured = C.email && !/YOUR_EMAIL/i.test(C.email);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status';
      var name = $('#fName').value.trim();
      var att = form.querySelector('input[name=attending]:checked');
      if (!name || !att) { status.className = 'form-status err'; status.textContent = 'Please add your name and tell us if you can join.'; return; }
      var picked = $$('input[name=event]:checked', form).map(function (i) { return i.value; });
      var data = {
        name: name,
        email: $('#fEmail').value.trim() || '(not given)',
        attending: att.value,
        celebrations: picked.length ? picked.join(', ') : '(not specified)',
        guests: $('#fGuests').value,
        message: $('#fMsg').value.trim() || '(no message)',
        _subject: (C.form && C.form.subject) || 'New wedding wish',
        _template: 'table', _captcha: 'false', _honey: form.querySelector('[name=_honey]').value
      };
      if ($('#fEmail').value.trim()) data._replyto = $('#fEmail').value.trim();
      var mailBody = Object.keys(data).filter(function (k) { return k[0] !== '_'; }).map(function (k) { return k + ': ' + data[k]; }).join('\n');
      var mailto = configured ? 'mailto:' + C.email + '?subject=' + enc(data._subject) + '&body=' + enc(mailBody) : null;
      var fail = function () {
        status.className = 'form-status err'; status.textContent = '';
        status.append('Sorry, that didn\u2019t go through. ');
        if (mailto) status.append(h('a', { href: mailto, text: 'Send it by email instead' }), '.');
        btn.disabled = false;
      };
      if (!configured) { console.warn('Set your Gmail in config.js (email) to receive messages.'); fail(); return; }
      btn.disabled = true; status.textContent = 'Sending…';
      fetch('https://formsubmit.co/ajax/' + enc(C.email), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && (j.success === true || j.success === 'true')) {
          form.classList.add('sent'); status.className = 'form-status ok';
          status.textContent = 'Jazak Allah Khair, ' + name.split(' ')[0] + '! Your message has reached us with love. 💌';
        } else fail();
      }).catch(fail);
    });
  }

  /* ---------- Share ---------- */
  if (F.share === false) { $('#shareRow').hidden = true; }
  else {
    var cleanUrl = location.origin + location.pathname;
    $('#waShare').href = 'https://wa.me/?text=' + enc(T.shareText + ' ' + cleanUrl);
    $('#copyLink').addEventListener('click', function () {
      var b = this, old = b.textContent;
      var done = function () { b.textContent = '✓'; setTimeout(function () { b.textContent = old; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(cleanUrl).then(done, done); else done();
    });
  }

  /* ---------- Language toggle (English <-> Urdu) ---------- */
  var UR = {
    tap: 'کھولنے کے لیے ٹیپ کریں', nav_invitation: 'دعوت', nav_programme: 'پروگرام', nav_venues: 'مقامات', nav_wishes: 'پیغام',
    hero_line: 'خوشی سے بھرے دل کے ساتھ، ہم آپ کو شادی کی تقریبات میں مدعو کرتے ہیں',
    eb_invitation: 'ہمارے ساتھ شامل ہوں', t_invitation: 'آپ کا دلی خیرمقدم ہے',
    eb_scratch: 'ایک چھوٹا سا سرپرائز', t_scratch: 'کھرچ کر دیکھیں', eb_moments: 'یادگار لمحات', t_moments: 'ہماری دعائیں',
    eb_programme: 'پروگرام', t_programme: 'جشن کے دن',
    eb_venues: 'مقام', t_venues: 'ہمیں کہاں ڈھونڈیں',
    eb_wishes: 'آپ کی دعائیں', t_wishes: 'ہمیں پیغام بھیجیں',
    days: 'دن', hours: 'گھنٹے', mins: 'منٹ', secs: 'سیکنڈ',
    directions: 'راستہ', addcal: 'کیلنڈر میں شامل کریں', showmap: 'نقشہ دیکھیں',
    f_name: 'آپ کا نام', f_email: 'ای میل', f_attend: 'کیا آپ تشریف لائیں گے؟', f_events: 'کون سی تقریبات؟', f_guests: 'مہمانوں کی تعداد', f_msg: 'آپ کی دعائیں',
    send: 'پیغام بھیجیں', compliments: 'نیک تمناؤں کے ساتھ', share_wa: 'واٹس ایپ پر شیئر کریں', share_copy: 'لنک کاپی کریں'
  };
  var i18n = $$('[data-i18n]');
  var langBtn = $('#langBtn'), lang = 'en';
  function applyLang() {
    i18n.forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (!el.dataset.en) el.dataset.en = el.innerHTML;
      var ur = lang === 'ur' && UR[k];
      el.innerHTML = ur ? UR[k] : el.dataset.en;
      el.classList.toggle('ur', !!ur);
      if (ur) el.setAttribute('dir', 'rtl'); else el.removeAttribute('dir');
    });
    $('#langLabel').textContent = lang === 'ur' ? 'English' : 'اردو';
    $('#langLabel').classList.toggle('ur', lang === 'en');
  }
  if (F.languageToggle === false) langBtn.hidden = true;
  else {
    // events/venues buttons were created after the first scan, so refresh the list
    langBtn.addEventListener('click', function () { i18n = $$('[data-i18n]'); lang = lang === 'en' ? 'ur' : 'en'; applyLang(); });
    $('#langLabel').classList.add('ur');
    if (params.get('lang') === 'ur') { lang = 'ur'; applyLang(); }
  }

  /* ---------- Intro doors ---------- */
  var intro = $('#intro'), music = null;
  function openSite() {
    intro.classList.add('open');
    document.body.classList.remove('locked');
    setTimeout(function () { intro.classList.add('gone'); }, 1600);
    if (music) music.play().catch(function () {});
  }
  if (F.intro === false || params.has('skipintro')) { intro.classList.add('gone'); document.body.classList.remove('locked'); }
  else { $('#openBtn').addEventListener('click', openSite); }

  /* ---------- Music (optional) ---------- */
  if (C.music) {
    music = new Audio(C.music); music.loop = true; music.volume = .55;
    var mb = $('#musicBtn'); mb.hidden = false; document.body.classList.add('has-music');
    function setMb(on) {
      mb.classList.toggle('off', !on);
      mb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/>' + (on ? '<path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + '</svg>';
      mb.setAttribute('aria-label', on ? 'Mute music' : 'Unmute music');
    }
    setMb(false);
    music.addEventListener('play', function () { setMb(true); });
    music.addEventListener('pause', function () { setMb(false); });
    mb.addEventListener('click', function () {
      if (music.paused) music.play().catch(function () {}); else music.pause();
    });
  }

  /* ---------- Top bar + reveal ---------- */
  var bar = $('#topbar');
  var onScroll = function () { bar.classList.toggle('scrolled', window.scrollY > 60); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $$('.reveal').forEach(function (el) { io.observe(el); });

  /* ---------- Gold sparkle ---------- */
  var cv = $('#sparkle');
  if (F.sparkle === false || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { cv.hidden = true; }
  else {
    var cx = cv.getContext('2d'), W, H, dots = [];
    var size = function () { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener('resize', size);
    var N = innerWidth < 700 ? 22 : 40;
    var mk = function (fresh) { return { x: Math.random() * W, y: fresh ? H + 10 : Math.random() * H, r: .6 + Math.random() * 1.7, v: .15 + Math.random() * .4, a: .2 + Math.random() * .5, p: Math.random() * 6.28 }; };
    for (var i = 0; i < N; i++) dots.push(mk(false));
    (function frame() {
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = th.accent;
      dots.forEach(function (d, i) {
        d.y -= d.v; d.p += .02; d.x += Math.sin(d.p) * .25;
        if (d.y < -10) dots[i] = mk(true);
        cx.globalAlpha = d.a * (.6 + .4 * Math.sin(d.p * 2));
        cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 6.283); cx.fill();
      });
      requestAnimationFrame(frame);
    })();
  }
})();
