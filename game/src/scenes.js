// Six hand-painted scenes. Each painter draws the same picture twice; on the
// right ("twin") picture, every active difference index changes one detail.
// Scene space is 592 x 500 for both panels, so a difference has one address.
export const SCENE_W = 592;
export const SCENE_H = 500;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};
const circ = (c, x, y, r, fill) => {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
};
const ell = (c, x, y, rx, ry, fill, rot = 0) => {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
};
const poly = (c, pts, fill) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
};
const line = (c, x1, y1, x2, y2, stroke, w = 3) => {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
};
const sky = (c, top, mid, low, h = SCENE_H) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  c.fillStyle = g; c.fillRect(0, 0, SCENE_W, h);
};
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function heart(c, x, y, s, fill) {
  c.beginPath();
  c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  c.fillStyle = fill; c.fill();
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 42 * s, 17 * s, fill);
  ell(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, fill);
  ell(c, x + 2 * s, y - 12 * s, 26 * s, 15 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.stroke();
}
function pine(c, x, y, s, dark, light, snow = false) {
  c.fillStyle = '#6b4632'; c.fillRect(x - 4 * s, y - 18 * s, 8 * s, 20 * s);
  [[0, -118, 34], [0, -88, 46], [0, -54, 58]].forEach(([dx, dy, w], i) => {
    poly(c, [[x + dx * s, y + dy * s], [x + (dx - w) * s, y + (dy + 52) * s], [x + (dx + w) * s, y + (dy + 52) * s]], i % 2 ? light : dark);
    if (snow) poly(c, [[x + dx * s, y + dy * s], [x + (dx - w * 0.45) * s, y + (dy + 24) * s], [x + (dx + w * 0.45) * s, y + (dy + 24) * s]], 'rgba(255,255,255,.85)');
  });
}
function person(c, x, y, s, coat, skin = '#f2c49b', hat = '#33415c') {
  line(c, x, y - 34 * s, x - 10 * s, y, '#2c2c3a', 7 * s);
  line(c, x, y - 34 * s, x + 11 * s, y, '#2c2c3a', 7 * s);
  rr(c, x - 13 * s, y - 72 * s, 26 * s, 42 * s, 10 * s); c.fillStyle = coat; c.fill();
  line(c, x - 12 * s, y - 62 * s, x - 24 * s, y - 38 * s, coat, 8 * s);
  line(c, x + 12 * s, y - 62 * s, x + 23 * s, y - 42 * s, coat, 8 * s);
  circ(c, x, y - 84 * s, 13 * s, skin);
  ell(c, x, y - 94 * s, 17 * s, 6 * s, hat);
  rr(c, x - 11 * s, y - 108 * s, 22 * s, 15 * s, 5 * s); c.fillStyle = hat; c.fill();
}
function cat(c, x, y, s, fill) {
  ell(c, x, y, 20 * s, 12 * s, fill);
  circ(c, x + 18 * s, y - 9 * s, 10 * s, fill);
  poly(c, [[x + 11 * s, y - 16 * s], [x + 14 * s, y - 27 * s], [x + 19 * s, y - 17 * s]], fill);
  poly(c, [[x + 20 * s, y - 17 * s], [x + 26 * s, y - 26 * s], [x + 27 * s, y - 14 * s]], fill);
  c.beginPath(); c.arc(x - 24 * s, y - 8 * s, 13 * s, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = fill; c.lineWidth = 5 * s; c.stroke();
  circ(c, x + 21 * s, y - 10 * s, 1.8 * s, '#ffe9a8');
}
function lantern(c, x, y, r, body, glow, t) {
  const flick = 0.9 + Math.sin(t * 3 + x) * 0.08;
  const g = c.createRadialGradient(x, y, 2, x, y, r * 2.6 * flick);
  g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, Math.PI * 2); c.fill();
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(90,30,20,.45)'; c.lineWidth = 2;
  [-0.5, 0, 0.5].forEach((k) => {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 1.9)) + 2, r, 0, 0, Math.PI * 2); c.stroke();
  });
  c.fillStyle = '#5b341f';
  c.fillRect(x - r * 0.34, y - r - 5, r * 0.68, 7);
  c.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 7);
  line(c, x, y + r + 5, x, y + r + 20, '#e8b64c', 3);
  circ(c, x, y + r + 24, 4, '#e8b64c');
}
function windowLit(c, x, y, w, h, lit, frame = '#3a2c4d') {
  rr(c, x, y, w, h, 4); c.fillStyle = frame; c.fill();
  rr(c, x + 4, y + 4, w - 8, h - 8, 3); c.fillStyle = lit ? '#ffd97a' : '#2b3550'; c.fill();
  line(c, x + w / 2, y + 4, x + w / 2, y + h - 4, frame, 3);
  line(c, x + 4, y + h / 2, x + w - 4, y + h / 2, frame, 3);
  if (lit) { ell(c, x + w * 0.3, y + h * 0.68, 5, 8, 'rgba(160,90,30,.55)'); }
}
function awning(c, x, y, w, h, a, b) {
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? b : a;
    const sx = x + (w / 8) * i;
    poly(c, [[sx, y], [sx + w / 8, y], [sx + w / 8 + 7, y + h], [sx - 7, y + h]], c.fillStyle);
    circ(c, sx + w / 16, y + h, w / 16, c.fillStyle);
  }
}
function sparkleField(c, seed, n, color, maxY = 220) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * SCENE_W, y = rnd() * maxY, r = 1 + rnd() * 2.2;
    circ(c, x, y, r, color);
  }
}

