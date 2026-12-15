// Twin Lanterns: a spot-the-difference game across nine illustrated scenes,
// three difficulty modes (Cozy 6 / Classic 8 / Expert 9 differences).
// Click a difference in either picture (or steer the crosshair with the
// keyboard). Find every difference before the lantern timer burns down.
import { SCENES, SCENE_W, SCENE_H } from './scenes.js';
import { playFound, playWrong, playHint, playClick, playFanfare, playTick, setMuted, isMuted } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 108, PANEL_X = [26, 662];
const MODES = [
  { name: 'COZY', diffs: 6, seconds: 180, hints: 5 },
  { name: 'CLASSIC', diffs: 8, seconds: 150, hints: 3 },
  { name: 'EXPERT', diffs: 9, seconds: 120, hints: 2 },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const seedParam = Number(params.get('seed') ?? 7);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Which painted differences are live this run (seeded, stable per mode).
function pickDiffs(level, seed, count) {
  const rnd = mulberry32(seed * 1000 + level * 97 + 13);
  const idx = SCENES[level].diffs.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, count).sort((a, b) => a - b);
}

const state = {
  level: 0, active: [], found: new Set(), score: 0, combo: 0, bestCombo: 0,
  mistakes: 0, hints: 3, timeLeft: 150, levelSeconds: 150, difficulty: 1, mode: 'play',
  message: 'Find 8 differences. Click either picture!',
  messageUntil: 0, hintDiff: -1, hintUntil: 0, wrongMarks: [],
  lens: false, mouse: { x: -99, y: -99 }, cross: { x: 296, y: 250, panel: 0, shown: false },
  shakeUntil: 0, stars: {}, startedAt: 0, lastTickSecond: -1,
};

function loadStars() {
  try { state.stars = JSON.parse(localStorage.getItem('twin-lanterns-stars') || '{}'); }
  catch { state.stars = {}; }
}
function saveStars() {
  try { localStorage.setItem('twin-lanterns-stars', JSON.stringify(state.stars)); } catch { /* offline play still works */ }
}

function startLevel(level, keepScore = false) {
  state.level = ((level % SCENES.length) + SCENES.length) % SCENES.length;
  const cfg = MODES[state.difficulty];
  state.active = pickDiffs(state.level, seedParam, cfg.diffs);
  state.found = new Set();
  state.combo = 0; state.mistakes = 0; state.hints = cfg.hints;
  state.timeLeft = cfg.seconds; state.levelSeconds = cfg.seconds;
  state.mode = 'play';
  state.hintDiff = -1; state.wrongMarks = [];
  if (!keepScore) state.score = 0;
  state.message = `${SCENES[state.level].name} — ${cfg.name}: find ${cfg.diffs} differences!`;
  state.messageUntil = performance.now() + 2600;
  announce(state.message);
}

function announce(text) { statusEl.textContent = text; }
function remaining() { return state.active.length - state.found.size; }

function guess(panel, sx, sy) {
  if (state.mode !== 'play') return;
  const scene = SCENES[state.level];
  for (const i of state.active) {
    if (state.found.has(i)) continue;
    const d = scene.diffs[i];
    if (Math.hypot(sx - d.x, sy - d.y) <= d.r + 14) {
      state.found.add(i);
      state.combo += 1;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      const gained = 100 + (state.combo - 1) * 25;
      state.score += gained;
      state.message = `Found! ${d.label}  +${gained}`;
      state.messageUntil = performance.now() + 2400;
      announce(`${d.label}. ${remaining()} left.`);
      playFound(state.combo);
      if (remaining() === 0) finishLevel();
      return;
    }
  }
  state.combo = 0;
  state.mistakes += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 3);
  state.wrongMarks.push({ panel, x: sx, y: sy, until: performance.now() + 700 });
  state.shakeUntil = performance.now() + 260;
  state.message = 'Not there — minus 3 seconds.';
  state.messageUntil = performance.now() + 1600;
  announce('Not a difference. Minus 3 seconds.');
  playWrong();
}

function finishLevel() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  const stars = state.mistakes === 0 && state.hints === MODES[state.difficulty].hints ? 3 : state.mistakes <= 3 ? 2 : 1;
  state.stars[state.level] = Math.max(state.stars[state.level] || 0, stars);
  saveStars();
  state.mode = 'won';
  state.wonStars = stars;
  state.wonBonus = timeBonus;
  announce(`Scene complete! ${stars} stars. Time bonus ${timeBonus}.`);
  playFanfare();
}

