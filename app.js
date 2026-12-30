(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= CONFIG ================= */
  var PASSCODE = '2304';
  var IG_URL = 'https://instagram.com/freakyehasnain';
  var YT_ID = 'OlNwUcYHVaw'; // Behkana — Ali Tariq & Harshdeep Kaur (official audio, embeddable)
  var YT_URL = 'https://www.youtube.com/watch?v=' + YT_ID;

  // Add photos here: { src: 'assets/photos/1.jpg', caption: 'my favourite notification' }
  // The polaroid section stays hidden until at least one photo is listed.
  var PHOTOS = [
    { src: 'assets/photos/her-1.jpg', caption: 'my minuuu ♡' },
    { src: 'assets/photos/her-2.jpg', caption: "so pyari it's unfair" },
    { src: 'assets/photos/heart.jpg', caption: 'the heart we made' }
  ];

  var REASONS = [
    "you've been the most perfect girl to me — and i don't say that lightly.",
    "you're so pyari it's honestly unfair.",
    "one text from you fixes my whole mood.",
    "the way you laugh at my dumb jokes. even the bad ones.",
    "you listen to me ramble and never make me feel silly.",
    "your voice — even through a screen, it's my favourite sound.",
    "how you remember the little things i mention once.",
    "you're soft and strong at the same time, and it amazes me.",
    "how a 'good morning' from you feels like a warm hug.",
    "you're patient with me, even when i'm a lot.",
    "the way you believe in me when i doubt myself.",
    "your almost-laugh when you're trying to stay mad at me.",
    "how you say my name, even in a voice note.",
    "you make the distance feel a little smaller every single day.",
    "you're effortlessly stunning and you don't even try.",
    "how you forgive me when i mess up — and i do mess up.",
    "how safe my whole heart feels with you.",
    "because forever with you still doesn't feel long enough."
  ];

  /* ================= CONFETTI ================= */
  var fx = $('#fx');
  var ctx = fx.getContext('2d');
  var parts = [];
  var raf = 0;
  var COLORS = ['#6E1F2B', '#8F3442', '#B45A63', '#D5BFA1', '#E9D9C2', '#FFFDF9', '#B9935A'];

  function sizeFx() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = window.innerWidth * d;
    fx.height = window.innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  sizeFx();
  window.addEventListener('resize', sizeFx);

  function drawHeart(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.55);
    c.bezierCurveTo(-s * 1.15, -s * 0.2, -s * 0.55, -s * 0.95, 0, -s * 0.3);
    c.bezierCurveTo(s * 0.55, -s * 0.95, s * 1.15, -s * 0.2, 0, s * 0.55);
    c.closePath();
    c.fill();
  }

  function makeParticle(x, y, o) {
    o = o || {};
    var ang = o.ang !== undefined ? o.ang + (Math.random() - 0.5) * (o.spread || 0) : -Math.PI / 2 + (Math.random() - 0.5) * (o.spread !== undefined ? o.spread : Math.PI * 0.9);
    var sp = o.speed !== undefined ? o.speed * (0.55 + Math.random() * 0.9) : 4 + Math.random() * 6;
    return {
      x: x, y: y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      g: o.g !== undefined ? o.g : 0.14,
      w: 7 + Math.random() * 8, h: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.22,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      shape: Math.random() < 0.24 ? 'heart' : 'petal',
      life: 0, ttl: o.ttl || (90 + Math.random() * 70),
      sway: Math.random() * Math.PI * 2
    };
  }

  function burst(x, y, count, power) {
    if (reduceMotion) return;
    count = count || 36; power = power || 1;
    for (var i = 0; i < count; i++) parts.push(makeParticle(x, y, { speed: (3 + Math.random() * 7) * power, spread: Math.PI * 0.95 }));
    run();
  }

  function rain(count) {
    if (reduceMotion) return;
    count = count || 70;
    for (var i = 0; i < count; i++) {
      var p = makeParticle(Math.random() * window.innerWidth, -20 - Math.random() * window.innerHeight * 0.35, { ang: Math.PI / 2, spread: 0.5, speed: 2, g: 0.015, ttl: 240 + Math.random() * 140 });
      p.vx = (Math.random() - 0.5) * 1.4;
      parts.push(p);
    }
    run();
  }

  function run() { if (!raf) raf = requestAnimationFrame(tick); }

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life++;
      p.vy += p.g; p.vx *= 0.992; p.vy *= 0.994;
      p.x += p.vx + Math.sin((p.life + p.sway) * 0.08) * 0.45;
      p.y += p.vy; p.rot += p.vr;
      if (p.life > p.ttl || p.y > window.innerHeight + 40) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, Math.min(1, (p.ttl - p.life) / 22));
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.shape === 'heart') drawHeart(ctx, p.w * 0.72);
      else { ctx.beginPath(); ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(tick);
    else { raf = 0; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }

  /* ================= MUSIC ================= */
  var musicBtn = $('#music');
  var song = $('#song');
  var songFailed = false;

  function updateMusicUI() {
    var on = !!song && !song.paused && !songFailed;
    musicBtn.classList.toggle('is-playing', on);
    musicBtn.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' Behkana by Ali Tariq and Harshdeep Kaur');
  }

  function playSong() {
    if (!song || songFailed) return;
    var p = song.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () { updateMusicUI(); });
    }
  }

  function toggleMusic() {
    if (!song || songFailed) { window.open(YT_URL, '_blank', 'noopener'); return; }
    if (song.paused) playSong(); else song.pause();
  }

  if (song) {
    song.addEventListener('play', updateMusicUI);
    song.addEventListener('pause', updateMusicUI);
    song.addEventListener('error', function () { songFailed = true; updateMusicUI(); });
  }
  musicBtn.addEventListener('click', toggleMusic);

  function startMusicFromGesture() { playSong(); }

  function showMusic() {
    musicBtn.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { musicBtn.classList.add('music--show'); });
    });
  }

  /* ================= LOCK ================= */
  var lock = $('#lock');
  var main = $('#main');
  var pin = $('#pin');
  var pinDots = $$('#pin span');
  var lockMsg = $('#lockMsg');
  var keypad = $('#keypad');
  var buf = '';
  var unlocked = false;
  var WRONGS = ['nope, try again 🙈', 'not quite, my love ♡', 'hmm… think birthday 🎂'];
  var wrongI = 0;

  function paintPin() {
    pinDots.forEach(function (d, i) { d.classList.toggle('on', i < buf.length); });
  }

  function press(k) {
    if (unlocked) return;
    if (k === 'del') { buf = buf.slice(0, -1); paintPin(); return; }
    if (buf.length >= 4) return;
    buf += k;
    paintPin();
    if (buf.length === 4) setTimeout(checkCode, 200);
  }

  function checkCode() {
    if (buf === PASSCODE) { unlock(); return; }
    lockMsg.textContent = WRONGS[wrongI++ % WRONGS.length];
    pin.classList.remove('shake');
    void pin.offsetWidth;
    pin.classList.add('shake');
    if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) {} }
    setTimeout(function () { buf = ''; paintPin(); }, 480);
  }

  function unlock() {
    unlocked = true;
    lockMsg.textContent = '';
    pin.classList.add('good');
    burst(window.innerWidth / 2, window.innerHeight * 0.36, 52, 1.05);
    setTimeout(function () {
      lock.classList.add('lock--out');
      main.hidden = false;
      window.scrollTo(0, 0);
      initReveal();
      makePetals();
      setTimeout(function () { lock.hidden = true; }, 850);
    }, 280);
  }

  keypad.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-k]');
    if (b) press(b.getAttribute('data-k'));
  });

  document.addEventListener('keydown', function (e) {
    if (unlocked || !lock || lock.hidden) return;
    if (e.key >= '0' && e.key <= '9') press(e.key);
    else if (e.key === 'Backspace') press('del');
  });

  /* ================= REVEAL ON SCROLL ================= */
  var revealInited = false;
  function initReveal() {
    if (revealInited) return;
    revealInited = true;
    var els = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ================= PETALS ================= */
  function makePetals() {
    var host = $('#petals');
    if (!host || reduceMotion) return;
    var cols = ['#8F3442', '#B45A63', '#D5BFA1', '#E9D9C2', '#C98A8F'];
    for (var i = 0; i < 16; i++) {
      var p = document.createElement('span');
      p.className = 'petal' + (i % 4 === 0 ? ' petal--heart' : '');
      var s = 0.6 + Math.random() * 0.9;
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.background = cols[i % cols.length];
      p.style.opacity = (0.22 + Math.random() * 0.4).toFixed(2);
      p.style.width = (14 * s).toFixed(1) + 'px';
      p.style.height = (11 * s).toFixed(1) + 'px';
      p.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
      p.style.animationDelay = (-Math.random() * 16).toFixed(1) + 's';
      p.style.setProperty('--drift', (Math.random() * 120 - 60).toFixed(0) + 'px');
      p.style.setProperty('--spin', (180 + Math.random() * 360).toFixed(0) + 'deg');
      host.appendChild(p);
    }
  }

  /* ================= ENVELOPE ================= */
  var envBtn = $('#envBtn');
  var envTap = $('#envTap');
  var envOpened = false;
  envBtn.addEventListener('click', function () {
    if (envOpened) return;
    envOpened = true;
    envBtn.classList.add('open');
    envTap.classList.add('gone');
    startMusicFromGesture();
    showMusic();
    var r = envBtn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.42, 46, 1.05);
    setTimeout(function () {
      var hero = $('#hero');
      if (hero && hero.scrollIntoView) hero.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, 1150);
  });

  /* ================= CAKE ================= */
  var blown = 0;
  var cakeHint = $('#cakeHint');
  var cakeDone = $('#cakeDone');
  $$('.candle').forEach(function (c) {
    c.addEventListener('click', function () { blowCandle(c); });
    c.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blowCandle(c); }
    });
  });

  function blowCandle(c) {
    if (c.classList.contains('out')) return;
    var fl = c.querySelector('.flame');
    var b = fl.getBoundingClientRect();
    c.classList.add('out');
    burst(b.left + b.width / 2, b.top + b.height / 2, 12, 0.55);
    blown++;
    if (blown >= 2) {
      if (cakeHint) cakeHint.classList.add('fade');
      setTimeout(function () {
        cakeDone.textContent = 'wish made ✨';
        cakeDone.classList.add('show');
        burst(window.innerWidth / 2, window.innerHeight * 0.45, 44, 0.95);
      }, 380);
    }
  }

  /* ================= POLAROIDS ================= */
  (function initPolaroids() {
    var sec = $('#polaroids');
    var strip = $('#polasStrip');
    if (!sec || !strip || !PHOTOS.length) return;
    sec.hidden = false;
    PHOTOS.forEach(function (p, i) {
      var fig = document.createElement('figure');
      fig.className = 'pola';
      fig.style.setProperty('--tilt', [-3, 2, -1.5, 2.5][i % 4] + 'deg');
      var tape = document.createElement('span');
      tape.className = 'pola__tape'; tape.setAttribute('aria-hidden', 'true');
      var img = document.createElement('img');
      img.className = 'pola__img'; img.src = p.src; img.alt = p.caption || 'a memory of us'; img.loading = 'lazy';
      img.addEventListener('error', function () { fig.remove(); });
      var cap = document.createElement('figcaption');
      cap.className = 'pola__cap'; cap.textContent = p.caption || '';
      fig.appendChild(tape); fig.appendChild(img); fig.appendChild(cap);
      strip.appendChild(fig);
    });

    function showFlash() {
      if (reduceMotion) return;
      var f = document.createElement('div');
      f.className = 'flashfx';
      document.body.appendChild(f);
      requestAnimationFrame(function () { f.classList.add('go'); });
      setTimeout(function () { f.remove(); }, 1000);
    }

    var fired = false;
    function revealPolas() {
      if (fired) return; fired = true;
      showFlash();
      $$('.pola', strip).forEach(function (el, i) {
        setTimeout(function () { el.classList.add('in'); }, 160 + i * 150);
      });
    }
    if (reduceMotion || !('IntersectionObserver' in window)) { $$('.pola', strip).forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { revealPolas(); io.disconnect(); } });
    }, { threshold: 0.25 });
    io.observe(sec);
  })();

  /* ================= 18 THINGS DECK ================= */
  var deck = $('#deck');
  var deckEnd = $('#deckEnd');
  var counter = $('#deckCounter');
  var againBtn = $('#deckAgain');
  var idx = 0, busy = false;
  var cards = []; // [top, second, third]

  function makeCard(j) {
    var el = document.createElement('div');
    el.className = 'deck__card';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '-1');
    el.setAttribute('aria-label', 'Reason ' + (j + 1) + ' of ' + REASONS.length);
    el.innerHTML =
      '<span class="deck__num">№ ' + String(j + 1).padStart(2, '0') + '</span>' +
      '<span class="deck__heart" aria-hidden="true">♡</span>' +
      '<p class="deck__text"></p>' +
      '<span class="deck__hint" aria-hidden="true">tap for the next one</span>';
    el.querySelector('.deck__text').textContent = REASONS[j];
    el.addEventListener('click', onCardClick);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCardClick(); }
    });
    return el;
  }

  function onCardClick() {
    if (busy || !cards.length) return;
    var top = cards[0];
    if (top.dataset.pos !== '0') return;
    busy = true;
    top.classList.add('leaving');
    top.style.pointerEvents = 'none';
    setTimeout(function () {
      top.remove();
      cards.shift();
      idx++;
      layoutCard(0, true);
      cards.forEach(function (c, i) { layoutCard(i, i === 0); });
      // bring in a new card at the bottom of the deck
      var nextJ = idx + cards.length;
      if (nextJ < REASONS.length) {
        var nc = makeCard(nextJ);
        nc.dataset.pos = String(cards.length);
        deck.insertBefore(nc, deck.firstChild);
        cards.push(nc);
        layoutCard(cards.length - 1, cards.length - 1 === 0);
      }
      if (idx >= REASONS.length) showEnd();
      else counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + REASONS.length;
      busy = false;
    }, 400);
  }

  function layoutCard(i, isTop) {
    var c = cards[i];
    if (!c) return;
    c.dataset.pos = String(i);
    c.setAttribute('tabindex', isTop ? '0' : '-1');
    if (isTop) c.setAttribute('aria-label', 'Reason ' + (idx + 1) + ' of ' + REASONS.length + '. Tap for the next one.');
  }

  function showEnd() {
    deckEnd.hidden = false;
    counter.hidden = true;
    burst(window.innerWidth / 2, window.innerHeight * 0.5, 40, 0.9);
  }

  function resetDeck() {
    cards.forEach(function (c) { c.remove(); });
    cards = []; idx = 0; busy = false;
    deckEnd.hidden = true; counter.hidden = false;
    for (var j = 2; j >= 0 && j < REASONS.length; j--) {
      var el = makeCard(j);
      el.dataset.pos = String(j);
      deck.insertBefore(el, deck.firstChild);
      cards[j] = el;
    }
    layoutCard(0, true);
    counter.textContent = '01 / ' + String(REASONS.length).padStart(2, '0');
  }

  againBtn.addEventListener('click', resetDeck);
  resetDeck();

  /* ================= FINALE ================= */
  var petalsBtn = $('#petalsBtn');
  if (petalsBtn) petalsBtn.addEventListener('click', function () {
    rain(80);
  });
})();