// ---------------------------------------------------------------- market
function paintMarket(c, twin, t) {
  sky(c, '#241b4d', '#5b2a63', '#c95d43');
  sparkleField(c, 41, 70, 'rgba(255,240,200,.8)', 200);
  // moon (diff 1: crescent -> full)
  if (twin(1)) { circ(c, 512, 68, 30, '#ffeec2'); circ(c, 502, 58, 6, '#ecd9a8'); circ(c, 524, 80, 4, '#ecd9a8'); }
  else { circ(c, 512, 68, 30, '#ffeec2'); circ(c, 527, 58, 26, '#3a2560'); }
  cloud(c, 150 + Math.sin(t * 0.2) * 6, 62, 0.9, 'rgba(70,45,105,.75)');
  cloud(c, 380, 44, 0.7, 'rgba(70,45,105,.65)');
  // rooftops
  const roofs = [[-10, 210, 150, 150, '#3d2b5c'], [120, 180, 170, 180, '#463064'], [275, 205, 150, 155, '#3a2a58'], [410, 175, 195, 185, '#4a3268']];
  roofs.forEach(([x, y, w, h, col]) => {
    c.fillStyle = col; c.fillRect(x, y, w, h);
    poly(c, [[x - 8, y], [x + w / 2, y - 52], [x + w + 8, y]], '#2a1e47');
  });
  windowLit(c, 36, 245, 34, 44, true); windowLit(c, 92, 300, 30, 40, false);
  windowLit(c, 168, 225, 32, 42, true); windowLit(c, 228, 285, 30, 40, true);
  windowLit(c, 318, 250, 32, 42, false);
  windowLit(c, 458, 232, 36, 48, !twin(7)); // diff 7: lit window goes dark
  windowLit(c, 528, 300, 32, 42, true);
  // cat on the roof (diff 3: missing)
  if (!twin(3)) cat(c, 428, 128, 1.05, '#1d1830');
  line(c, 404, 140, 470, 140, '#241a42', 5);
  // string lights (diff 5: middle bulb turns blue)
  for (let s = 0; s < 2; s++) {
    const y0 = 118 + s * 44;
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(296, y0 + 74, 598, y0 - 8);
    c.strokeStyle = 'rgba(20,14,40,.8)'; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i <= 12; i++) {
      const k = i / 12;
      const x = -6 + 604 * k;
      const y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * (y0 + 74) + k * k * (y0 - 8);
      const cols = ['#ffd166', '#ff8fa3', '#8ce8c3', '#ffd166'];
      let col = cols[i % 4];
      if (s === 0 && i === 6 && twin(5)) col = '#57b6ff';
      circ(c, x, y + 9, 6.5, col);
      circ(c, x, y + 9, 11, 'rgba(255,210,120,.16)');
    }
  }
  // hero lanterns (diff 0: red -> teal)
  line(c, 118, 0, 118, 66, '#1d1830', 3);
  lantern(c, 118, 112, 42, twin(0) ? '#19b8a6' : '#e8443a', 'rgba(255,170,90,.5)', t);
  line(c, 300, 0, 300, 40, '#1d1830', 3);
  lantern(c, 300, 76, 30, '#ff9f43', 'rgba(255,180,90,.45)', t + 2);
  // hanging sign (diff 4: star -> heart)
  line(c, 296, 150, 296, 168, '#1d1830', 3);
  rr(c, 258, 168, 76, 58, 10); c.fillStyle = '#6d3b2a'; c.fill();
  c.strokeStyle = '#e8b64c'; c.lineWidth = 3; c.stroke();
  if (twin(4)) heart(c, 296, 200, 17, '#ff5d7a'); else star(c, 296, 197, 19, '#ffd166');
  // banner flags (diff 8: purple flag turns green)
  const flagCols = ['#ff8fa3', '#ffd166', twin(8) ? '#3ecf6e' : '#9b6bff', '#57b6ff', '#ff9f43'];
  flagCols.forEach((col, i) => {
    const x = 34 + i * 30, y = 196 + Math.sin(i * 1.2) * 5;
    poly(c, [[x, y], [x + 26, y + 4], [x + 12, y + 34]], col);
  });
  line(c, 26, 192, 190, 206, 'rgba(20,14,40,.7)', 2.5);
  // ground
  c.fillStyle = '#33224d'; c.fillRect(0, 402, SCENE_W, 98);
  const rnd = mulberry32(7);
  for (let i = 0; i < 46; i++) ell(c, rnd() * SCENE_W, 412 + rnd() * 80, 16 + rnd() * 20, 6 + rnd() * 5, 'rgba(255,200,150,.09)');
  ell(c, 296, 462, 300, 34, 'rgba(255,160,90,.13)');
  // stalls (diff 2: awning colours swap)
  const stall = (x, a, b, goods) => {
    c.fillStyle = '#5b3a2e'; c.fillRect(x, 330, 150, 92);
    c.fillStyle = '#7a4b36'; c.fillRect(x - 6, 322, 162, 14);
    line(c, x + 8, 330, x + 8, 262, '#4a2e22', 7);
    line(c, x + 142, 330, x + 142, 262, '#4a2e22', 7);
    awning(c, x - 14, 238, 178, 34, a, b);
    goods.forEach(([gx, gy, col]) => circ(c, x + gx, gy, 11, col));
    c.fillStyle = '#8a5a3b'; c.fillRect(x + 12, 352, 126, 12);
  };
  stall(48, twin(2) ? '#2a9d8f' : '#e8443a', twin(2) ? '#e8443a' : '#fff3e0',
    [[30, 344, '#ff9f43'], [56, 340, '#ffd166'], [82, 344, '#ff8fa3'], [108, 340, '#8ce8c3'], [128, 346, '#ffd166']]);
  stall(392, '#7b5ea7', '#fff3e0',
    [[28, 342, '#c77dff'], [54, 346, '#ffd166'], [80, 340, '#ff8fa3'], [106, 344, '#57b6ff'], [128, 342, '#ffd166']]);
  // jars and barrels (diff 6: third barrel missing)
  [[516, 438], [548, 438], [532, 404]].forEach(([x, y], i) => {
    if (i === 2 && twin(6)) return;
    rr(c, x - 17, y - 26, 34, 52, 9); c.fillStyle = '#8a5a3b'; c.fill();
    c.fillStyle = '#6d452b'; c.fillRect(x - 17, y - 12, 34, 6); c.fillRect(x - 17, y + 10, 34, 6);
    ell(c, x, y - 26, 17, 6, '#a9714b');
  });
  // flower pots (diff 9: pink blooms turn yellow)
  [[322, 452], [356, 458]].forEach(([x, y], pot) => {
    poly(c, [[x - 16, y], [x + 16, y], [x + 11, y + 30], [x - 11, y + 30]], '#b5542f');
    for (let i = 0; i < 6; i++) {
      const fx = x - 14 + i * 6, fy = y - 8 - (i % 3) * 7;
      line(c, x, y, fx, fy, '#3e9e5f', 2.5);
      circ(c, fx, fy, 6, twin(9) && pot === 0 ? '#ffd93b' : (pot ? '#c77dff' : '#ff6fa5'));
      circ(c, fx, fy, 2.2, '#fff3e0');
    }
  });
  person(c, 252, 452, 0.95, '#2a9d8f');
  person(c, 292, 462, 0.82, '#e8b64c', '#c98a5e', '#7a2e3f');
  circ(c, 268, 402, 9, '#ffd166'); // shopper's basket lantern
  lantern(c, 556, 330, 20, '#ff8fa3', 'rgba(255,160,180,.4)', t + 4);
}