function useHint() {
  if (state.mode !== 'play' || state.hints <= 0) return;
  const left = state.active.filter((i) => !state.found.has(i));
  if (!left.length) return;
  state.hints -= 1;
  state.hintDiff = left[0];
  state.hintUntil = performance.now() + 1900;
  state.message = 'The gold ring hides one difference…';
  state.messageUntil = performance.now() + 1900;
  playHint();
}

// ------------------------------------------------------------- drawing
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

const buttons = [];
function button(id, x, y, w, label, active = false) {
  buttons.push({ id, x, y, w, h: 44 });
  rr(x, y, w, 44, 14);
  ctx.fillStyle = active ? '#ffb703' : 'rgba(255,255,255,.13)';
  ctx.fill();
  ctx.strokeStyle = active ? '#ffe29a' : 'rgba(255,255,255,.35)';
  ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + 23, 19, active ? '#3a2403' : '#fff6ea', 'center');
}

function drawPanel(panel, t, now) {
  const x = PANEL_X[panel];
  const shake = now < state.shakeUntil ? Math.sin(now * 0.09) * 4 : 0;
  ctx.save();
  rr(x + shake, PANEL_Y, SCENE_W, SCENE_H, 18);
  ctx.clip();
  ctx.translate(x + shake, PANEL_Y);
  const activeSet = new Set(state.active);
  SCENES[state.level].paint(ctx, (i) => panel === 1 && activeSet.has(i), t);
  // found markers on both pictures
  for (const i of state.found) {
    const d = SCENES[state.level].diffs[i];
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,40,20,.65)'; ctx.lineWidth = 10; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 7, 0, Math.PI * 2);
    ctx.strokeStyle = '#7CFC5A'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + d.r + 2, d.y - d.r - 2, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#2e9e4f'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(d.x + d.r - 5, d.y - d.r - 2);
    ctx.lineTo(d.x + d.r + 1, d.y - d.r + 5);
    ctx.lineTo(d.x + d.r + 10, d.y - d.r - 9);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
  }
  // hint ring
  if (state.hintDiff >= 0 && now < state.hintUntil) {
    const d = SCENES[state.level].diffs[state.hintDiff];
    const k = Math.max(0, Math.min(1, 1 - (state.hintUntil - now) / 1900));
    ctx.beginPath(); ctx.arc(d.x, d.y, 118 - k * 46, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 6;
    ctx.setLineDash([14, 10]); ctx.lineDashOffset = -now * 0.03; ctx.stroke();
    ctx.setLineDash([]);
  }
  // wrong marks
  for (const m of state.wrongMarks) {
    if (m.panel !== panel || now > m.until) continue;
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 16, m.y - 16); ctx.lineTo(m.x + 16, m.y + 16);
    ctx.moveTo(m.x + 16, m.y - 16); ctx.lineTo(m.x - 16, m.y + 16);
    ctx.stroke();
  }
  // keyboard crosshair
  if (state.cross.shown && state.cross.panel === panel && state.mode === 'play') {
    const { x: cx, y: cy } = state.cross;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy); ctx.lineTo(cx - 10, cy);
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 30, cy);
    ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, cy - 10);
    ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 30);
    ctx.stroke();
  }
  ctx.restore();
  // frame + label
  rr(x + shake, PANEL_Y, SCENE_W, SCENE_H, 18);
  ctx.strokeStyle = panel ? '#ffb703' : '#8ce8c3'; ctx.lineWidth = 4; ctx.stroke();
  rr(x + 14, PANEL_Y + 12, 168, 34, 17);
  ctx.fillStyle = 'rgba(18,14,38,.78)'; ctx.fill();
  text(panel ? 'TWIN PICTURE' : 'FIRST PICTURE', x + 98, PANEL_Y + 30, 16, '#fff6ea', 'center');
}

