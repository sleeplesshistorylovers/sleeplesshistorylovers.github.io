/* Sleepless History Lovers v5 - page behaviour.
   1 stars  2 hero depth scene (hero3d.js, loaded late)  3 genre buttons (filter + jump)  4 featured story from episodes.json
   5 card motion: the approved 12/5 look built live from each card's own still in ONE shared WebGL canvas:
     layered parallax (rigid subject cut-out slides more than the back) or a flat slide, soft focus on the back,
     one light sweep, grain, vignette, and soft rain or rising embers to match the card's sound. One direction only,
     eases to rest at 18 s; restarts from the still on the next hover. No video loops. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, raf = requestAnimationFrame;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var L = null;

  /* ---------- 1 STARS (fixed canvas behind everything) ---------- */
  var cv = document.getElementById('stars'), cx = cv.getContext('2d'), S = [], dpr = Math.min(devicePixelRatio || 1, 2), W = 0, Hh = 0, lastW = -1, running = false, last = 0;
  function make() { var n = Math.round(Math.min(innerWidth < 761 ? 110 : 300, innerWidth * innerHeight / 5200)); S = []; for (var i = 0; i < n; i++) { var z = Math.random(); S.push({ x: Math.random(), y: Math.random(), z: z, r: .35 + z * 1.15, a: .3 + Math.random() * .6, b: i % 8 === 0, p: Math.random() * 6.283, sp: .0011 + Math.random() * .0016, c: Math.random() < .09 ? [255, 224, 160] : (Math.random() < .5 ? [198, 212, 255] : [238, 240, 255]) }) } }
  function size() { W = innerWidth; Hh = innerHeight; cv.width = W * dpr; cv.height = Hh * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); if (W !== lastW) { lastW = W; make() } draw(performance.now(), true) }
  function draw(t, force) {
    if (!force && t - last < 33) { loop(); return } last = t; cx.clearRect(0, 0, W, Hh); var sy = scrollY;
    for (var i = 0; i < S.length; i++) {
      var s = S[i], a = s.a, c = s.c, y = ((s.y * Hh - sy * (.015 + s.z * .05)) % Hh + Hh) % Hh;
      var r = s.r;
      if (s.b) { r = Math.max(r, 1.3); if (!reduce) { var k = (Math.sin(t * s.sp + s.p) + 1) / 2, m = k * k * (3 - 2 * k); a = .04 + .96 * m; if (m > .55) { var g = (m - .55) / .45; cx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (g * .16).toFixed(3) + ')'; cx.beginPath(); cx.arc(s.x * W, y, r * 3.6, 0, 6.283); cx.fill() } } else a = .9 }   // twinkle: fade to almost nothing and back to a bright point with a soft halo (period ~2.5-5.7 s; Rathna 12/6: 'the stars don't blink' - was 7-18 s, too slow to notice)
      cx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; cx.beginPath(); cx.arc(s.x * W, y, r, 0, 6.283); cx.fill()
    }
    if (!force) loop()
  }
  function loop() { if (!reduce && !document.hidden) { running = true; raf(draw) } else running = false }
  size(); addEventListener('resize', size);
  if (document.readyState === 'complete') loop(); else addEventListener('load', function () { setTimeout(loop, 300) }, { once: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !running) loop() });
  if (reduce) addEventListener('scroll', function () { draw(0, true) }, { passive: true });

  /* ---------- 2 HERO: art drifts a little slower than the page; Three.js depth scene loads after paint ---------- */
  var hero = document.querySelector('.hero'), art = document.getElementById('hart'), copy = hero.querySelector('.hero-copy'), nav = document.querySelector('.nav'), tick = false;
  function upd() {
    var fs = document.getElementById('fsub'), en = document.getElementById('end'); if (fs) fs.classList.toggle('on', scrollY > innerHeight * .55 && !(en && en.getBoundingClientRect().top < innerHeight));   // hides at the closing Subscribe section + footer (persona reviews: it covered the footer)   // Subscribe stays on screen once you leave the hero
    tick = false; var y = scrollY, vh = innerHeight, k = Math.min(y / vh, 1.8);
    if (nav) nav.classList.toggle('solid', y > 90);   // Rathna 12/6: the brand + Subscribe bar shows as soon as you scroll
    if (!reduce && innerWidth > 760 && y < vh * 2) { art.style.transform = 'translate3d(var(--tx),' + (y * .22).toFixed(1) + 'px,0)'; copy.style.transform = 'translate3d(0,' + (-y * .1).toFixed(1) + 'px,0)'; copy.style.opacity = Math.max(0, 1 - k * 2.2).toFixed(3) }   // Rathna 12/6: the name fades out SLOWLY (was gone after 2/3 of a screen)
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; raf(upd) } }, { passive: true }); upd();
  var glOK = (function () { try { var t = document.createElement('canvas'); return !!(t.getContext('webgl2') || t.getContext('webgl')) } catch (e) { return false } })();
  (function () {
    var img = document.getElementById('heroimg'), lite = matchMedia('(max-width:760px), (pointer:coarse)').matches;
    if (reduce) { hero.dataset.hero = 'static-reduced'; return }
    function go() {
      if (!glOK) { hero.dataset.hero = 'static-nogl'; return }
      var ready = img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (r) { img.addEventListener('load', r, { once: true }) });
      ready.then(function () { return import('./hero3d.js') }).then(function (m) { return m.start({ host: art, img: img, depthSrc: 'hero/depth.webp', lite: lite, wx: document.getElementById('hrain'), onReady: function () { hero.dataset.hero = lite ? 'webgl-lite' : 'webgl' } }) }).catch(function (e) { hero.dataset.hero = 'static-error'; console.warn('hero 3d off:', e && e.message) })
    }
    function later() {
      var ric = window.requestIdleCallback || function (f) { setTimeout(f, 200) }, done = false; function once() { if (done) return; done = true; ric(go, { timeout: 2000 }) }
      if (lite) { ['touchstart', 'scroll', 'pointerdown'].forEach(function (ev) { addEventListener(ev, once, { passive: true, once: true }) }); setTimeout(once, 6000) } else setTimeout(once, 600)
    }
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true })
  })();

  /* ---------- 2b HERO WEATHER: faint rain in the window glass and the dark side edges behind the sleepers (hero/rainmask.png,
     made by tools/make_rainmask.py), never over faces or the title. 'Crackling Fire' turns it into slowly rising embers; 'Soft Rain' or 'All' brings the rain back.
     Reduced motion: nothing drawn. Paused when the hero is off screen or the tab is hidden. ---------- */
  var weather = (function () {
    var c = document.getElementById('hrain'), want = 'rain';
    if (!c || reduce) return function (m) { want = m; if (c) c.dataset.mode = m };
    var x = c.getContext('2d'), mask = new Image(), P = [], W = 0, H = 0, d = 1, mode = '', ga = 0, inView = true, started = false, rafOn = false, lt = 0;
    var phone = innerWidth < 761, WIN = [.393, .578, .03, .31];
    function region() {   // where a particle starts: mostly the window, some in the side edges (desktop only)
      return [WIN[0] + Math.random() * (WIN[1] - WIN[0]), WIN[2], WIN[3]]   // Rathna 12/6: rain/embers ONLY behind the window glass, nowhere else
    }
    function part(fresh) {
      var g = region(), o = { x: g[0], y0: g[1], y1: g[2] };
      if (mode === 'fire') { o.y = fresh ? g[1] + Math.random() * (g[2] - g[1]) : g[2]; o.v = .045 + Math.random() * .05; o.r = .5 + Math.random() * .6; o.ph = Math.random() * 6.28; o.a = .55 + Math.random() * .4; o.sl = .010 + Math.random() * .012; o.c = Math.random() < .5 ? '255,140,42' : (Math.random() < .5 ? '255,154,58' : '255,176,80') }   // the 3 oranges of fire_overlay.py
      else { var fr = Math.random() < .6; o.fr = fr; o.y = fresh ? g[1] + Math.random() * (g[2] - g[1]) : g[1] - Math.random() * .08; o.v = fr ? .85 + Math.random() * .35 : .55 + Math.random() * .25; o.l = fr ? .045 + Math.random() * .03 : .03 + Math.random() * .02; o.a = fr ? .2 + Math.random() * .12 : .1 + Math.random() * .08 }   // like rain_overlay.py: thin, fast, soft, grey-blue; front layer + dimmer back layer
      return o
    }
    function seed() { P = []; var n = mode === 'fire' ? (phone ? 34 : 80) : (phone ? 60 : 170); for (var i = 0; i < n; i++) P.push(part(true)) }
    function size() { d = 1; W = c.width = 1024; H = c.height = 601 }   // fixed picture-space canvas: drawn INTO the WebGL picture (hero3d uWx) so rain/embers sit behind the window frame and move with the bed
    function draw(now) {
      rafOn = false; if (!inView || document.hidden) return; rafOn = true; raf(draw);
      if (now - lt < 33) return; var dt = Math.min(.1, (now - lt) / 1000); lt = now;
      if (mode !== want) { ga -= dt * 2; if (ga <= 0) { ga = 0; mode = want; c.dataset.mode = mode; seed() } } else ga = Math.min(1, ga + dt * .8);
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalAlpha = ga;
      if (mode === 'fire') {
        for (var i = 0; i < P.length; i++) { var p = P[i]; p.y -= p.v * dt; p.x += p.sl * dt; if (p.y < p.y0 - .02) P[i] = p = part(false);
          var px = (p.x + .006 * Math.sin(now / 1000 * .8 + p.ph)) * W, py = p.y * H, fl = p.a * (.6 + .4 * Math.sin(now / 1000 * 3 + p.ph));
          x.fillStyle = 'rgba(' + p.c + ',' + (fl * .85).toFixed(3) + ')'; x.beginPath(); x.arc(px, py, p.r * d, 0, 6.283); x.fill() }
      } else {
        x.lineCap = 'butt';
        for (var j = 0; j < P.length; j++) { var q = P[j]; q.y += q.v * dt; if (q.y - q.l > q.y1) P[j] = q = part(false);
          var qx = q.x * W, qy = q.y * H, dx = q.l * H * .06, dy = q.l * H;
          var gr = x.createLinearGradient(qx - dx, qy - dy, qx, qy); gr.addColorStop(0, 'rgba(150,172,215,0)'); gr.addColorStop(1, 'rgba(160,182,226,' + q.a.toFixed(3) + ')');   // soft tail, no hard stick
          x.strokeStyle = gr; x.lineWidth = q.fr ? .9 : .6; x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx - dx, qy - dy); x.stroke() }
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(mask, 0, 0, W, H)   // keep only the window glass + side edges
    }
    function kick() { if (started && !rafOn && inView && !document.hidden) { rafOn = true; lt = performance.now(); raf(draw) } }
    function start() {
      if (started) return; mask.onload = function () { started = true; size(); c.classList.add('on'); kick() }; mask.src = 'hero/rainmask-a.png';
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; kick() }).observe(hero);
      addEventListener('resize', function () { if (started) size() }); document.addEventListener('visibilitychange', kick);
    }
    function later() { var ric = window.requestIdleCallback || function (f) { setTimeout(f, 300) }; setTimeout(function () { ric(start, { timeout: 2500 }) }, phone ? 7000 : 900) }
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
    window.__weather = function () { return { want: want, mode: mode, alpha: ga, n: P.length, started: started, running: rafOn } };
    return function (m) { want = m; kick() }
  })();

  /* Rathna 12/6: the window weather follows the story you point at or tap - a rain story = rain, a fire story = embers (chips still set it too). */
  document.querySelectorAll('.tile, .feat-media').forEach(function (t) { var go = function () { if (t.dataset.snd) weather(t.dataset.snd) }; t.addEventListener('pointerenter', go); t.addEventListener('focusin', go); t.addEventListener('pointerdown', go) });

  /* ---------- 3 GENRE BUTTONS: filter to one type and jump to the first story; click again (or All) to show everything ---------- */
  var bar = document.getElementById('gbar'), bs = bar.querySelectorAll('button'), tiles = document.querySelectorAll('.tile'), st = document.getElementById('status'),
    stories = document.getElementById('stories'), list = document.getElementById('list'), cur = '', TOTAL = tiles.length;
  function names(f) { for (var i = 0; i < bs.length; i++) if (bs[i].dataset.f === f) return bs[i].firstChild.textContent.trim(); return '' }
  function show(f) {
    cur = f; var n = 0;
    bs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === f)) });
    tiles.forEach(function (t) { var on = !f || (' ' + t.dataset.tags + ' ').indexOf(' ' + f + ' ') > -1; t.classList.toggle('hide', !on); if (on) n++ });
    document.querySelectorAll('.grid').forEach(function (g) { var v = g.querySelectorAll('.tile:not(.hide)'); });   // Rathna 12/6: no card ever spans the row; all cards the same size
    document.querySelectorAll('.series').forEach(function (s) { s.classList.toggle('hide', !s.querySelector('.tile:not(.hide)')) });
    document.querySelectorAll('.era-h').forEach(function (h) { var e = h.nextElementSibling, any = false; while (e && !e.classList.contains('era-h')) { if (e.querySelector('.tile:not(.hide)')) any = true; e = e.nextElementSibling } h.classList.toggle('hide', !any) });
    document.querySelectorAll('.genre').forEach(function (s) { s.classList.toggle('hide', !s.querySelector('.tile:not(.hide)') && !(!f && s.querySelector('.soon'))) });   // Rathna 12/27: a topic with only a Coming soon line still shows under All
    st.textContent = '';   // Rathna 12/6: no 'All 75 stories' line
    list.style.minHeight = f ? (innerHeight + 'px') : '';
    try { history.replaceState(null, '', f ? '#' + f : location.pathname) } catch (e) { }
    if (FX) FX.stop();
    if (f === 'fire') weather('fire'); else if (f === 'rain' || f === '') weather('rain');
  }
  function jump() {
    var first = document.querySelector('.genre:not(.hide)') || list, nb = parseFloat(getComputedStyle(bar).top) + bar.offsetHeight;   // Rathna 12/6: land with the heading just under the buttons, never a half-cut picture
    var y = first.getBoundingClientRect().top + scrollY - nb - 6;
    if (Math.abs(scrollY - y) < 2) return;
    if (L) L.scrollTo(y, { duration: 0.9 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' })
  }
  bs.forEach(function (b) { b.addEventListener('click', function () { show(cur === b.dataset.f ? '' : b.dataset.f); jump() }) });
  document.querySelectorAll('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.pick); jump() }) });
  var h0 = location.hash.replace('#', ''); if (h0 && bar.querySelector('[data-f="' + h0 + '"]')) show(h0); else show('');

  /* ---------- 4 FEATURED STORY + links from episodes.json (so a new featured id or real video url shows without a rebuild) ---------- */
  var feat = document.getElementById('feat');
  fetch('episodes.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null }).then(function (d) {
    if (!d) return; var by = {}; d.episodes.forEach(function (e) { by[e.id] = e });
    tiles.forEach(function (t) { var e = by[t.dataset.id], a = t.querySelector('a'); if (e && e.url && a.getAttribute('href') !== e.url) a.setAttribute('href', e.url) });
    var f = by[d.featured]; if (!f || !feat) return;
    feat.setAttribute('href', f.url);
    if (feat.dataset.id !== f.id) {
      feat.dataset.id = f.id; feat.dataset.snd = f.sound; var src = tiles.length && document.querySelector('.tile[data-id="' + f.id + '"]'); feat.dataset.m = src ? src.dataset.m : 'flat';
      var im = feat.querySelector('img'); im.src = 'posters/' + f.id + '-1200.webp'; im.srcset = 'posters/' + f.id + '-720.webp 720w, posters/' + f.id + '-1200.webp 1200w';
      feat.querySelectorAll('[data-k]').forEach(function (n) { var k = n.dataset.k; n.textContent = k === 'sound' ? (f.sound === 'fire' ? 'Crackling fire' : 'Soft rain') : (f[k] || ''); if (k === 'sound') n.dataset.snd = f.sound });
    }
  }).catch(function () { });

  /* ---------- 5 CARD MOTION ---------- */
  var FX = null, fxTried = false;
  if (!reduce && !glOK) document.documentElement.classList.add('nogl');
  function fx() {   // built on first use, not at page load (keeps the phone's first seconds free)
    if (!fxTried && !reduce && glOK) { fxTried = true; FX = makeFX(); window.__fx = FX; if (!FX) document.documentElement.classList.add('nogl') }
    return FX
  }
  /* hover clip: ONLY cards built with data-clip (a real file in video/hover/<id>.mp4). Muted, made on first hover, preload none,
     poster = the card's still; never on touch or reduced motion; loops while hovered; sound only after the visitor has clicked or pressed a key once. */
  function clip(el, on) {
    var v = el.querySelector('video.clipv'), sb = el.querySelector('.sndbtn');
    if (!on && sb) sb.remove();
    if (!on) { if (v) { v.classList.remove('on'); v.pause(); setTimeout(function () { if (!v.classList.contains('on')) try { v.currentTime = 0 } catch (e) { } }, 500) } return }
    if (!v) { var im = el.querySelector('img'); v = document.createElement('video'); v.className = 'clipv'; v.loop = true; v.muted = true; v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); v.poster = im.currentSrc || im.src; v.src = el.dataset.clip; el.querySelector('.frame').appendChild(v) }
    document.querySelectorAll('video.clipv').forEach(function (o) { if (o !== v) { o.pause(); o.classList.remove('on') } });   // one voice at a time
    v.muted = !(fine && soundOK); v.volume = .9;
    if (fine && !soundOK && !sb) soundButton(el, v);
    var p = v.play(); if (p) p.then(function () { v.classList.add('on') }, function () { v.muted = true; v.play().then(function () { v.classList.add('on') }, function () { v.classList.remove('on') }) })   // browser refused sound = muted; no file = the still stays
  }
  /* browsers block sound until one click: a muted card shows its own button, and that click plays the voice without opening YouTube */
  function soundButton(el, v) {
    var b = document.createElement('span'); b.className = 'sndbtn'; b.textContent = '\uD83D\uDD0A Turn on sound';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); soundOK = true; v.muted = false; v.play(); b.remove() });
    el.querySelector('.frame').appendChild(b);
  }
  var soundOK = false;   // browsers allow sound only after the visitor has clicked or pressed a key once
  ['pointerdown', 'keydown'].forEach(function (k) { addEventListener(k, function () { soundOK = true; var h = document.querySelector('[data-clip]:hover video.clipv'); if (h) h.muted = false }, { passive: true }) });
  function play(el) { if (reduce) return; if (el.dataset.clip) { if (FX) FX.stop(); clip(el, true); return } if (fx()) FX.play(el); else el.classList.add('fx') }
  function stop(el) { if (el.dataset.clip) clip(el, false); if (FX) FX.stop(el); else el.classList.remove('fx') }
  var playables = Array.prototype.slice.call(document.querySelectorAll('.tile, .sh')); if (feat) playables.push(feat);
  playables.forEach(function (t) {
    var a = t.tagName === 'A' ? t : t.querySelector('a');
    if (fine) { t.addEventListener('pointerenter', function () { play(t) }); t.addEventListener('pointerleave', function () { stop(t) }) }
    a.addEventListener('focus', function () { var kb = true; try { kb = a.matches(':focus-visible') } catch (e) { } if (kb) play(t) });   // keyboard focus only (a click that opens YouTube must not keep the card playing)
    a.addEventListener('blur', function () { stop(t) });
  });
  if (!reduce) {
    // the featured story plays by itself while it is on screen; on touch screens the card nearest the middle plays (one at a time)
    var vis = new Map();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) vis.set(e.target, e.intersectionRatio); else { vis.delete(e.target); stop(e.target) } });
      var best = null, bd = 1e9, mid = innerHeight / 2;
      vis.forEach(function (r, el) { if (r < .6 || el.classList.contains('hide')) return; if (fine && el !== feat) return; var b = el.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < bd) { bd = d; best = el } });
      if (best && !(fine && FX && FX.current && FX.current !== feat)) play(best);   // (FX may not exist yet: play() builds it)
    }, { threshold: [0, .6, .8, 1] });
    playables.forEach(function (t) { io.observe(t) });
  }

  function makeFX() {
    var c = document.createElement('canvas'); c.className = 'fx-gl'; c.setAttribute('aria-hidden', 'true');
    var gl = c.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var FS = [
      'precision mediump float;',
      'uniform sampler2D uMap,uMask,uPlate;uniform float uT,uHas,uFire,uAsp;uniform vec2 uRes,uTex,uCov;varying vec2 v;',
      'float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
      'vec3 tx(vec2 u){return texture2D(uMap,clamp(u,.001,.999)).rgb;}',
      'vec3 bl(vec2 u,float r){vec2 d=r/uTex;vec3 s=tx(u)*.2;',
      ' s+=(tx(u+vec2(d.x,0.))+tx(u-vec2(d.x,0.))+tx(u+vec2(0.,d.y))+tx(u-vec2(0.,d.y)))*.125;',
      ' s+=(tx(u+d*.7)+tx(u-d*.7)+tx(u+vec2(d.x,-d.y)*.7)+tx(u+vec2(-d.x,d.y)*.7))*.075;return s;}',
      'void main(){',
      ' float x=clamp(uT/18.,0.,1.);float p=(1.-(1.-x)*(1.-x))*smoothstep(0.,1.4,uT);',   // one direction: rises from 0 and rests at 18 s
      ' float fi=smoothstep(0.,1.6,uT);',
      ' float z=1.+.10*p;vec2 s=(v-.5)*uCov/z+.5;',   // uCov = object-fit:cover crop of the picture in this frame
      ' vec2 ub=s+vec2(.030*p,.004*p);',             // back layer slide
      ' vec3 col;',
      ' if(uHas>.5){',
      '  vec2 uf=ub+vec2(.016*p,0.);',                 // front (rigid cut-out) slides further: parallax
      '  float d=.016*p;float mf=texture2D(uMask,clamp(uf,.001,.999)).r;',
      '  float mb=texture2D(uMask,clamp(ub,.001,.999)).g;',                         // g = subject grown a little
      '  float bk=.8*fi;vec3 back=mix(bl(ub,bk),texture2D(uPlate,clamp(ub,.001,.999)).rgb,smoothstep(.02,.3,mb)*smoothstep(0.,.04,p));',  // under the subject: the clean plate (no ghost)
      '  col=mix(back,tx(uf),smoothstep(.25,.6,mf));',
      ' }else{',
      '  vec2 e=(v-.5)*vec2(uAsp,1.);float ed=smoothstep(.35,.95,length(e)/(.5*uAsp));',
      '  col=mix(tx(ub),bl(ub,.9),ed*fi*.5);',          // flat: slide, soft-focus edges
      ' }',
      ' float sw=clamp((uT-1.6)/6.4,0.,1.);float bx=mix(-.5,1.5,sw);float dd=v.x+(1.-v.y)*.35-bx;',
      ' col+=vec3(1.,.93,.8)*exp(-dd*dd/.010)*.075*step(.0001,sw)*step(sw,.9999);',   // one faint light sweep
      ' if(uFire>.5){',
      '  vec3 em=vec3(0.);',   // Rathna 12/6: SAME embers as the videos (fire_overlay.py): 3 layers of few small dots (about 21 + 10 + 7), orange 0xff8c2a / 0xff9a3a / 0xffb050, rising and slanting RIGHT, steady (no flicker, no sway, no glow)
      '  for(int L=0;L<3;L++){float fl=float(L);int n=L==0?21:(L==1?10:7);float sp=L==0?.100:(L==1?.062:.082);float sl=L==0?.038:(L==1?.024:.034);vec3 oc=L==0?vec3(1.,.549,.165):(L==1?vec3(1.,.604,.227):vec3(1.,.69,.314));float br=L==0?1.:(L==1?.55:.8);',
      '   for(int i=0;i<21;i++){if(i>=n)break;float fi2=float(i)+fl*40.;float r1=h(vec2(fi2,1.3)),r2=h(vec2(fi2,7.1));',
      '    float y=1.-fract(r2+uT*sp);float xx=fract(r1+uT*sl);',
      '    vec2 d2=(v-vec2(xx,y))*vec2(uAsp,1.);float g=exp(-dot(d2,d2)/.0000045);',
      '    em+=oc*g*br;}}',
      '  col+=em*fi;',
      ' }else{',
      '  float rn=0.;for(int k=0;k<2;k++){float fk=float(k);vec2 r=v;r.x+=r.y*.12;float cols=60.+fk*45.;float ci=floor(r.x*cols);float rr=h(vec2(ci,fk*9.+2.));',
      '   float yy=fract(r.y*(1.2+fk*.5)-uT*(.55+.35*rr+fk*.2)+rr*13.);float lx=abs(fract(r.x*cols)-.5);',
      '   rn+=smoothstep(.12,0.,lx)*smoothstep(0.,.03,yy)*smoothstep(.16,.04,yy)*step(.62,rr)*(.7-fk*.25);}',
      '  col+=vec3(.78,.85,1.)*rn*.13*fi;',
      ' }',
      ' vec2 vq=(v-.5)*vec2(1.,1.)*1.414;col*=1.-.30*smoothstep(.45,1.15,length(vq))*fi;',   // gentle vignette
      ' col+=(h(v*uRes+fract(uT*24.)*91.7)-.5)*.05*fi;',    // light grain
      ' gl_FragColor=vec4(col,1.);}'
    ].join('\n');
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null } return o }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uMap', 'uMask', 'uPlate', 'uT', 'uHas', 'uFire', 'uAsp', 'uRes', 'uTex', 'uCov'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n) });
    gl.uniform1i(U.uMap, 0); gl.uniform1i(U.uMask, 1); gl.uniform1i(U.uPlate, 2);
    var cache = new Map(), blank = tex(null);
    function tex(img) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0]));
      return t
    }
    function loadImg(src) { return new Promise(function (ok, no) { var i = new Image(); i.decoding = 'async'; i.src = src; i.decode().then(function () { ok(i) }, no) }) }
    function assets(el) {
      var id = el.dataset.id, key = id + '|' + el.dataset.m; if (cache.has(key)) return Promise.resolve(cache.get(key));
      var im = el.querySelector('img'), src = im.currentSrc || im.src;
      return Promise.all([loadImg(src), el.dataset.m === 'layer' ? loadImg('posters/' + id + '-mask.png') : Promise.resolve(null), el.dataset.m === 'layer' ? loadImg('posters/' + id + '-plate.webp') : Promise.resolve(null)]).then(function (r) {
        var o = { map: tex(r[0]), mask: r[1] ? tex(r[1]) : blank, plate: r[2] ? tex(r[2]) : blank, has: !!(r[1] && r[2]), w: r[0].naturalWidth, h: r[0].naturalHeight };
        cache.set(key, o); if (cache.size > 10) { var k0 = cache.keys().next().value, o0 = cache.get(k0); gl.deleteTexture(o0.map); if (o0.mask !== blank) gl.deleteTexture(o0.mask); if (o0.plate !== blank) gl.deleteTexture(o0.plate); cache.delete(k0) }
        return o
      })
    }
    var api = { current: null }, t0 = 0, A = null, live = false, gen = 0, hideT = 0;
    function frame(now) {
      if (!live) return; var t = (now - t0) / 1000;
      gl.uniform1f(U.uT, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      c.dataset.t = t.toFixed(2);
      if (t > 40) { live = false; return }    // long after the drift has rested: stop drawing, the last frame stays
      raf(frame)
    }
    api.play = function (el) {
      if (api.current === el) return; api.stop(); api.current = el; var my = ++gen;
      assets(el).then(function (o) {
        if (my !== gen) return; clearTimeout(hideT);
        var fr = el.querySelector('.frame'), r = fr.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
        c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); gl.viewport(0, 0, c.width, c.height);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.map); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.mask); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, o.plate);
        gl.uniform1f(U.uHas, o.has ? 1 : 0); gl.uniform1f(U.uFire, el.dataset.snd === 'fire' ? 1 : 0); gl.uniform1f(U.uAsp, r.width / r.height);
        gl.uniform2f(U.uRes, c.width, c.height); gl.uniform2f(U.uTex, o.w, o.h); var fa = r.width / r.height, ta = o.w / o.h; gl.uniform2f(U.uCov, fa > ta ? 1 : fa / ta, fa > ta ? ta / fa : 1);
        c.classList.remove('on'); fr.appendChild(c); c.dataset.mode = o.has ? 'layer' : 'flat'; c.dataset.for = el.dataset.id;
        t0 = performance.now(); live = true; raf(frame); raf(function () { c.classList.add('on') });
      }).catch(function () { });
    };
    api.stop = function (el) {
      if (el && api.current !== el) return; gen++; api.current = null;
      c.classList.remove('on'); clearTimeout(hideT); hideT = setTimeout(function () { live = false; if (c.parentNode) c.parentNode.removeChild(c) }, 650);
    };
    c.addEventListener('webglcontextlost', function (e) {   // GPU dropped the context (tab in background, driver reset): rebuild on a fresh canvas
      e.preventDefault(); live = false; var was = api.current; api.current = null; if (c.parentNode) c.parentNode.removeChild(c);
      var de = document.documentElement; de.dataset.fxlost = (+(de.dataset.fxlost || 0) + 1); FX = null;
      setTimeout(function () { FX = makeFX(); window.__fx = FX; if (!FX) de.classList.add('nogl'); else if (was && was.matches(':hover')) FX.play(was) }, 300);
    });
    return api
  }

  var sv = document.querySelector('.short-v'); if (sv && 'IntersectionObserver' in window) { var pio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sv.poster = sv.dataset.poster; pio.disconnect() } }, { rootMargin: '600px 0px' }); pio.observe(sv) } else if (sv) sv.poster = sv.dataset.poster;   // poster loads only when you get near it (kept off the first-screen download)
  var sv = document.querySelector('.short-v'); if (sv && !reduce && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sv.preload = 'auto'; if (!sv.dataset.went) { sv.dataset.went = 1; try { sv.currentTime = 1.2 } catch (e) { } } sv.play().catch(function () { }) } else sv.pause() }, { threshold: .5 }).observe(sv);   // D-Day short: muted, plays when half on screen; reduced motion = poster only (controls still work)
  var rv = document.querySelector('.reel-v'); if (rv && !reduce && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) rv.play().catch(function () { }); else rv.pause() }, { threshold: .4 }).observe(rv);   // plays when you reach it
  /* ---------- 6 SCROLL CRAFT (Rathna 12/6, light): cards and headings rise + fade in once as they arrive (~500 ms, staggered along a row);
     the Tonight's story picture drifts a little slower than the page. Reduced motion: none of it. No scroll-jacking. ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var rvs = document.querySelectorAll('.genre>h2,.series h3,.tile,.sh,.tonight-head,.feat-media,.start h2,.moreof');
    var rio = new IntersectionObserver(function (es) {
      var k = 0; es.forEach(function (e) { if (!e.isIntersecting) return; var t = e.target; t.style.setProperty('--rd', (Math.min(k++, 3) * 90) + 'ms'); t.classList.add('in'); rio.unobserve(t) })
    }, { rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (n) { if (n.getBoundingClientRect().top < innerHeight) return; n.classList.add('rv'); rio.observe(n) });   // things already on screen at load never hide
    document.documentElement.classList.add('rvon');
    if (feat) { var fpx = function () { var r = feat.getBoundingClientRect(), c = r.top + r.height / 2 - innerHeight / 2; if (Math.abs(c) < innerHeight * 1.2) feat.style.setProperty('--py', (Math.max(-1, Math.min(1, c / innerHeight)) * -22).toFixed(1) + 'px') }, ft = false;
      addEventListener('scroll', function () { if (!ft) { ft = true; raf(function () { ft = false; fpx() }) } }, { passive: true }); fpx() }
  }
  /* ---------- smooth scroll ---------- */
  if (!reduce && window.Lenis) { L = new Lenis({ lerp: .085 }); window.__L = L; (function r(t) { L.raf(t); raf(r) })(0) }
})();