// ---------------------------------------------------------------- harbor
function paintHarbor(c, twin, t) {
  sky(c, '#8ec9e8', '#f7c98b', '#ffd9a0', 320);
  // sun (diff 0: sun grows a face / turns deeper orange)
  const sg = c.createRadialGradient(96, 92, 8, 96, 92, 120);
  sg.addColorStop(0, 'rgba(255,220,140,.9)'); sg.addColorStop(1, 'rgba(255,220,140,0)');
  c.fillStyle = sg; c.fillRect(0, 0, 260, 240);
  circ(c, 96, 92, 42, twin(0) ? '#ff8c42' : '#ffd166');
  if (twin(0)) { circ(c, 82, 86, 4, '#7a3b12'); circ(c, 110, 86, 4, '#7a3b12'); c.beginPath(); c.arc(96, 96, 16, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = '#7a3b12'; c.lineWidth = 3.5; c.stroke(); }
  cloud(c, 250 + Math.sin(t * 0.15) * 8, 70, 1, 'rgba(255,250,240,.92)');
  cloud(c, 470, 52, 0.75, 'rgba(255,250,240,.85)');
  cloud(c, 360, 128, 0.6, 'rgba(255,244,225,.8)');
  bird(c, 330, 96, 1, '#33506b'); bird(c, 382, 76, 0.8, '#33506b');
  if (!twin(3)) bird(c, 430, 112, 1.15, '#22384f'); // diff 3: gull missing
  bird(c, 190, 140, 0.7, '#33506b');
  // distant headland + lighthouse (diff 2: stripes red -> teal)
  poly(c, [[430, 320], [592, 250], [592, 320]], '#5d7d8c');
  poly(c, [[470, 320], [592, 278], [592, 320]], '#4a6a7a');
  const lx = 522;
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i % 2 ? '#fff6ea' : (twin(2) ? '#1f9e8f' : '#e8443a');
    const wTop = 17 - i * 1.5;
    poly(c, [[lx - wTop - 3, 262 - i * 34], [lx + wTop + 3, 262 - i * 34], [lx + wTop, 228 - i * 34], [lx - wTop, 228 - i * 34]], c.fillStyle);
  }
  rr(c, lx - 15, 96, 30, 26, 4); c.fillStyle = '#ffd97a'; c.fill();
  poly(c, [[lx - 20, 98], [lx, 74], [lx + 20, 98]], '#33415c');
  ell(c, lx, 266, 44, 10, '#3f5a68');
  // sea
  const sea = c.createLinearGradient(0, 318, 0, 500);
  sea.addColorStop(0, '#3f9db8'); sea.addColorStop(1, '#1d6f8e');
  c.fillStyle = sea; c.fillRect(0, 318, SCENE_W, 182);
  const rnd = mulberry32(19);
  for (let i = 0; i < 42; i++) {
    const x = rnd() * SCENE_W, y = 330 + rnd() * 155, w = 14 + rnd() * 30;
    c.beginPath(); c.arc(x + Math.sin(t * 1.4 + i) * 3, y, w / 2, Math.PI * 1.08, Math.PI * 1.92);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2.4; c.stroke();
  }
  ell(c, 96, 360, 52, 9, 'rgba(255,205,110,.5)');
  ell(c, 96, 392, 38, 7, 'rgba(255,205,110,.35)');
  // big sailboat (diff 1: sail stripe colour; diff 5: flag colour)
  const bob = Math.sin(t * 1.2) * 3;
  line(c, 232, 150 + bob, 232, 356 + bob, '#5b3a2e', 6);
  poly(c, [[240, 162 + bob], [240, 338 + bob], [336, 338 + bob]], '#fff6ea');
  poly(c, [[240, 250 + bob], [240, 300 + bob], [302, 300 + bob], [272, 250 + bob]], twin(1) ? '#7b5ea7' : '#ff8fa3');
  poly(c, [[224, 178 + bob], [224, 338 + bob], [146, 338 + bob]], '#ffe3c2');
  poly(c, [[224, 268 + bob], [224, 310 + bob], [176, 310 + bob], [196, 268 + bob]], '#57b6ff');
  poly(c, [[232, 150 + bob], [272, 160 + bob], [232, 172 + bob]], twin(5) ? '#3ecf6e' : '#e8443a');
  poly(c, [[128, 352 + bob], [352, 352 + bob], [322, 392 + bob], [160, 392 + bob]], '#8a4b36');
  c.fillStyle = '#6d3b2a'; c.fillRect(128, 348 + bob, 224, 10);
  [176, 216, 256, 296].forEach((x) => circ(c, x, 370 + bob, 8, '#ffd97a'));
  person(c, 286, 352 + bob, 0.72, '#e8b64c');
  // small boat (diff 8: hull colour)
  const bob2 = Math.sin(t * 1.5 + 2) * 2.5;
  poly(c, [[404, 418 + bob2], [502, 418 + bob2], [482, 446 + bob2], [424, 446 + bob2]], twin(8) ? '#7b5ea7' : '#2a9d8f');
  line(c, 452, 356 + bob2, 452, 420 + bob2, '#5b3a2e', 4);
  poly(c, [[458, 362 + bob2], [458, 412 + bob2], [494, 412 + bob2]], '#fff6ea');
  person(c, 432, 422 + bob2, 0.6, '#e8443a');
  // buoy (diff 4: red -> yellow)
  const by = 452 + Math.sin(t * 2) * 3;
  poly(c, [[84, by - 26], [104, by + 14], [64, by + 14]], twin(4) ? '#ffd93b' : '#e8443a');
  c.fillStyle = '#fff6ea'; c.fillRect(73, by - 6, 22, 8);
  circ(c, 84, by - 32, 6, '#ffd166');
  ell(c, 84, by + 18, 30, 6, 'rgba(255,255,255,.45)');
  // dock, crates, fish sign (diff 6: fish sign -> anchor-ish star; diff 7: crate count; diff 9: lamp)
  c.fillStyle = '#7a5638'; c.fillRect(0, 452, 210, 16);
  for (let i = 0; i < 6; i++) c.fillRect(14 + i * 36, 452, 9, 48);
  [[28, 416], [72, 416], [50, 380]].forEach(([x, y], i) => {
    if (i === 2 && twin(7)) return;
    rr(c, x, y, 40, 36, 3); c.fillStyle = '#a9714b'; c.fill();
    c.strokeStyle = '#7a4b2a'; c.lineWidth = 3; c.stroke();
    line(c, x, y, x + 40, y + 36, '#7a4b2a', 2.5); line(c, x + 40, y, x, y + 36, '#7a4b2a', 2.5);
  });
  line(c, 168, 452, 168, 372, '#4a3423', 6);
  rr(c, 138, 330, 62, 44, 8); c.fillStyle = '#fff3e0'; c.fill();
  c.strokeStyle = '#8a4b36'; c.lineWidth = 3.5; c.stroke();
  if (twin(6)) star(c, 169, 352, 15, '#e8a13a');
  else {
    ell(c, 166, 352, 17, 9, '#3f9db8');
    poly(c, [[180, 352], [194, 342], [194, 362]], '#2a7d9e');
    circ(c, 156, 349, 2.6, '#123');
  }
  lantern(c, 540, 404, 17, twin(9) ? '#57b6ff' : '#ffd166', 'rgba(255,200,110,.4)', t);
  line(c, 540, 452, 540, 424, '#4a3423', 5);
}