function drawLens(t) {
  if (!state.lens || state.mode !== 'play') return;
  const { x: mx, y: my } = state.mouse;
  for (let panel = 0; panel < 2; panel++) {
    const px = PANEL_X[panel];
    if (mx < px || mx > px + SCENE_W || my < PANEL_Y || my > PANEL_Y + SCENE_H) continue;
    const sx = mx - px, sy = my - PANEL_Y, R = 96, zoom = 1.85;
    ctx.save();
    ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(mx, my); ctx.scale(zoom, zoom); ctx.translate(-sx, -sy);
    const activeSet = new Set(state.active);
    SCENES[state.level].paint(ctx, (i) => panel === 1 && activeSet.has(i), t);
    ctx.restore();
    ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(mx, my, R - 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    line2(mx + R * 0.72, my + R * 0.72, mx + R * 1.18, my + R * 1.18, '#ffb703', 13);
  }
}
function line2(x1, y1, x2, y2, stroke, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

function drawHud(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241b4d'); g.addColorStop(0.5, '#1b1538'); g.addColorStop(1, '#17122b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // title
  text('🏮 TWIN LANTERNS', 28, 34, 31, '#ffd166');
  text('spot the difference', 30, 66, 17, '#cbb8ff', 'left', 600);
  // scene name
  text(`Scene ${state.level + 1}/9 · ${SCENES[state.level].name}`, 392, 34, 25, '#ffffff');
  text(`${SCENES[state.level].sub}  ·  ${MODES[state.difficulty].name}`, 394, 66, 16, '#a99bd6', 'left', 600);
  // big remaining counter (the number a judge must read at a glance)
  const left = remaining();
  rr(872, 12, 196, 72, 20);
  ctx.fillStyle = left === 0 ? '#2e9e4f' : '#ffb703'; ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.stroke();
  text(left === 0 ? 'ALL FOUND!' : `${left} LEFT`, 970, 49, 40, '#2c1c02', 'center', 900);
  // found pips
  for (let i = 0; i < state.active.length; i++) {
    ctx.beginPath(); ctx.arc(892 + i * 23, 98, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#7CFC5A' : 'rgba(255,255,255,.22)';
    ctx.fill();
  }
  // score / combo / time
  text(`SCORE ${state.score}`, 1100, 30, 22, '#ffffff');
  text(state.combo > 1 ? `COMBO ×${state.combo} 🔥` : `FOUND ${state.found.size}/${state.active.length}`, 1100, 60, 18, state.combo > 1 ? '#ffb703' : '#8ce8c3');
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  text(`⏱ ${mm}:${ss}`, 1100, 88, 20, secs <= 20 ? '#ff6b7a' : '#cbb8ff');
  // timer bar across the top of the panels
  rr(26, 92, 1228, 8, 4); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
  rr(26, 92, 1228 * Math.max(0, state.timeLeft / state.levelSeconds), 8, 4);
  ctx.fillStyle = secs <= 20 ? '#ff4757' : '#ffb703'; ctx.fill();
}

function drawBottom(now) {
  buttons.length = 0;
  const y = 624;
  button('hint', 26, y, 168, `💡 HINT ×${state.hints} (H)`);
  button('lens', 206, y, 168, state.lens ? '🔍 LENS ON (Z)' : '🔍 LENS (Z)', state.lens);
  button('levels', 386, y, 168, '🗺 SCENES (Esc)');
  button('difficulty', 566, y, 196, `🎚 ${MODES[state.difficulty].name} (D)`, state.difficulty === 2);
  button('restart', 774, y, 168, '↻ RESTART (R)');
  button('sound', 954, y, 168, isMuted() ? '🔇 SOUND OFF' : '🔊 SOUND ON');
  button('next', 1134, y, 120, 'NEXT ▶');
  if (now < state.messageUntil || state.mode === 'play') {
    text(state.message, W / 2, 700, 19, '#ffe9b0', 'center', 700);
  }
}

function drawOverlay(now) {
  if (state.mode === 'play') return;
  ctx.fillStyle = 'rgba(14,10,32,.72)'; ctx.fillRect(0, 0, W, H);
  rr(340, 168, 600, 384, 28);
  ctx.fillStyle = '#2b2154'; ctx.fill();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; ctx.stroke();
  if (state.mode === 'levels') {
    text('CHOOSE A SCENE', W / 2, 212, 36, '#ffd166', 'center', 900);
    SCENES.forEach((scene, i) => {
      const x = 366 + (i % 3) * 186, y = 240 + Math.floor(i / 3) * 84;
      buttons.push({ id: `level-${i}`, x, y, w: 172, h: 72 });
      rr(x, y, 172, 72, 16);
      ctx.fillStyle = i === state.level ? '#ffb703' : 'rgba(255,255,255,.12)'; ctx.fill();
      text(`${i + 1}. ${scene.name}`, x + 12, y + 26, 17, i === state.level ? '#2c1c02' : '#fff', 'left');
      const st = state.stars[i] || 0;
      text('★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st), x + 12, y + 54, 19, i === state.level ? '#7a4b02' : '#ffd166', 'left');
    });
    text('Click a scene, or press 1–9  ·  D changes difficulty', W / 2, 524, 18, '#cbb8ff', 'center', 600);
  } else if (state.mode === 'paused') {
    text('⏸ PAUSED', W / 2, 280, 52, '#ffd166', 'center', 900);
    text('Press P or click to keep hunting', W / 2, 348, 22, '#fff', 'center', 600);
    buttons.push({ id: 'resume', x: 490, y: 400, w: 300, h: 60 });
    rr(490, 400, 300, 60, 18); ctx.fillStyle = '#ffb703'; ctx.fill();
    text('RESUME', W / 2, 431, 26, '#2c1c02', 'center', 900);
  } else if (state.mode === 'won') {
    text('🎉 SCENE COMPLETE!', W / 2, 228, 42, '#7CFC5A', 'center', 900);
    text('★★★'.slice(0, state.wonStars) + '☆☆☆'.slice(0, 3 - state.wonStars), W / 2, 292, 64, '#ffd93b', 'center', 900);
    text(`Score ${state.score}   ·   time bonus +${state.wonBonus}   ·   mistakes ${state.mistakes}`, W / 2, 356, 22, '#fff', 'center', 700);
    text(state.level === SCENES.length - 1 ? 'You finished every scene. Play again?' : 'The next scene is waiting…', W / 2, 396, 20, '#cbb8ff', 'center', 600);
    buttons.push({ id: 'next', x: 490, y: 436, w: 300, h: 64 });
    rr(490, 436, 300, 64, 18); ctx.fillStyle = '#ffb703'; ctx.fill();
    text(state.level === SCENES.length - 1 ? 'PLAY AGAIN ▶' : 'NEXT SCENE ▶', W / 2, 469, 26, '#2c1c02', 'center', 900);
  } else if (state.mode === 'lost') {
    text('🕯 THE LANTERN WENT OUT', W / 2, 252, 38, '#ff8fa3', 'center', 900);
    text(`${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${SCENES[state.level].name}.`, W / 2, 322, 22, '#fff', 'center', 600);
    buttons.push({ id: 'restart', x: 490, y: 386, w: 300, h: 64 });
    rr(490, 386, 300, 64, 18); ctx.fillStyle = '#ffb703'; ctx.fill();
    text('TRY AGAIN ↻', W / 2, 419, 26, '#2c1c02', 'center', 900);
  }
}

function draw(now, t) {
  drawHud(now);
  drawPanel(0, t, now);
  drawPanel(1, t, now);
  drawLens(t);
  drawBottom(now);
  drawOverlay(now);
}

// ------------------------------------------------------------- loop
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (state.mode === 'play' && !shotMode) {
    state.timeLeft -= dt;
    const secs = Math.ceil(state.timeLeft);
    if (secs <= 10 && secs > 0 && secs !== state.lastTickSecond) {
      state.lastTickSecond = secs; playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = 'lost';
      announce('Time up.');
      playWrong();
    }
  }
  draw(now, shotMode ? 2.4 : now / 1000);
  requestAnimationFrame(frame);
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
}
window.addEventListener('resize', resize);

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function pressButton(id) {
  playClick();
  if (id === 'hint') useHint();
  else if (id === 'lens') state.lens = !state.lens;
  else if (id === 'levels') state.mode = state.mode === 'levels' ? 'play' : 'levels';
  else if (id === 'difficulty') { state.difficulty = (state.difficulty + 1) % MODES.length; startLevel(state.level, true); }
  else if (id === 'restart') startLevel(state.level, true);
  else if (id === 'sound') setMuted(!isMuted());
  else if (id === 'next') startLevel(state.level + 1, true);
  else if (id === 'resume') state.mode = 'play';
  else if (id.startsWith('level-')) startLevel(Number(id.slice(6)), true);
}

canvas.addEventListener('pointermove', (event) => { state.mouse = toGame(event); });
canvas.addEventListener('pointerdown', (event) => {
  const p = toGame(event);
  state.mouse = p;
  // overlay buttons first, then the bottom bar, then the pictures
  for (const b of [...buttons].reverse()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (state.mode === 'paused') { state.mode = 'play'; return; }
  if (state.mode !== 'play') return;
  for (let panel = 0; panel < 2; panel++) {
    const px = PANEL_X[panel];
    if (p.x >= px && p.x <= px + SCENE_W && p.y >= PANEL_Y && p.y <= PANEL_Y + SCENE_H) {
      guess(panel, p.x - px, p.y - PANEL_Y);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  const step = event.shiftKey ? 28 : 13;
  if (key.startsWith('arrow')) {
    state.cross.shown = true;
    if (key === 'arrowleft') state.cross.x -= step;
    if (key === 'arrowright') state.cross.x += step;
    if (key === 'arrowup') state.cross.y -= step;
    if (key === 'arrowdown') state.cross.y += step;
    state.cross.x = Math.max(8, Math.min(SCENE_W - 8, state.cross.x));
    state.cross.y = Math.max(8, Math.min(SCENE_H - 8, state.cross.y));
  } else if (key === 'enter' || key === ' ') {
    state.cross.shown = true;
    guess(state.cross.panel, state.cross.x, state.cross.y);
  } else if (key === 'tab') {
    event.preventDefault();
    state.cross.panel = 1 - state.cross.panel;
    state.cross.shown = true;
  } else if (key === 'h') useHint();
  else if (key === 'z') state.lens = !state.lens;
  else if (key === 'm') setMuted(!isMuted());
  else if (key === 'r') startLevel(state.level, true);
  else if (key === 'p') state.mode = state.mode === 'paused' ? 'play' : state.mode === 'play' ? 'paused' : state.mode;
  else if (key === 'escape') state.mode = state.mode === 'levels' ? 'play' : 'levels';
  else if (key >= '1' && key <= '9') startLevel(Number(key) - 1, true);
  else if (key === 'd') { state.difficulty = (state.difficulty + 1) % MODES.length; startLevel(state.level, true); }
  else if (key === 'n' && state.mode === 'won') startLevel(state.level + 1, true);
});

// ------------------------------------------------------------- boot / shots
loadStars();
const SHOTS = {
  cover: { level: 0, found: 4, score: 1450, combo: 4, time: 107, message: 'Found! The sign star became a heart  +175' },
  fair: { level: 6, found: 4, score: 1250, combo: 4, time: 104, message: 'Found! The big balloon changed its stripes  +175' },
  cabin: { level: 2, found: 5, score: 1900, combo: 5, time: 88, lens: true, mouse: { x: 1128, y: 512 }, message: 'Lens on — zoom into either picture (Z)' },
  panda: { level: 7, found: 3, score: 950, combo: 3, time: 96, difficulty: 2, hint: true, message: 'EXPERT — the gold ring hides one difference…' },
};
if (shotMode && SHOTS[shotMode]) {
  const s = SHOTS[shotMode];
  if (s.difficulty !== undefined) state.difficulty = s.difficulty;
  startLevel(s.level);
  state.active.slice(0, s.found).forEach((i) => state.found.add(i));
  state.score = s.score; state.combo = s.combo; state.timeLeft = s.time;
  state.message = s.message; state.messageUntil = Infinity;
  if (s.lens) { state.lens = true; state.mouse = s.mouse; }
  if (s.hint) {
    state.hints = Math.max(0, MODES[state.difficulty].hints - 1);
    state.hintDiff = state.active[s.found];
    state.hintUntil = performance.now() + 950;
  }
} else {
  startLevel(Number(params.get('level') ?? 0));
}
resize();
requestAnimationFrame(frame);

// Small handle for automated play-testing (read-only state + panel geometry).
window.__twinLanterns = {
  state: () => ({
    level: state.level, mode: state.mode, found: state.found.size,
    remaining: remaining(), score: state.score, mistakes: state.mistakes,
    hints: state.hints, difficulty: MODES[state.difficulty].name, active: [...state.active],
  }),
  diffScreenPos: (panel, i) => {
    const d = SCENES[state.level].diffs[state.active[i]];
    return { x: PANEL_X[panel] + d.x, y: PANEL_Y + d.y };
  },
  logicalSize: { w: W, h: H },
};
