import { createTimeline, stagger } from 'https://cdn.jsdelivr.net/npm/animejs@5.0.0/+esm';

const DUR = 3600;
const PHASES = [0, 900, 1500, 2100, 2700];

const word = document.getElementById('word');
const track = document.getElementById('track');
const head = document.getElementById('head');
const fill = document.getElementById('fill');
const timeEl = document.getElementById('time');
const caps = [...document.querySelectorAll('.cap')];
const playBtn = document.getElementById('play');
const tickBtns = [...document.querySelectorAll('.tick')];
const easeBtn = document.getElementById('ease');
const easeName = document.getElementById('easeName');
const hint = document.getElementById('hint');

const EASES = ['outExpo', 'outBack(1.7)', 'outElastic(1, .7)'];
const EASE_LABELS = ['EXPO', 'BACK', 'ELASTIC'];
let easeIdx = 0;

const params = new URLSearchParams(location.search);
const STILL = params.has('still');

function build(ease, z0 = 1) {
  const tl = createTimeline({ autoplay: false, defaults: { ease } });

  // 0.9s — assemble out of depth
  tl.add('.ltr', {
    translateY: ['115%', '0%'],
    rotateX: [-88, 0],
    opacity: [0, 1],
    duration: 760,
    delay: stagger(60),
  }, 0);

  // 0.9s — swing into 3D, every letter its own attitude
  tl.add('.ltr', {
    rotateY: (_, i) => [-30, 22, -8, 26, -18][i],
    rotateZ: (_, i) => [-1.5, 1.2, 0, 1.4, -1][i],
    translateZ: (_, i) => [60, 40, 110, 50, 70][i],
    translateX: (_, i) => (i - 2) * 4,
    duration: 620,
    delay: stagger(42),
    ease: 'inOutQuad',
  }, 900);

  // 1.5s — compress to a stack
  tl.add('.ltr', {
    rotateY: 0,
    rotateZ: 0,
    translateZ: 0,
    translateX: 0,
    translateY: (_, i) => (i - 2) * 13,
    scale: 0.94,
    duration: 600,
    ease: 'inOutQuad',
  }, 1500);

  // 2.1s — snap forward
  tl.add('.ltr', {
    translateY: 0,
    scale: 1.06,
    rotateX: -15,
    duration: 600,
    ease: 'outBack(1.7)',
  }, 2100);

  // 2.7s — settle
  tl.add('.ltr', {
    scale: 1,
    rotateX: 0,
    duration: 600,
    ease: 'outElastic(1, .7)',
  }, 2700);

  // accent rule draws
  tl.add('#rule', { scaleX: [0, 1], duration: 620, ease: 'inOutQuad' }, 2680);

  // glow breathes through the whole take
  tl.add('.glow', {
    opacity: [0.55, 1],
    scale: [0.98, 1.05],
    translateX: [0, 60],
    duration: 1800,
    ease: 'inOutSine',
  }, 0);

  // type field drifts both ways behind the mark
  for (const at of [0, 1800]) {
    tl.add('.drift__row--a', { translateX: at ? ['-50%', '-100%'] : ['0%', '-50%'], duration: 1800, ease: 'linear' }, at);
    tl.add('.drift__row--b', { translateX: at ? ['-50%', '0%'] : ['-100%', '-50%'], duration: 1800, ease: 'linear' }, at);
    tl.add('.drift__row--c', { translateX: at ? ['-100%', '-50%'] : ['-50%', '0%'], duration: 1800, ease: 'linear' }, at);
  }

  // the floor keeps travelling: motion under the type for the whole take
  tl.add('.grid', {
    backgroundPosition: ['0px 0px', '-260px -900px'],
    opacity: [0.45, 0.62],
    duration: 3600,
    ease: 'linear',
  }, 0);

  // camera push: the frame keeps travelling for the whole take
  tl.add('.stage', {
    scale: [z0, z0 + 0.45],
    translateY: [0, -10],
    duration: 3600,
    ease: 'linear',
  }, 0);

  return tl;
}

const easeParam = params.has('e') ? Math.abs(parseInt(params.get('e'), 10)) % EASES.length : 0;
easeIdx = easeParam;
easeName.textContent = EASE_LABELS[easeIdx];
const z0 = params.has('z') ? parseFloat(params.get('z')) : 1;
let ease = EASES[easeIdx];
let tl = build(ease, z0);
let t = 0;
let playing = !STILL;
let last = 0;
let scrubbing = false;
let resumeAfterScrub = false;

