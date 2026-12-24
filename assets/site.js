{
// Store buttons: studio rule docs/ux/store-badges.md (official marks, equal pair, the visitor's own store first, tagged links).
// true on the day the iPhone version is live in the App Store; until then only Google Play is shown.
const IPHONE = document.documentElement.hasAttribute('data-iphone');
const mark = new URLSearchParams(location.search), tag = (k, d) => (mark.get(k) || d).replace(/[^\w.-]/g, '').slice(0, 40) || d;
const from = mark.get('utm_source') ? ['utm_source', 'utm_medium', 'utm_campaign'].filter((k) => mark.get(k)).map((k) => `${k}=${tag(k, 'site')}`).join('&') : 'utm_source=site&utm_medium=game_site';
const PLAY = `https://play.google.com/store/apps/details?id=com.rostislav.spaceball&referrer=${encodeURIComponent(from)}`;
const APPLE = `https://apps.apple.com/app/apple-store/id6848209613?pt=129589688&ct=${tag('utm_campaign', tag('utm_source', 'game_site'))}&mt=8`;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const shop = (href, top, name, svg) => `<a class="btn store" href="${href}" target="_blank" rel="noopener">${svg}<span><small>${top}</small> <b>${name}</b></span></a>`;
const pair = [shop(PLAY, 'GET IT ON', 'Google Play', `<svg viewBox="0 0 28 30" aria-hidden="true"><path fill="#00d7fe" d="M1.2.6C.9.9.7 1.4.7 2v26c0 .6.2 1.1.5 1.4l.1.1L15.9 15v-.3L1.3.5z"/><path fill="#ffce00" d="M20.8 19.9 15.9 15v-.3l4.9-4.9.1.1 5.8 3.3c1.7.9 1.7 2.5 0 3.4l-5.8 3.3z"/><path fill="#ff3a44" d="M20.9 19.8 15.9 14.8 1.2 29.5c.5.6 1.4.6 2.4.1l17.3-9.8"/><path fill="#00f076" d="M20.9 9.9 3.6.1C2.6-.5 1.7-.4 1.2.2l14.7 14.6z"/></svg>`)];
if (IPHONE) pair[ios ? 'unshift' : 'push'](shop(APPLE, 'Download on the', 'App Store', `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>`));
for (const s of all('.stores')) s.innerHTML = pair.join('');
$('.nav .btn').href = IPHONE && ios ? APPLE : PLAY;
const nav = $('.nav'), onScroll = () => nav.classList.toggle('on', scrollY > innerHeight * .55);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// ── gameplay clips: load and play only while they are on screen ──
const clips = new IntersectionObserver((es) => { for (const { target: v, isIntersecting: on } of es) {
  if (on && !v.src) v.src = v.dataset.src;
  if (still.matches) v.controls = true; else if (on) v.play().catch(() => { v.controls = true; }); else v.pause(); } }, { rootMargin: '120px' });
all('.phone video').forEach((v) => clips.observe(v));

// ── the mini game in the first screen ──
const hero = $('.hero'), cv = $('#game'), c = cv.getContext('2d'), score = $('#score');
const pic = (src) => { const i = new Image(); i.src = 'assets/' + src; return i; };
const PLAT = ['lumina', 'verdis', 'asteria', 'nebulon'].map((n) => pic(`fx/plat-${n}.webp`)), STAR = pic('fx/star.webp'), GATE = pic('fx/gate.webp'), SWIRL = pic('fx/gate-portal.webp');
const GLOW = { classic: '#9FC5FF', nebula: '#C86BFF', verdant: '#7CFF6B', magma: '#FF5C4E', crystal: '#6FE3FF', gold: '#FFB300', prism: '#FFFFFF', marble: '#2EE6C8', comet: '#8FE8FF', plasma: '#FF4FD8', saturn: '#FFC98A', void: '#FF7A3D' };
let skin = pic('ball/nebula.webp'), trail = '#FF5CC8', W = 0, H = 0, R = 24, G = 1500, plats = [], stars = [], gate = { x: 0, y: 0, r: 60 };
let planet = 0, got = 0, b, tail = [], rings = [], sparks = [], mode = 'play', clock = 0, idle = 0, rest = 0, last = 0, raf = 0, seen = true;
const GRAV = [1, 1, 1, .715];                                             // Nebulon: 7.0 against 9.8, as in the game

// speed for a jump from (x,y) that lands on (tx,ty), its top is `lift` above the higher of the two
const jump = (x, y, tx, ty, lift) => { const g = G * GRAV[planet], top = Math.min(y, ty) - lift, up = Math.sqrt(2 * g * (y - top)), t = up / g + Math.sqrt(2 * Math.max(1, ty - top) / g); return { vx: (tx - x) / t, vy: -up, t }; };
const say = () => { score.textContent = `${got} of 3 stars`; };
function build() {
  const d = Math.min(2, devicePixelRatio || 1), r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  const wide = innerWidth > 860, x0 = wide ? W * .5 : 0, w = W - x0, y0 = wide ? H * .1 : $('.intro').getBoundingClientRect().bottom - r.top + 20, h = H - y0 - (wide ? H * .1 : 30);
  R = Math.max(19, Math.min(34, w * .05)); G = h * 2.6; const pw = Math.min(210, w * .31);
  plats = [[.2, .93], [.66, .76], [.28, .56], [.7, .37]].map(([x, y]) => ({ x: x0 + w * x, y: y0 + h * y, w: pw }));
  if (wide) { plats[0].x = x0 + w * .16; plats[2].x = x0 + w * .2; }
  gate = { x: x0 + w * .3, y: y0 + h * .16, r: Math.max(38, Math.min(64, w * .105)) }; reset(); }
function reset() { const p = plats[0]; b = { x: p.x, y: p.y - R, vx: 0, vy: 0, on: 0, air: 0, rot: 0 }; tail = []; got = 0; mode = 'play'; rest = 0; say();
  stars = [0, 1, 2].map((i) => { const a = plats[i], z = plats[i + 1], j = jump(a.x, a.y - R, z.x, z.y - R, lift()); const t = j.t * .52; return { x: a.x + j.vx * t, y: a.y - R + j.vy * t + G * GRAV[planet] * t * t / 2, on: true }; }); }
const lift = () => Math.max(40, H * .06);
function leap(j) { b.vx = j.vx; b.vy = j.vy; b.on = -1; b.air++; rings.push({ x: b.x, y: b.y + R * .8, t: 0 }); }
function auto() { const i = b.on; if (i < 0) return; if (i < 3) leap(jump(b.x, b.y, plats[i + 1].x, plats[i + 1].y - R, lift())); else leap(jump(b.x, b.y, gate.x, gate.y, lift() * .5)); }
function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 240; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, col }); } }
function step(dt) {
  clock += dt; idle += dt; const g = G * GRAV[planet];
  for (const a of [rings, sparks]) { for (const s of a) { s.t += dt; if (s.vx != null) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * dt; } } while (a.length && a[0].t > .6) a.shift(); }
  if (mode === 'warp') { b.w += dt * 1.6; const k = Math.min(1, b.w); b.x += (gate.x - b.x) * Math.min(1, dt * 9); b.y += (gate.y - b.y) * Math.min(1, dt * 9); b.rot += dt * 16; tail = [];
    if (k >= 1) { planet = (planet + 1) % 4; hero.dataset.planet = planet; reset(); } return; }
  if (b.on >= 0) { rest += dt; tail.shift(); if (idle > 5 && rest > .4 && !still.matches) auto(); return; }
  rest = 0; const py = b.y; b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt / R * .5;
  if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .7; } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .7; }
  tail.push({ x: b.x, y: b.y }); if (tail.length > 26) tail.shift();
  for (const s of stars) if (s.on && Math.hypot(s.x - b.x, s.y - b.y) < R * 2.1) { s.on = false; got++; say(); burst(s.x, s.y, '#FFCD46', 12); }
  if (Math.hypot(gate.x - b.x, gate.y - b.y) < gate.r * .8) { mode = 'warp'; b.w = 0; burst(gate.x, gate.y, '#9FE8FF', 26); return; }
  if (b.vy > 0) plats.forEach((p, i) => { if (b.on < 0 && py + R <= p.y + 3 && b.y + R >= p.y && Math.abs(b.x - p.x) < p.w / 2 + R * .3) { b.y = p.y - R; b.vx = b.vy = 0; b.on = i; b.air = 0; rings.push({ x: b.x, y: p.y, t: 0 }); burst(b.x, p.y, trail, 7); } });
  if (b.y > H + R * 3) { const p = plats[0]; Object.assign(b, { x: p.x, y: p.y - R, vx: 0, vy: 0, on: 0, air: 0 }); tail = []; } }