/* Rathna 12/6: D-Day short starts muted (browsers require it); 'Tap for sound' restarts it from the first caption with sound on, from a real click */
(function () { var v = document.querySelector('.short-v'), b = document.getElementById('shortsnd'); if (!v || !b) return;
  b.addEventListener('click', function () { v.muted = false; v.volume = 1; try { v.currentTime = 1.2 } catch (e) { } v.play().catch(function () { }); b.hidden = true });
  v.addEventListener('pointerdown', function () { if (v.paused) v.muted = false });   // pressing the video's own play button = sound on
  v.addEventListener('volumechange', function () { b.hidden = !v.muted }) })();

/* Rathna 12/6: the 'About' button in the chip bar - lazy pictures below change the page height while it scrolls, so it re-aims twice and lands exactly on the heading */
(function () { var a = document.querySelector('.gabout'), t = document.getElementById('about'); if (!a || !t) return;
  function go(d) { var y = t.getBoundingClientRect().top + scrollY - 80; if (window.__L && !matchMedia('(prefers-reduced-motion: reduce)').matches) window.__L.scrollTo(y, { duration: d, immediate: false }); else scrollTo({ top: y, behavior: 'auto' }) }
  a.addEventListener('click', function (e) { e.preventDefault(); go(1.1); setTimeout(function () { go(.5) }, 1400); setTimeout(function () { go(.3) }, 2400) }) })();