// ---------------------------------------------------------------- cabin
function paintCabin(c, twin, t) {
  sky(c, '#1d2a52', '#3a4a7d', '#7d92bd', 340);
  sparkleField(c, 87, 90, 'rgba(255,255,255,.9)', 240);
  // moon (diff 7: crescent flip)
  circ(c, 84, 78, 30, '#f4ecd2');
  circ(c, twin(7) ? 66 : 102, 66, 26, '#26335e');
  cloud(c, 300, 66, 0.9, 'rgba(50,64,105,.8)');
  cloud(c, 492, 96, 0.7, 'rgba(50,64,105,.7)');
  // mountains
  poly(c, [[-20, 330], [130, 150], [280, 330]], '#4a5d8a');
  poly(c, [[92, 196], [130, 150], [168, 196], [146, 184], [130, 200], [112, 184]], '#eef3fb');
  poly(c, [[330, 330], [486, 168], [620, 330]], '#42557f');
  poly(c, [[452, 208], [486, 168], [520, 208], [500, 196], [486, 212], [470, 196]], '#eef3fb');
  pine(c, 44, 356, 1.15, '#1f4d3a', '#2a6b4d', true);
  pine(c, 548, 362, 1.3, '#1f4d3a', '#2a6b4d', true);
  pine(c, 500, 340, 0.85, '#26573f', '#33754f', true);
  // pine star (diff 3: star appears/disappears) on left pine
  if (!twin(3)) star(c, 44, 222, 13, '#ffd93b');
  // snow ground
  c.fillStyle = '#e8eef8'; c.fillRect(0, 336, SCENE_W, 164);
  ell(c, 140, 430, 190, 52, '#f4f8fd'); ell(c, 470, 452, 200, 56, '#f4f8fd');
  const rnd = mulberry32(31);
  for (let i = 0; i < 36; i++) circ(c, rnd() * SCENE_W, 350 + rnd() * 140, 1.6, 'rgba(160,190,230,.7)');
  // cabin
  c.fillStyle = '#7a4b36'; c.fillRect(176, 262, 240, 150);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#84543d' : '#74452f'; c.fillRect(176, 262 + i * 25, 240, 13); }
  poly(c, [[158, 268], [296, 168], [434, 268]], '#5b3a2e');
  poly(c, [[158, 268], [296, 168], [434, 268], [412, 268], [296, 188], [180, 268]], '#f4f8fd');
  // chimney + smoke (diff 0: smoke missing)
  c.fillStyle = '#8a5a4a'; c.fillRect(362, 176, 30, 58);
  c.fillStyle = '#f4f8fd'; c.fillRect(358, 168, 38, 12);
  if (!twin(0)) {
    [0, 1, 2].forEach((i) => {
      const yy = 148 - i * 30 - Math.sin(t * 1.2 + i) * 3;
      ell(c, 378 + i * 13, yy, 13 + i * 6, 10 + i * 4, `rgba(240,244,252,${0.85 - i * 0.2})`);
    });
  }
  // icicles (diff 6: icicles missing)
  if (!twin(6)) {
    for (let i = 0; i < 9; i++) {
      const x = 186 + i * 28, len = 16 + (i % 3) * 9;
      poly(c, [[x, 270], [x + 9, 270], [x + 4.5, 270 + len]], 'rgba(190,225,250,.95)');
    }
  }
  windowLit(c, 204, 300, 46, 54, true, '#4a3423');
  // window curtain (diff 4: curtain colour)
  rr(c, 342, 300, 46, 54, 4); c.fillStyle = '#4a3423'; c.fill();
  rr(c, 346, 304, 38, 46, 3); c.fillStyle = '#ffd97a'; c.fill();
  poly(c, [[346, 304], [366, 304], [352, 350], [346, 350]], twin(4) ? '#2a9d8f' : '#e8443a');
  poly(c, [[384, 304], [364, 304], [378, 350], [384, 350]], twin(4) ? '#2a9d8f' : '#e8443a');
  // door (diff 1: red -> green) + wreath
  rr(c, 272, 312, 50, 100, 8); c.fillStyle = twin(1) ? '#2e7d4f' : '#b53a32'; c.fill();
  c.strokeStyle = '#4a2e22'; c.lineWidth = 3; c.stroke();
  circ(c, 312, 366, 4.5, '#ffd166');
  c.beginPath(); c.arc(297, 338, 13, 0, Math.PI * 2); c.strokeStyle = '#2a6b4d'; c.lineWidth = 7; c.stroke();
  circ(c, 297, 326, 4, '#e8443a'); circ(c, 286, 346, 4, '#e8443a'); circ(c, 308, 346, 4, '#ffd166');
  lantern(c, 252, 322, 15, '#ffd166', 'rgba(255,200,110,.45)', t);
  // snowman (diff 2: scarf colour)
  circ(c, 108, 428, 34, '#ffffff'); circ(c, 108, 376, 24, '#ffffff'); circ(c, 108, 338, 17, '#ffffff');
  circ(c, 102, 334, 2.6, '#223'); circ(c, 114, 334, 2.6, '#223');
  poly(c, [[108, 340], [130, 345], [108, 348]], '#ff8c42');
  rr(c, 88, 352, 40, 13, 6); c.fillStyle = twin(2) ? '#7b5ea7' : '#e8443a'; c.fill();
  rr(c, 118, 360, 12, 34, 5); c.fillStyle = twin(2) ? '#7b5ea7' : '#e8443a'; c.fill();
  circ(c, 108, 382, 3.4, '#223'); circ(c, 108, 398, 3.4, '#223');
  line(c, 86, 378, 52, 356, '#6b4632', 5); line(c, 130, 378, 162, 352, '#6b4632', 5);
  // sled (diff 5: sled colour)
  const sledCol = twin(5) ? '#2a9d8f' : '#e8443a';
  c.strokeStyle = sledCol; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(438, 452); c.lineTo(522, 452); c.quadraticCurveTo(544, 452, 540, 432); c.stroke();
  [452, 478, 504].forEach((x) => line(c, x, 452, x, 432, sledCol, 5));
  rr(c, 440, 420, 92, 13, 6); c.fillStyle = sledCol; c.fill();
  rr(c, 456, 398, 34, 24, 5); c.fillStyle = '#ffd166'; c.fill();
  line(c, 473, 398, 473, 422, '#e8443a', 5); line(c, 456, 410, 490, 410, '#e8443a', 5);
  // fence + bird (diff 8: bird missing)
  for (let i = 0; i < 5; i++) { c.fillStyle = '#8a6a4a'; c.fillRect(452 + i * 30, 356, 9, 44); }
  c.fillStyle = '#9a7a56'; c.fillRect(446, 366, 142, 8); c.fillRect(446, 386, 142, 8);
  if (!twin(8)) {
    ell(c, 512, 352, 13, 10, '#e8443a'); circ(c, 523, 344, 8, '#e8443a');
    poly(c, [[530, 344], [540, 347], [530, 350]], '#ffb703');
    circ(c, 525, 342, 2, '#123');
    poly(c, [[500, 350], [484, 360], [502, 360]], '#b53a32');
  }
  // footprints + falling snow (identical both sides)
  const srnd = mulberry32(53);
  for (let i = 0; i < 60; i++) {
    const x = (srnd() * SCENE_W + t * 12) % SCENE_W;
    const y = (srnd() * SCENE_H + t * 26) % SCENE_H;
    circ(c, x, y, 2.2, 'rgba(255,255,255,.85)');
  }
  ell(c, 270, 452, 9, 4, 'rgba(150,180,220,.6)'); ell(c, 292, 466, 9, 4, 'rgba(150,180,220,.6)');
  ell(c, 318, 452, 9, 4, 'rgba(150,180,220,.6)');
}