function phaseOf(time) {
  let idx = 0;
  for (let i = 0; i < PHASES.length; i++) if (time >= PHASES[i]) idx = i;
  return idx;
}

function render(time) {
  t = Math.max(0, Math.min(DUR, time));
  tl.seek(t);
  const p = t / DUR;
  head.style.left = `${p * 100}%`;
  fill.style.transform = `scaleX(${p})`;
  timeEl.textContent = (t / 1000).toFixed(2);
  const idx = phaseOf(t);
  caps.forEach((c, i) => c.classList.toggle('is-on', i === idx));
  track.setAttribute('aria-valuenow', (t / 1000).toFixed(2));
}

function setPlaying(next) {
  playing = next;
  document.body.classList.toggle('is-playing', playing);
  playBtn.setAttribute('aria-pressed', String(playing));
  if (playing) {
    hideHint();
    last = performance.now();
    requestAnimationFrame(tick);
  }
}

function tick(now) {
  if (!playing || scrubbing) return;
  const dt = Math.min(64, now - last || 16);
  last = now;
  let next = t + dt;
  if (next >= DUR) next = next % DUR;
  render(next);
  requestAnimationFrame(tick);
}

function hideHint() {
  hint.classList.add('is-hidden');
}

/* ---------- scrubbing ---------- */
function timeFromPointer(clientX) {
  const r = track.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
  return p * DUR;
}

track.addEventListener('pointerdown', (e) => {
  scrubbing = true;
  resumeAfterScrub = playing;
  playing = false;
  track.setPointerCapture(e.pointerId);
  hideHint();
  render(timeFromPointer(e.clientX));
});
track.addEventListener('pointermove', (e) => {
  if (scrubbing) render(timeFromPointer(e.clientX));
});
track.addEventListener('pointerup', (e) => {
  if (!scrubbing) return;
  scrubbing = false;
  track.releasePointerCapture?.(e.pointerId);
  if (resumeAfterScrub) setPlaying(true);
});
track.addEventListener('pointercancel', () => { scrubbing = false; });

track.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { render(t + 100); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { render(t - 100); e.preventDefault(); }
});

tickBtns.forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  const target = parseFloat(b.dataset.t) * 1000;
  render(target);
  if (!playing) setPlaying(true);
}));

/* ---------- play / pause ---------- */
playBtn.addEventListener('click', () => setPlaying(!playing));

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
});

/* ---------- live easing swap ---------- */
easeBtn.addEventListener('click', () => {
  easeIdx = (easeIdx + 1) % EASES.length;
  ease = EASES[easeIdx];
  easeName.textContent = EASE_LABELS[easeIdx];
  const wasPlaying = playing;
  playing = false;
  tl = build(ease, z0);
  render(t);
  if (wasPlaying) setPlaying(true);
});

/* ---------- pointer parallax (always on) ---------- */
let px = 0, py = 0, tx = 0, ty = 0, rafPar = 0;
function par() {
  px += (tx - px) * 0.08;
  py += (ty - py) * 0.08;
  word.style.transform = `rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
  rafPar = Math.abs(tx - px) + Math.abs(ty - py) > 0.001 ? requestAnimationFrame(par) : 0;
}
window.addEventListener('pointermove', (e) => {
  tx = (e.clientX / innerWidth - 0.5) * 2;
  ty = (e.clientY / innerHeight - 0.5) * 2;
  if (!rafPar) rafPar = requestAnimationFrame(par);
});

/* ---------- boot ---------- */
const startAt = params.has('t') ? Math.max(0, Math.min(DUR, parseFloat(params.get('t')) * 1000)) : 0;

document.fonts.ready.then(() => {
  const rule = document.getElementById('rule');
  const cap = document.querySelector('.caption');
  const fitRule = () => { rule.style.width = `${cap.getBoundingClientRect().width}px`; };
  fitRule();
  addEventListener('resize', fitRule);
  render(startAt);
  if (STILL) {
    playing = false;
    document.body.classList.remove('is-playing');
  } else {
    setPlaying(true);
  }
  document.title = `OK · t=${(t / 1000).toFixed(2)} · ${EASE_LABELS[easeIdx]} · w=${document.documentElement.scrollWidth}/${innerWidth}`;
  window.__specimenReady = true;
  window.__state = () => ({ t, playing });
});

window.addEventListener('error', (e) => {
  document.title = 'ERR ' + (e.message || 'unknown');
});