function draw() {
  c.clearRect(0, 0, W, H);
  const put = (im, x, y, w, h = w) => { if (im.complete && im.naturalWidth) c.drawImage(im, x - w / 2, y - h / 2, w, h); };
  c.save(); c.translate(gate.x, gate.y); c.rotate(clock * 1.2); put(SWIRL, 0, 0, gate.r * 1.7); c.restore(); put(GATE, gate.x, gate.y, gate.r * 2.2);
  for (const p of plats) { const im = PLAT[planet], h = im.naturalWidth ? p.w * im.naturalHeight / im.naturalWidth : 0; if (h) c.drawImage(im, p.x - p.w / 2, p.y - h * .12, p.w, h); }
  stars.forEach((s, i) => { if (s.on) put(STAR, s.x, s.y + Math.sin(clock * 2 + i) * 4, R * 1.7); });
  c.lineCap = c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
  for (const [w, a] of [[1.5, .16], [.95, .4], [.4, .9]]) for (let i = 1; i < tail.length; i++) { const k = i / tail.length; c.strokeStyle = w < .5 ? '#FFE3F7' : trail; c.globalAlpha = a * k; c.lineWidth = R * w * (0.35 + k * .75); c.beginPath(); c.moveTo(tail[i - 1].x, tail[i - 1].y); c.lineTo(tail[i].x, tail[i].y); c.stroke(); }
  for (const r of rings) { const k = r.t / .6; c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 3 * (1 - k) + .5; c.beginPath(); c.ellipse(r.x, r.y, R * (.8 + k * 2), R * (.22 + k * .5), 0, 0, 6.283); c.stroke(); }
  for (const s of sparks) { c.globalAlpha = 1 - s.t / .6; c.fillStyle = s.col; c.beginPath(); c.arc(s.x, s.y, 3.2 * (1 - s.t / .8), 0, 6.283); c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  const k = mode === 'warp' ? Math.max(0, 1 - b.w) : 1; c.save(); c.translate(b.x, b.y); c.rotate(b.rot); put(skin, 0, 0, R * 2.16 * k); c.restore(); }
function frame(t) { const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; step(dt); draw(); raf = seen && !document.hidden ? requestAnimationFrame(frame) : 0; }
const wake = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
hero.addEventListener('click', (e) => { if (e.target.closest('a') || mode !== 'play') return; const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; idle = 0;
  if (b.on < 0 && b.air > 1) return;                                      // one jump from a platform and one more in the air
  const top = Math.min(y, b.y - H * .07), up = Math.sqrt(2 * G * GRAV[planet] * (b.y - top)); leap({ vx: (x - b.x) / (up / (G * GRAV[planet])), vy: -up }); });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(hero);
document.addEventListener('visibilitychange', wake);
let bw = 0, bh = 0; const fit = () => { const r = hero.getBoundingClientRect(); if (Math.abs(r.width - bw) > 1 || Math.abs(r.height - bh) > 1) { bw = r.width; bh = r.height; build(); draw(); } };
new ResizeObserver(fit).observe(hero); fit(); idle = 3.6; document.fonts?.ready.then(() => { build(); wake(); }); $('.intro img').addEventListener('load', build);

// ── balls ──
const BALLS = [['classic', 'Classic', 0], ['nebula', 'Nebula', 30], ['verdant', 'Verdant', 50], ['magma', 'Magma', 80], ['crystal', 'Crystal', 120], ['gold', 'Gold', 160], ['prism', 'Prism', 220], ['marble', 'Cat’s eye', 140], ['comet', 'Ice comet', 170], ['plasma', 'Plasma core', 200], ['saturn', 'Saturn', 240], ['void', 'Void', 300]];
const grid = $('#grid'); grid.innerHTML = BALLS.map(([id, n]) => `<button type="button" data-b="${id}" aria-pressed="${id === 'nebula'}" aria-label="${n}"><img src="assets/ball/${id}.webp" width="420" height="420" alt="" loading="lazy"></button>`).join('');
grid.addEventListener('click', (e) => { const k = e.target.closest('button'); if (!k) return; const [id, n, p] = BALLS.find((x) => x[0] === k.dataset.b);
  all('#grid button').forEach((x) => x.setAttribute('aria-pressed', x === k)); $('#big').src = $('#endball').src = `assets/ball/${id}.webp`; $('#bname').textContent = n; $('#bprice').textContent = p ? `${p} stars` : 'yours from the start';
  $('.balls').style.setProperty('--glow', GLOW[id]); skin = pic(`ball/${id}.webp`); $('#climber').src = `assets/ball/${id}.webp`; trail = id === 'nebula' ? '#FF5CC8' : GLOW[id]; });

// ── a ribbon of light around the chosen ball: the far half is drawn behind it, the near half in front ──
const stage = $('.stage'), orbs = ['#orbB', '#orbF'].map((q) => $(q)), oc = orbs.map((x) => x.getContext('2d')); let oAt = 0;
function orbit(t) {
  const d = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight;
  orbs.forEach((x, i) => { if (x.width !== Math.round(w * d) || x.height !== Math.round(h * d)) { x.width = Math.round(w * d); x.height = Math.round(h * d); } oc[i].setTransform(d, 0, 0, d, 0, 0); oc[i].clearRect(0, 0, w, h); oc[i].lineCap = 'round'; oc[i].globalCompositeOperation = 'lighter'; });
  const rx = Math.min(w * .47, 270), ry = rx * .3, tilt = -.34, at = (a) => { const x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [w / 2 + x * Math.cos(tilt) - y * Math.sin(tilt), h / 2 + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
  for (const k of [0, Math.PI]) for (let i = 70; i > 0; i--) { const a = t * 1.7 + k - i * .035, p = at(a), q = at(a + .037), f = 1 - i / 70, ctx = oc[Math.sin(a) > 0 ? 1 : 0];
    for (const [lw, al, col] of [[20, .13, trail], [9, .5, trail], [3, .95, '#fff']]) { ctx.globalAlpha = al * f * f; ctx.strokeStyle = col; ctx.lineWidth = lw * (.25 + f * .75); ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); } } }

// ── small scenes of every planet's dangers: the ball's place is a pure function of time, so a scene needs no state ──
const SPIKE = ['lumina', 'verdis', 'asteria', 'nebulon'].map((n) => pic(`fx/spike-${n}.webp`)), SLIME = pic('fx/slime.webp');
const HERO = ['nebula', 'verdant', 'magma', 'crystal'].map((n) => pic(`ball/${n}.webp`)), INK = ['#FF5CC8', '#7CFF6B', '#FF5C4E', '#6FE3FF'];
const BR = 13, mix = (a, b, k) => a + (b - a) * k, unit = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const hop = (a, z, h, k) => [mix(a[0], z[0], k), mix(a[1], z[1], k) - 4 * h * k * (1 - k)];
const set = (c, im, x, y, w) => { if (im.complete && im.naturalWidth) { const h = w * im.naturalHeight / im.naturalWidth; c.drawImage(im, x - w / 2, y, w, h); } };
const glow = (c, col, blur, fn) => { c.save(); c.shadowColor = col; c.shadowBlur = blur; fn(); c.restore(); };
const rideX = (t) => 208 + 44 * Math.sin(t * Math.PI / 2);
const TOYS = {
  slide: { T: 4, at: (t) => t < .5 ? [62, 127] : t < 1.4 ? hop([62, 127], [rideX(1.4), 127], 62, unit(t, .5, 1.4)) : t < 2.9 ? [rideX(t), 127] : t < 3.8 ? hop([rideX(2.9), 127], [62, 127], 62, unit(t, 2.9, 3.8)) : [62, 127],
    back: (c, t, p) => { set(c, PLAT[p], 62, 138, 92); set(c, PLAT[p], rideX(t), 138, 92); } },
  spike: { T: 3.4, at: (t) => t < .4 ? [48, 127] : t < 1.4 ? hop([48, 127], [252, 127], 78, unit(t, .4, 1.4)) : t < 2.1 ? [252, 127] : t < 3.1 ? hop([252, 127], [48, 127], 78, unit(t, 2.1, 3.1)) : [48, 127],
    back: (c, t, p) => { for (const x of [128, 150, 172]) set(c, SPIKE[p], x, 108, 25); for (const x of [48, 150, 252]) set(c, PLAT[p], x, 138, 88); } },
  tramp: { T: 1.7, at: (t) => { const k = t / 1.7; return [150, 137 - 4 * 102 * k * (1 - k)]; },
    back: (c, t) => { const s = Math.max(0, 1 - Math.min(t, 1.7 - t) / .14) * 9; glow(c, '#7CFF6B', 14, () => { c.strokeStyle = '#B8FF9E'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(104, 153); c.quadraticCurveTo(150, 153 + s * 2, 196, 153); c.stroke(); }); c.strokeStyle = '#3f8f52'; c.lineWidth = 4; c.beginPath(); for (const x of [116, 150, 184]) { c.moveTo(x - 7, 158 + s); c.lineTo(x + 7, 164 + s * .6); c.lineTo(x - 7, 170 + s * .3); c.lineTo(x + 7, 176); } c.stroke(); for (const x of [84, 216]) set(c, STAR, x, 26 + Math.sin(t * 3.7 + x) * 3, 26); } },
  slime: { T: 3.6, at: (t) => t < 2.3 ? [mix(78, 226, Math.pow(t / 2.3, 1.7)), 117] : t < 3.3 ? hop([226, 117], [78, 117], 66, unit(t, 2.3, 3.3)) : [78 + (t - 3.3) * 4, 117],
    back: (c) => set(c, SLIME, 150, 124, 214) },
  laser: { T: 6, on: (t) => { const u = t % 3; return u < 1.5 ? 1 : u < 1.75 ? (Math.floor(u * 24) % 2 ? .7 : .1) : u > 2.8 ? .35 : 0; }, at: (t) => { const u = t % 3, a = t < 3 ? [58, 127] : [242, 127], z = t < 3 ? [242, 127] : [58, 127]; return u < 1.8 ? a : hop(a, z, 52, unit(u, 1.8, 2.7)); },
    back: (c, t, p) => { for (const x of [58, 242]) set(c, PLAT[p], x, 138, 92); const k = TOYS.laser.on(t); if (k) glow(c, '#FF2E6A', 18, () => { c.globalAlpha = k; c.strokeStyle = '#FF4F86'; c.lineWidth = 7; c.beginPath(); c.moveTo(150, 24); c.lineTo(150, 168); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke(); }); for (const y of [16, 174]) { c.fillStyle = '#3a2350'; c.beginPath(); c.roundRect(137, y - 9, 26, 18, 7); c.fill(); c.fillStyle = k > .5 ? '#FF6F9C' : '#7b5b8c'; c.beginPath(); c.arc(150, y, 4.5, 0, 6.283); c.fill(); } } },
  rock: { T: 4, at: (t) => t < .9 ? [214, 127] : t < 1.6 ? hop([214, 127], [78, 127], 40, unit(t, .9, 1.6)) : t < 3 ? [78, 127] : t < 3.8 ? hop([78, 127], [214, 127], 46, unit(t, 3, 3.8)) : [214, 127],
    back: (c, t, p) => { for (const x of [78, 214]) set(c, PLAT[p], x, 138, 96);
      if (t > .15 && t < 1.5 && Math.floor(t * 7) % 2) glow(c, '#FF3B4E', 14, () => { c.fillStyle = '#FF4B5C'; c.beginPath(); c.moveTo(214, 9); c.lineTo(230, 35); c.lineTo(198, 35); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.fillRect(212.4, 17, 3.2, 9); c.fillRect(212.4, 28.5, 3.2, 3.2); });
      if (t > 1.5 && t < 2.6) { const y = mix(-30, 240, unit(t, 1.5, 2.6) ** 1.5), g = c.createLinearGradient(0, y - 74, 0, y); g.addColorStop(0, '#FF7A3D00'); g.addColorStop(1, '#FFB25Acc'); c.fillStyle = g; c.beginPath(); c.moveTo(214, y - 78); c.lineTo(230, y); c.lineTo(198, y); c.fill(); c.save(); c.translate(214, y); c.rotate(t * 3); c.fillStyle = '#6b4a63'; c.strokeStyle = '#FFB38A'; c.lineWidth = 2; c.beginPath(); [[17, 2], [11, 14], [-4, 18], [-16, 9], [-17, -7], [-5, -17], [10, -14]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#4b3049'; for (const [x, y2, r] of [[-5, -5, 4], [6, 5, 3], [-6, 8, 2.4]]) { c.beginPath(); c.arc(x, y2, r, 0, 6.283); c.fill(); } c.restore(); } } },
  portal: { T: 3.6, at: (t) => t < .5 ? [54, 141] : t < 1.2 ? [...hop([54, 141], [104, 62], 26, unit(t, .5, 1.2)), 1 - unit(t, 1.08, 1.2)] : t < 1.35 ? [208, 50, 0] : t < 2.3 ? [...hop([208, 50], [250, 141], 10, unit(t, 1.35, 2.3)), unit(t, 1.35, 1.5)] : [250, 141, 1 - unit(t, 3.3, 3.6)],
    back: (c, t, p) => { set(c, PLAT[p], 54, 152, 84); set(c, PLAT[p], 250, 152, 84); for (const [x, y, w, f] of [[104, 62, 1, ''], [208, 50, -1, 'hue-rotate(150deg)']]) { c.save(); c.filter = f || 'none'; c.translate(x, y); c.rotate(t * w * Math.PI * 2 / 3.6 * 2); if (SWIRL.complete && SWIRL.naturalWidth) c.drawImage(SWIRL, -30, -30, 60, 60); c.restore(); } } },
  hole: { T: 4.4, at: (t) => { const f = t < 2.2, k = unit(t % 2.2, .3, 1.9), a = f ? [44, 141] : [256, 141], z = f ? [256, 141] : [44, 141], q = hop(a, z, 96, k), dx = 150 - q[0], dy = 92 - q[1], m = Math.min(.42, 700 / (dx * dx + dy * dy + 300)); return k > 0 && k < 1 ? [q[0] + dx * m * .5, q[1] + dy * m] : q; },
    back: (c, t, p) => { for (const x of [44, 256]) set(c, PLAT[p], x, 152, 80); c.save(); c.translate(150, 92); c.save(); c.rotate(-.35); c.scale(1, .42); for (let i = 26; i > 0; i--) { const r = 15 + i * 1.15, a = t * Math.PI * 2 / 4.4 * 3 - i * .16; c.globalAlpha = .62 * (1 - i / 30); c.strokeStyle = `hsl(${38 - i * 4.2} 100% ${74 - i}%)`; c.lineWidth = 2.6; for (const q of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, r, a + q, a + q + 2.3); c.stroke(); } } c.restore(); c.globalAlpha = 1; glow(c, '#FF9A5A', 16, () => { c.fillStyle = '#05040f'; c.beginPath(); c.arc(0, 0, 15, 0, 6.283); c.fill(); }); c.strokeStyle = '#FFD9A8'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 15.5, 0, 6.283); c.stroke(); c.restore(); } } };
function toy(el, now) {
  const o = TOYS[el.dataset.toy], p = +el.dataset.p, x = el.getContext('2d'), t = now % o.T; x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 300, 190);
  x.fillStyle = '#0B0F2E59'; x.fillRect(0, 0, 300, 190); o.back(x, t, p);
  x.save(); x.lineCap = 'round'; x.globalCompositeOperation = 'lighter';
  for (let i = 13; i > 0; i--) { const u = t - i * .026, v = u + .026; if (u < 0) continue; const a = o.at(u), z = o.at(v); if (Math.hypot(a[0] - z[0], a[1] - z[1]) > 30 || a[2] === 0 || z[2] === 0) continue; const f = 1 - i / 14; for (const [w, al, col] of [[17, .16, INK[p]], [8, .5, INK[p]], [3, .8, '#fff']]) { x.globalAlpha = al * f; x.strokeStyle = col; x.lineWidth = w * (.3 + f * .7); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(z[0], z[1]); x.stroke(); } }
  x.restore(); const b = o.at(t), k = b[2] ?? 1, im = HERO[p]; if (k > .02 && im.complete && im.naturalWidth) { x.save(); x.translate(b[0], b[1]); x.rotate((b[0] - 150) / 26); x.drawImage(im, -BR * 1.08 * k, -BR * 1.08 * k, BR * 2.16 * k, BR * 2.16 * k); x.restore(); } }

// ── one clock for everything below the first screen; it runs only for what is visible ──
const live = new Set(); let lraf = 0;
const paint = (now) => { for (const el of live) if (el === stage) orbit(now); else toy(el, now); };
const beat = (ms) => { lraf = 0; if (document.hidden || !live.size) return; paint(ms / 1000); if (!still.matches) lraf = requestAnimationFrame(beat); };
const go = () => { if (!lraf) lraf = requestAnimationFrame(beat); };
const eye = new IntersectionObserver((es) => { for (const e of es) live[e.isIntersecting ? 'add' : 'delete'](e.target); go(); }, { rootMargin: '80px' });
[stage, ...all('canvas[data-toy]')].forEach((x) => eye.observe(x));
document.addEventListener('visibilitychange', go); addEventListener('load', go); if (still.matches) grid.addEventListener('click', () => setTimeout(go));

// ── the ball climbs along the page, the stars drift behind it ──
const climber = $('#climber'), rail = $('.rail'), worlds = all('.world'), marks = all('.rail i');
let tall = 1, sraf = 0; const travel = () => { sraf = 0; climber.style.transform = `translateY(${Math.min(1, scrollY / tall) * rail.clientHeight - 18}px) rotate(${scrollY * .25}deg)`; if (!still.matches) document.body.style.setProperty('--drift', `${-scrollY * .12}px`); };
const measure = () => { tall = Math.max(1, document.documentElement.scrollHeight - innerHeight); worlds.forEach((w, i) => { marks[i].style.top = `${Math.min(1, (w.offsetTop + w.offsetHeight / 2 - innerHeight / 2) / tall) * 100}%`; }); travel(); };
addEventListener('scroll', () => { sraf ||= requestAnimationFrame(travel); }, { passive: true }); new ResizeObserver(measure).observe(document.body); measure();

// ── copy the address ──
$('#copy').addEventListener('click', async () => { const a = $('#addr'), b = $('#copy'); try { await navigator.clipboard.writeText(a.textContent); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 2000); } catch { getSelection().selectAllChildren(a); } });
}