// ---------------------------------------------------------------- oasis
function palm(c, x, y, s, lean = 1) {
  c.beginPath(); c.moveTo(x, y);
  c.quadraticCurveTo(x + 18 * s * lean, y - 90 * s, x + 42 * s * lean, y - 150 * s);
  c.strokeStyle = '#8a6238'; c.lineWidth = 13 * s; c.lineCap = 'round'; c.stroke();
  const tx = x + 42 * s * lean, ty = y - 150 * s;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14);
    c.beginPath(); c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + Math.cos(a) * 62 * s, ty - Math.sin(a) * 44 * s - 12 * s,
      tx + Math.cos(a) * 96 * s, ty - Math.sin(a) * 30 * s + 34 * s);
    c.strokeStyle = i % 2 ? '#2e9e5f' : '#3cb56b'; c.lineWidth = 7 * s; c.stroke();
  }
  return [tx, ty];
}
function paintOasis(c, twin, t) {
  sky(c, '#3a2a63', '#b84a6b', '#ffb36b', 330);
  sparkleField(c, 61, 46, 'rgba(255,240,210,.75)', 150);
  // sun (diff 3: sun turns pink / smaller ring)
  const sg = c.createRadialGradient(452, 150, 10, 452, 150, 150);
  sg.addColorStop(0, 'rgba(255,190,110,.95)'); sg.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = sg; c.fillRect(280, 0, 312, 330);
  circ(c, 452, 150, 52, twin(3) ? '#ff7d9c' : '#ffb36b');
  circ(c, 452, 150, 66, 'rgba(255,200,130,.25)');
  bird(c, 150, 84, 1, '#3a2a4d'); bird(c, 206, 62, 0.8, '#3a2a4d');
  if (!twin(6)) bird(c, 262, 100, 1.1, '#2c1f3d'); // diff 6: bird missing
  // dunes
  poly(c, [[0, 330], [190, 252], [420, 330]], '#e8a35f');
  poly(c, [[300, 330], [500, 262], [592, 330]], '#dd9250');
  c.fillStyle = '#f0b26e'; c.fillRect(0, 330, SCENE_W, 170);
  const rnd = mulberry32(23);
  for (let i = 0; i < 30; i++) ell(c, rnd() * SCENE_W, 345 + rnd() * 145, 18 + rnd() * 26, 5, 'rgba(180,110,50,.22)');
  // pool (diff 4: lily flower colour)
  ell(c, 300, 436, 178, 52, '#2a9db8');
  ell(c, 300, 428, 162, 44, '#43c2d8');
  ell(c, 258, 420, 60, 12, 'rgba(255,255,255,.35)');
  [[218, 446], [352, 452], [300, 462]].forEach(([x, y], i) => {
    ell(c, x, y, 24, 9, '#2e9e5f');
    poly(c, [[x, y], [x + 24, y - 4], [x + 20, y + 6]], '#43c2d8');
    if (i === 1) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ell(c, x + Math.cos(a) * 8, y - 8 + Math.sin(a) * 5, 7, 5, twin(4) ? '#ffd93b' : '#ff8fc7', a);
      }
      circ(c, x, y - 8, 4, '#fff3e0');
    }
  });
  // palms (diff 0: coconuts missing on left palm)
  const [tx, ty] = palm(c, 92, 420, 1.05, 1);
  if (!twin(0)) { circ(c, tx - 10, ty + 14, 10, '#7a4b2a'); circ(c, tx + 12, ty + 16, 10, '#8a5a36'); circ(c, tx + 1, ty + 26, 9, '#6d4023'); }
  palm(c, 512, 428, 0.92, -1);
  palm(c, 170, 402, 0.62, 1);
  // tent (diff 2: stripe colour)
  poly(c, [[392, 392], [472, 292], [552, 392]], '#fff0dc');
  poly(c, [[392, 392], [472, 292], [436, 392]], twin(2) ? '#2a9d8f' : '#c94f43');
  poly(c, [[508, 392], [472, 292], [552, 392]], twin(2) ? '#2a9d8f' : '#c94f43');
  poly(c, [[452, 392], [472, 330], [492, 392]], '#5b3a2e');
  line(c, 472, 292, 472, 262, '#5b3a2e', 4);
  poly(c, [[472, 262], [500, 270], [472, 280]], '#ffd166');
  lantern(c, 410, 372, 14, '#ffd166', 'rgba(255,200,110,.45)', t);
  // camel (diff 1: blanket colour)
  const cx = 150, cy = 392;
  ell(c, cx, cy - 52, 56, 30, '#d9a05f');
  ell(c, cx - 18, cy - 80, 24, 20, '#d9a05f'); ell(c, cx + 22, cy - 78, 22, 18, '#c98f4c');
  rr(c, cx - 30, cy - 96, 58, 34, 8); c.fillStyle = twin(1) ? '#2a9d8f' : '#c94f43'; c.fill();
  c.fillStyle = '#ffd166'; c.fillRect(cx - 30, cy - 78, 58, 7);
  star(c, cx - 1, cy - 84, 9, '#fff3e0');
  c.beginPath(); c.moveTo(cx + 48, cy - 66);
  c.quadraticCurveTo(cx + 78, cy - 96, cx + 84, cy - 122);
  c.strokeStyle = '#d9a05f'; c.lineWidth = 17; c.lineCap = 'round'; c.stroke();
  ell(c, cx + 94, cy - 126, 19, 12, '#d9a05f', -0.3);
  circ(c, cx + 100, cy - 130, 2.6, '#33241a');
  poly(c, [[cx + 80, cy - 138], [cx + 86, cy - 152], [cx + 92, cy - 137]], '#c98f4c');
  [[-40, 0], [-16, 6], [26, 6], [46, 0]].forEach(([dx, dy]) => {
    line(c, cx + dx, cy - 30, cx + dx + dy, cy + 34, '#c98f4c', 11);
    ell(c, cx + dx + dy + 4, cy + 38, 11, 5, '#b57e3e');
  });
  line(c, cx - 56, cy - 62, cx - 70, cy - 16, '#c98f4c', 6);
  // jars (diff 5: jar colour), cactus flower (diff 8), dune flag (diff 7)
  [[508, 452], [540, 458]].forEach(([x, y], i) => {
    ell(c, x, y - 18, 17, 24, i === 0 && twin(5) ? '#2a9d8f' : '#b5542f');
    c.fillStyle = i === 0 && twin(5) ? '#1f7d71' : '#96431f'; c.fillRect(x - 8, y - 48, 16, 10);
    ell(c, x, y - 26, 17, 6, 'rgba(255,220,180,.5)');
  });
  const kx = 56, ky = 452;
  rr(c, kx - 11, ky - 74, 22, 74, 11); c.fillStyle = '#2e8e5a'; c.fill();
  rr(c, kx - 30, ky - 52, 13, 34, 6); c.fillStyle = '#2e8e5a'; c.fill();
  rr(c, kx + 18, ky - 62, 13, 40, 6); c.fillStyle = '#359e64'; c.fill();
  if (!twin(8)) { circ(c, kx, ky - 82, 9, '#ff6fa5'); circ(c, kx, ky - 82, 3.5, '#ffd93b'); }
  line(c, 322, 300, 322, 252, '#6d452b', 4);
  poly(c, [[322, 252], [352, 260], [322, 270]], twin(7) ? '#57b6ff' : '#ffd166');
  person(c, 452, 452, 0.8, '#7b5ea7', '#c98a5e', '#fff0dc');
}

