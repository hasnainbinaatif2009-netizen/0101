(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= CONFIG ================= */
  var PASSCODE = '2304';
  var YT_ID = 'OlNwUcYHVaw'; // Behkana — Ali Tariq & Harshdeep Kaur (official audio)
  var YT_URL = 'https://www.youtube.com/watch?v=' + YT_ID;

  // Photos, shown one at a time. The section stays hidden until at least one is listed.
  var PHOTOS = [
    { src: 'assets/photos/her-1.jpg', caption: 'itni haseen bchi' },
    { src: 'assets/photos/her-2.jpg', caption: 'meri jaan <3' }
  ];

  /* ================= CONFETTI (candles only) ================= */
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
      shape: Math.random() < 0.28 ? 'heart' : 'petal',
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

  /* ================= FLASH ================= */
  var flashEl = $('#flash');
  function showFlash() {
    if (!flashEl || reduceMotion) return;
    flashEl.classList.remove('go');
    void flashEl.offsetWidth;
    flashEl.classList.add('go');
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
    burst(window.innerWidth / 2, window.innerHeight * 0.36, 48, 1.05);
    setTimeout(function () {
      lock.classList.add('lock--out');
      main.hidden = false;
      window.scrollTo(0, 0);
      initReveal();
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

  /* ================= THE HEART WE MADE ================= */
  (function initHeart() {
    var sec = $('#heart');
    if (!sec) return;
    if (reduceMotion || !('IntersectionObserver' in window)) { sec.classList.add('heart--draw'); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { sec.classList.add('heart--draw'); io.disconnect(); }
      });
    }, { threshold: 0.4 });
    io.observe(sec);
  })();

  /* ================= ENVELOPE ================= */
  var envBtn = $('#envBtn');
  var envTap = $('#envTap');
  var envOpened = false;
  envBtn.addEventListener('click', function () {
    if (envOpened) return;
    envOpened = true;
    envBtn.classList.add('open');
    envTap.classList.add('gone');
    playSong();
    showMusic();
    var r = envBtn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.42, 40, 1.05);
    setTimeout(function () {
      var heartSec = $('#heart');
      if (heartSec && heartSec.scrollIntoView) heartSec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, 1150);
  });

  /* ================= PHOTOS (one at a time) ================= */
  (function initPhotos() {
    var sec = $('#photos');
    var btn = $('#shotBtn');
    var img = $('#shotImg');
    var cap = $('#shotCap');
    var dotsHost = $('#dots');
    var hint = $('#photoHint');
    if (!sec || !btn || !img || !cap || !dotsHost || !PHOTOS.length) return;
    sec.hidden = false;

    var tilts = ['-2.4deg', '2.1deg', '-1.6deg'];
    var i = 0;
    var busy = false;

    if (PHOTOS.length < 2) {
      dotsHost.hidden = true;
      if (hint) hint.hidden = true;
    } else {
      PHOTOS.forEach(function (p, n) {
        var d = document.createElement('button');
        d.type = 'button';
        d.className = 'dot';
        d.setAttribute('aria-label', 'Photo ' + (n + 1) + ' of ' + PHOTOS.length);
        d.addEventListener('click', function () { if (n !== i) go(n); });
        dotsHost.appendChild(d);
      });
    }
    var dots = $$('button', dotsHost);

    function paint() {
      var p = PHOTOS[i];
      img.src = p.src;
      img.alt = p.caption || 'a photo for you';
      cap.textContent = p.caption || '';
      btn.style.setProperty('--tilt', tilts[i % tilts.length]);
      dots.forEach(function (d, n) {
        d.classList.toggle('on', n === i);
        if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      if (hint && PHOTOS.length > 1) {
        hint.textContent = i === PHOTOS.length - 1 ? 'tap to see them again ♡' : 'tap for the next one ♡';
      }
      btn.setAttribute('aria-label', (p.caption ? p.caption + ' — ' : '') + 'photo ' + (i + 1) + ' of ' + PHOTOS.length + (PHOTOS.length > 1 ? '. Tap for the next one.' : ''));
    }

    function go(n) {
      if (busy) return;
      busy = true;
      btn.classList.add('is-out');
      showFlash();
      setTimeout(function () {
        i = ((n % PHOTOS.length) + PHOTOS.length) % PHOTOS.length;
        paint();
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            btn.classList.remove('is-out');
            busy = false;
          });
        });
      }, 170);
    }

    btn.addEventListener('click', function () { if (PHOTOS.length > 1) go(i + 1); });

    paint();
    btn.classList.add('is-out');

    function firstShow() {
      if (reduceMotion) { btn.classList.remove('is-out'); return; }
      showFlash();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { btn.classList.remove('is-out'); });
      });
    }

    if (reduceMotion || !('IntersectionObserver' in window)) { btn.classList.remove('is-out'); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { firstShow(); io.disconnect(); }
      });
    }, { threshold: 0.3 });
    io.observe(sec);
  })();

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
})();