/* Rathna 12/6: 'Hear Soft Rain / Crackling Fire' - a 32 s sample (tools/make_samples.py), one at a time, starts only on a click. The browser can pause it on its own after a few seconds (seen 12/27): it is restarted */
(function () { var bs = document.querySelectorAll('[data-try]'); if (!bs.length) return; var cur = null, au = null, names = { rain: 'Soft Rain', fire: 'Crackling Fire' };
  function label(b, on) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.innerHTML = (on ? '&#9632; Stop ' : '&#9654; Hear ') + names[b.dataset.try] }
  function stop() { if (au) { au.pause(); au = null } bs.forEach(function (b) { label(b, false) }); cur = null }
  bs.forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.try; if (cur === k) { stop(); return } stop(); cur = k; var a = au = new Audio('audio/' + k + '-sample.mp3?v=32'), again = 0; a.volume = .8; a.addEventListener('ended', stop); a.addEventListener('pause', function () { if (au === a && !a.ended && again++ < 5) a.play().catch(stop) }); label(b, true); a.play().catch(stop) }) }) })();

/* section deep links: index.html#go-start / go-tonight / go-sounds / go-about centre that section (re-aims once the lazy pictures have settled) */
(function () { var M = { 'go-start': '.start', 'go-tonight': '#tonight', 'go-sounds': '.snd-try', 'go-about': '#about', 'go-chips': '#gbar' };
  function go() { var s = M[location.hash.slice(1)]; if (!s) return; var t = document.querySelector(s); if (!t) return; var r = t.getBoundingClientRect(); window.scrollTo(0, Math.max(0, r.top + scrollY - (innerHeight - r.height) / 2 + (s === '#about' ? 40 : 0))) }
  if (M[location.hash.slice(1)]) { [1200, 2800, 4500].forEach(function (d) { setTimeout(go, d) }) }
  addEventListener('hashchange', function () { [200, 1500, 3000].forEach(function (d) { setTimeout(go, d) }) }) })();