// ---------------------------------------------------------------- bookshop
function paintBookshop(c, twin, t) {
  sky(c, '#4a5d7d', '#6d7fa3', '#93a5c2', 400);
  cloud(c, 120, 58, 1.1, 'rgba(60,72,100,.9)');
  cloud(c, 420, 46, 1.2, 'rgba(55,68,96,.9)');
  // buildings
  c.fillStyle = '#7d5a6b'; c.fillRect(0, 120, 196, 300);
  c.fillStyle = '#5d6b8a'; c.fillRect(196, 96, 210, 324);
  c.fillStyle = '#8a6b4a'; c.fillRect(406, 132, 186, 288);
  for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 150 + i * 40, 592, 4); }
  windowLit(c, 30, 150, 40, 52, true, '#3d3348'); windowLit(c, 108, 150, 40, 52, false, '#3d3348');
  windowLit(c, 228, 126, 42, 54, true, '#33405c'); windowLit(c, 322, 126, 42, 54, true, '#33405c');
  windowLit(c, 440, 162, 40, 52, false, '#4d3b2a'); windowLit(c, 516, 162, 40, 52, true, '#4d3b2a');
  // clock (diff 7: hands move)
  circ(c, 301, 216, 27, '#fff6ea');
  c.beginPath(); c.arc(301, 216, 27, 0, Math.PI * 2); c.strokeStyle = '#33405c'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 301 + Math.cos(a) * 21, 216 + Math.sin(a) * 21, 301 + Math.cos(a) * 24, 216 + Math.sin(a) * 24, '#33405c', 2.5);
  }
  const ha = twin(7) ? -0.4 : -2.1, ma = twin(7) ? 2.4 : 0.6;
  line(c, 301, 216, 301 + Math.cos(ha) * 13, 216 + Math.sin(ha) * 13, '#223', 4.5);
  line(c, 301, 216, 301 + Math.cos(ma) * 19, 216 + Math.sin(ma) * 19, '#223', 3);
  // shopfront + awning (diff 5: awning colour)
  c.fillStyle = '#3f5a4d'; c.fillRect(210, 268, 182, 152);
  awning(c, 198, 252, 206, 36, twin(5) ? '#7b5ea7' : '#2e7d5b', '#fff3e0');
  rr(c, 226, 306, 104, 86, 6); c.fillStyle = '#ffd97a'; c.fill();
  c.strokeStyle = '#2c463a'; c.lineWidth = 5; c.stroke();
  // books in window + cat (diff 2: cat missing)
  const bookCols = ['#c94f43', '#2a9d8f', '#e8b64c', '#7b5ea7', '#57b6ff', '#ff8fa3'];
  bookCols.forEach((col, i) => { c.fillStyle = col; c.fillRect(236 + i * 15, 348 - (i % 3) * 8, 12, 42 + (i % 3) * 8); });
  c.fillStyle = '#8a5a3b'; c.fillRect(230, 392, 96, 7);
  if (!twin(2)) cat(c, 292, 330, 0.85, '#2c2c3a');
  rr(c, 344, 306, 38, 114, 6); c.fillStyle = '#2c463a'; c.fill();
  circ(c, 374, 366, 4, '#ffd166');
  rr(c, 350, 318, 26, 40, 4); c.fillStyle = '#ffe9b0'; c.fill();
  // hanging sign (diff 1: book -> cup)
  line(c, 196, 252, 196, 282, '#2c2c3a', 4);
  circ(c, 196, 314, 31, '#fff3e0');
  c.beginPath(); c.arc(196, 314, 31, 0, Math.PI * 2); c.strokeStyle = '#2e7d5b'; c.lineWidth = 5; c.stroke();
  if (twin(1)) {
    rr(c, 180, 304, 30, 22, 4); c.fillStyle = '#c94f43'; c.fill();
    c.beginPath(); c.arc(214, 315, 8, -1.2, 1.2); c.strokeStyle = '#c94f43'; c.lineWidth = 4; c.stroke();
    line(c, 188, 298, 188, 290, '#93a5c2', 3); line(c, 200, 298, 200, 290, '#93a5c2', 3);
  } else {
    poly(c, [[196, 302], [178, 296], [178, 326], [196, 332]], '#2a9d8f');
    poly(c, [[196, 302], [214, 296], [214, 326], [196, 332]], '#57b6a8');
    line(c, 196, 302, 196, 332, '#1f6b5e', 3);
  }
  // poster (diff 8: poster colour)
  rr(c, 446, 268, 62, 84, 4); c.fillStyle = twin(8) ? '#57b6ff' : '#ff8fa3'; c.fill();
  c.strokeStyle = '#fff3e0'; c.lineWidth = 4; c.stroke();
  star(c, 477, 300, 17, '#fff6ea');
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.fillRect(458, 326, 38, 6); c.fillRect(464, 338, 26, 6);
  // street
  c.fillStyle = '#46536b'; c.fillRect(0, 420, SCENE_W, 80);
  c.fillStyle = '#57667f'; c.fillRect(0, 420, SCENE_W, 12);
  ell(c, 140, 462, 96, 17, 'rgba(150,190,230,.5)');
  ell(c, 452, 474, 120, 15, 'rgba(150,190,230,.42)');
  ell(c, 300, 446, 60, 10, 'rgba(255,215,130,.35)');
  // puddle duck (diff 3: duck missing)
  if (!twin(3)) {
    ell(c, 140, 456, 17, 11, '#ffd93b'); circ(c, 154, 446, 9, '#ffd93b');
    poly(c, [[161, 446], [172, 449], [161, 452]], '#ff8c42');
    circ(c, 156, 444, 2, '#223');
    ell(c, 136, 454, 9, 6, '#f2c230');
  }
  // lamp (diff 4: glow colour)
  line(c, 66, 430, 66, 300, '#2c3448', 7);
  lantern(c, 66, 282, 19, twin(4) ? '#8ce8c3' : '#ffd97a', twin(4) ? 'rgba(120,255,190,.45)' : 'rgba(255,210,120,.5)', t);
  line(c, 540, 430, 540, 322, '#2c3448', 7);
  lantern(c, 540, 304, 17, '#ffd97a', 'rgba(255,210,120,.45)', t + 3);
  // bicycle with flower basket (diff 6: flowers colour)
  const bx = 452, by = 448;
  [bx - 34, bx + 38].forEach((x) => {
    c.beginPath(); c.arc(x, by, 21, 0, Math.PI * 2); c.strokeStyle = '#22304a'; c.lineWidth = 4; c.stroke();
    circ(c, x, by, 3.5, '#93a5c2');
  });
  line(c, bx - 34, by, bx - 2, by - 34, '#c94f43', 5);
  line(c, bx - 2, by - 34, bx + 38, by, '#c94f43', 5);
  line(c, bx - 2, by - 34, bx + 2, by, '#c94f43', 5);
  line(c, bx + 2, by, bx - 34, by, '#c94f43', 4);
  line(c, bx - 10, by - 42, bx + 8, by - 42, '#22304a', 6);
  poly(c, [[bx + 30, by - 38], [bx + 58, by - 38], [bx + 52, by - 16], [bx + 36, by - 16]], '#a9714b');
  for (let i = 0; i < 5; i++) circ(c, bx + 34 + i * 6, by - 44 - (i % 2) * 6, 6, twin(6) ? '#ffd93b' : '#ff6fa5');
  // umbrella person (diff 0: umbrella colour)
  person(c, 140, 440, 0.95, '#e8b64c');
  c.beginPath(); c.arc(140, 352, 52, Math.PI, 0); c.closePath();
  c.fillStyle = twin(0) ? '#2a9d8f' : '#e8443a'; c.fill();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    line(c, 140, 352, 140 + Math.cos(a) * 52, 352 + Math.sin(a) * 52, 'rgba(255,255,255,.55)', 3);
  }
  line(c, 140, 352, 140, 300, '#2c2c3a', 4);
  line(c, 140, 352, 152, 396, '#2c2c3a', 4);
  // rain (identical both sides)
  const rrnd = mulberry32(97);
  c.strokeStyle = 'rgba(200,225,255,.55)'; c.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const x = (rrnd() * SCENE_W + t * 40) % SCENE_W;
    const y = (rrnd() * SCENE_H + t * 320) % SCENE_H;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 15); c.stroke();
  }
}

// ---------------------------------------------------------------- cove
function paintCove(c, twin, t) {
  sky(c, '#7fd4e8', '#bdeef2', '#fff3d6', 300);
  circ(c, 510, 76, 38, '#ffd93b');
  circ(c, 510, 76, 54, 'rgba(255,220,110,.35)');
  cloud(c, 150 + Math.sin(t * 0.18) * 7, 66, 1, 'rgba(255,255,255,.95)');
  cloud(c, 340, 104, 0.7, 'rgba(255,255,255,.9)');
  bird(c, 250, 70, 0.9, '#2c5d6b'); bird(c, 300, 92, 0.7, '#2c5d6b');
  // cliffs
  poly(c, [[0, 320], [0, 170], [90, 140], [170, 320]], '#c98a5e');
  poly(c, [[0, 320], [0, 220], [70, 200], [120, 320]], '#b57a4e');
  poly(c, [[592, 320], [592, 190], [500, 155], [440, 320]], '#c98a5e');
  pine(c, 62, 196, 0.8, '#2a6b4d', '#359e64');
  palm(c, 528, 300, 0.78, -1);
  // sea + jumping fish (diff 8: fish missing)
  const sea = c.createLinearGradient(0, 296, 0, 430);
  sea.addColorStop(0, '#43c2d8'); sea.addColorStop(1, '#2a9db8');
  c.fillStyle = sea; c.fillRect(0, 296, SCENE_W, 140);
  const rnd = mulberry32(43);
  for (let i = 0; i < 30; i++) {
    const x = rnd() * SCENE_W, y = 310 + rnd() * 105;
    c.beginPath(); c.arc(x + Math.sin(t * 1.6 + i) * 3, y, 13, Math.PI * 1.1, Math.PI * 1.9);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.6; c.stroke();
  }
  if (!twin(8)) {
    const fx = 330, fy = 322 + Math.sin(t * 2.2) * 4;
    ell(c, fx, fy, 24, 11, '#ff8fa3', -0.5);
    poly(c, [[fx - 20, fy + 8], [fx - 36, fy + 20], [fx - 34, fy - 2]], '#e86a8a');
    circ(c, fx + 14, fy - 8, 3, '#123');
    ell(c, fx, fy + 22, 26, 6, 'rgba(255,255,255,.6)');
  }
  // sailboat (diff 4: sail colour)
  const bob = Math.sin(t * 1.3) * 3;
  line(c, 210, 196 + bob, 210, 330 + bob, '#6d452b', 5);
  poly(c, [[218, 206 + bob], [218, 322 + bob], [288, 322 + bob]], twin(4) ? '#ffd166' : '#ffffff');
  poly(c, [[202, 222 + bob], [202, 322 + bob], [148, 322 + bob]], '#ffe3c2');
  poly(c, [[128, 330 + bob], [300, 330 + bob], [274, 358 + bob], [154, 358 + bob]], '#c94f43');
  circ(c, 190, 343 + bob, 7, '#fff3e0'); circ(c, 228, 343 + bob, 7, '#fff3e0');
  // sand
  c.fillStyle = '#f7dc9e'; c.fillRect(0, 416, SCENE_W, 84);
  ell(c, 296, 424, 320, 22, '#fbe8b8');
  const srnd = mulberry32(71);
  for (let i = 0; i < 40; i++) circ(c, srnd() * SCENE_W, 432 + srnd() * 62, 1.8, 'rgba(190,150,80,.6)');
  // beach umbrella (diff 1: stripe colour)
  line(c, 128, 478, 150, 382, '#8a6238', 6);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.beginPath(); c.moveTo(150, 382);
    c.arc(150, 382, 84, a0, a1); c.closePath();
    c.fillStyle = i % 2 ? '#ffffff' : (twin(1) ? '#2a9d8f' : '#ff6b5e'); c.fill();
  }
  circ(c, 150, 374, 6, '#e8b64c');
  // towel + bucket (diff 7: bucket colour)
  poly(c, [[86, 492], [196, 492], [182, 458], [100, 458]], '#57b6ff');
  poly(c, [[104, 492], [128, 492], [120, 458], [108, 458]], '#ffffff');
  poly(c, [[148, 492], [172, 492], [164, 458], [152, 458]], '#ffffff');
  poly(c, [[216, 486], [250, 486], [244, 448], [222, 448]], twin(7) ? '#7b5ea7' : '#ffd93b');
  c.beginPath(); c.arc(233, 448, 15, Math.PI, 0); c.strokeStyle = '#8a6238'; c.lineWidth = 4; c.stroke();
  star(c, 233, 468, 9, '#ff8c42');
  // turtle (diff 0: shell spots colour)
  ell(c, 392, 462, 46, 30, '#3e9e6b');
  ell(c, 392, 456, 36, 23, '#57b87a');
  [[372, 448], [398, 442], [416, 458], [384, 466]].forEach(([x, y]) =>
    circ(c, x, y, 8, twin(0) ? '#ffd93b' : '#2a7d4f'));
  circ(c, 446, 452, 15, '#7cc793');
  circ(c, 451, 448, 2.8, '#123');
  c.beginPath(); c.arc(448, 456, 6, 0.2, 1.8); c.strokeStyle = '#2a7d4f'; c.lineWidth = 2.5; c.stroke();
  ell(c, 358, 488, 16, 8, '#7cc793', 0.5); ell(c, 428, 488, 16, 8, '#7cc793', -0.5);
  // crab (diff 2: crab missing), starfish (diff 5: colour), shell (diff 3: colour), hat (diff 6)
  if (!twin(2)) {
    ell(c, 508, 466, 22, 15, '#ff6b5e');
    circ(c, 500, 450, 4, '#fff'); circ(c, 516, 450, 4, '#fff');
    circ(c, 500, 450, 2, '#123'); circ(c, 516, 450, 2, '#123');
    circ(c, 478, 448, 11, '#ff6b5e'); circ(c, 538, 448, 11, '#ff6b5e');
    [0, 1, 2].forEach((i) => {
      line(c, 490, 474 + i * 4, 468, 482 + i * 6, '#e85a4d', 4);
      line(c, 526, 474 + i * 4, 548, 482 + i * 6, '#e85a4d', 4);
    });
  }
  star(c, 292, 478, 17, twin(5) ? '#57b6ff' : '#ff9f43', -Math.PI / 2 + 0.3);
  circ(c, 292, 478, 3.5, 'rgba(255,255,255,.8)');
  c.beginPath(); c.arc(66, 462, 17, Math.PI, 0); c.closePath();
  c.fillStyle = twin(3) ? '#7b5ea7' : '#ffb3c7'; c.fill();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    line(c, 66, 462, 66 + Math.cos(a) * 17, 462 + Math.sin(a) * 17, 'rgba(255,255,255,.7)', 2.5);
  }
  ell(c, 330, 442, 30, 8, twin(6) ? '#ff6fa5' : '#f2d492');
  ell(c, 330, 436, 17, 12, twin(6) ? '#ff8fb8' : '#f7dc9e');
  c.fillStyle = twin(6) ? '#2a9d8f' : '#57b6ff'; c.fillRect(314, 440, 32, 6);
  person(c, 548, 492, 0.78, '#ff8fa3', '#c98a5e', '#ffd93b');
}

export const SCENES = [
  {
    name: 'Lantern Market', sub: 'Dusk stalls and paper moons',
    paint: paintMarket,
    diffs: [
      [118, 112, 46, 'The big lantern changed colour'],
      [512, 68, 34, 'The crescent moon became full'],
      [118, 262, 58, 'The left awning swapped its colours'],
      [436, 124, 34, 'The roof cat vanished'],
      [296, 197, 36, 'The sign star became a heart'],
      [296, 150, 26, 'One string bulb turned blue'],
      [532, 404, 32, 'The top barrel is gone'],
      [476, 256, 34, 'A lit window went dark'],
      [94, 212, 30, 'A banner flag turned green'],
      [322, 440, 32, 'The pink blooms turned yellow'],
    ],
  },
  {
    name: 'Harbor Dawn', sub: 'Sails, gulls and a striped lighthouse',
    paint: paintHarbor,
    diffs: [
      [96, 92, 48, 'The sun grew a smile'],
      [272, 276, 48, 'The sail stripe changed colour'],
      [522, 196, 52, 'The lighthouse stripes changed'],
      [430, 112, 30, 'A gull flew away'],
      [84, 432, 34, 'The buoy turned yellow'],
      [252, 160, 28, 'The boat flag turned green'],
      [169, 352, 36, 'The fish sign became a star'],
      [70, 398, 36, 'The top crate is gone'],
      [452, 432, 44, 'The little boat changed colour'],
      [540, 404, 28, 'The dock lantern turned blue'],
    ],
  },
  {
    name: 'Alpine Cabin', sub: 'Snow, smoke and a scarfed snowman',
    paint: paintCabin,
    diffs: [
      [392, 118, 44, 'The chimney smoke vanished'],
      [297, 362, 46, 'The cabin door changed colour'],
      [108, 372, 40, 'The snowman scarf changed colour'],
      [44, 222, 26, 'The pine star is gone'],
      [365, 327, 36, 'The curtains changed colour'],
      [486, 436, 48, 'The sled changed colour'],
      [296, 282, 52, 'The icicles melted away'],
      [84, 78, 38, 'The crescent moon flipped'],
      [512, 350, 32, 'The fence bird flew away'],
      [252, 322, 26, 'placeholder never used'],
    ],
  },
  {
    name: 'Desert Oasis', sub: 'Palms, a camel and still water',
    paint: paintOasis,
    diffs: [
      [136, 288, 36, 'The coconuts are gone'],
      [149, 312, 48, 'The camel blanket changed colour'],
      [472, 340, 62, 'The tent stripes changed colour'],
      [452, 150, 58, 'The sun turned pink'],
      [352, 444, 32, 'The lily flower turned yellow'],
      [508, 434, 32, 'A jar turned teal'],
      [262, 100, 30, 'A bird flew away'],
      [336, 260, 28, 'The dune flag turned blue'],
      [56, 370, 28, 'The cactus flower is gone'],
      [410, 372, 26, 'placeholder never used'],
    ],
  },
  {
    name: 'Rainy Bookshop', sub: 'Puddles, posters and one brave duck',
    paint: paintBookshop,
    diffs: [
      [140, 330, 58, 'The umbrella changed colour'],
      [196, 314, 38, 'The sign book became a cup'],
      [292, 326, 34, 'The window cat vanished'],
      [148, 452, 34, 'The puddle duck swam away'],
      [66, 282, 32, 'The lamp glow turned green'],
      [301, 268, 58, 'The awning changed colour'],
      [496, 402, 36, 'The basket flowers turned yellow'],
      [301, 216, 34, 'The clock hands moved'],
      [477, 310, 44, 'The poster changed colour'],
      [540, 304, 26, 'placeholder never used'],
    ],
  },
  {
    name: 'Coral Cove', sub: 'A turtle, a crab and jumping fish',
    paint: paintCove,
    diffs: [
      [392, 456, 48, 'The turtle spots turned yellow'],
      [150, 352, 62, 'The umbrella stripes changed'],
      [508, 462, 46, 'The crab scuttled away'],
      [66, 452, 30, 'The shell turned purple'],
      [250, 268, 52, 'The sail turned gold'],
      [292, 478, 28, 'The starfish turned blue'],
      [330, 440, 34, 'The beach hat turned pink'],
      [233, 466, 32, 'The bucket turned purple'],
      [330, 324, 40, 'The jumping fish is gone'],
      [510, 76, 26, 'placeholder never used'],
    ],
  },
].map((scene) => ({
  ...scene,
  // The last listed detail in some scenes is scenery, not a difference:
  // only the first nine entries are real, findable differences.
  diffs: scene.diffs.slice(0, 9).map(([x, y, r, label]) => ({ x, y, r, label })),
}));
