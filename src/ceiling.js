/* ===== Decke und Innenansicht ===== */
/* Die Decke liegt als Bild auf dem Raster G: Farbe = Licht, Alpha = Nummer der Raumhöhe (0 = keine Decke).
   Direktes Licht von nach oben strahlenden Leuchten wird auf einem gröberen Raster berechnet. */
/* Über Treppen, die bis zur Decke reichen, ist die Decke offen (abschaltbar mit hole: false) */
const SLAB = .3, reachesTop = b => b.stair && b.h >= scene.ceiling(b.x, b.y) - .5;
const holeSteps = () => G.ho || (G.ho = scene.blocks.filter(k => k.stair && S.blocks[k.i].hole !== false && reachesTop(S.blocks[k.i])));
const inHole = (x, y) => holeSteps().some(k => x >= k.b.x0 && x <= k.b.x1 && y >= k.b.y0 && y <= k.b.y1 && inPoly(x, y, k.p));
/* Kanten der Öffnung: Seiten der Stufen, an die keine andere Stufe grenzt */
function holeEdges() {
  if (G.he) return G.he; const K = holeSteps(), out = [];
  K.forEach((k, m) => { const sg = Math.sign(polyArea(k.p)) || 1; k.p.forEach((a, i) => {
    const b = k.p[(i + 1) % k.p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-4) return; const nx = (b[1] - a[1]) / L * sg, ny = -(b[0] - a[0]) / L * sg, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    if (!K.some((o, j) => j !== m && inPoly(x + nx * .01, y + ny * .01, o.p))) out.push({ a, b, nx, ny, h: scene.ceiling(x - nx * .05, y - ny * .05) });
  }); });
  return G.he = out;
}
/* Abstand zum Rand der Öffnung je Feld (über 128 = offen). Zwischen den Feldern gemittelt ergibt das glatte Kanten */
function holeMap() {
  if (G.hm) return G.hm; const { nx, ny, c } = G, d = new Uint8Array(nx * ny), E = holeEdges(), K = holeSteps(); if (!K.length) return G.hm = d;
  const x0 = Math.min(...K.map(k => k.b.x0)) - .2, x1 = Math.max(...K.map(k => k.b.x1)) + .2, y0 = Math.min(...K.map(k => k.b.y0)) - .2, y1 = Math.max(...K.map(k => k.b.y1)) + .2, r = 3 * c;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = G.x0 + (i + .5) * c, y = G.y0 + (j + .5) * c; if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    let m = r; for (const e of E) { if (x < Math.min(e.a[0], e.b[0]) - r || x > Math.max(e.a[0], e.b[0]) + r || y < Math.min(e.a[1], e.b[1]) - r || y > Math.max(e.a[1], e.b[1]) + r) continue; m = Math.min(m, segNearest(x, y, e.a, e.b).d); }
    d[j * nx + i] = Math.round(128 + (inHole(x, y) ? 1 : -1) * m / r * 127);
  }
  return G.hm = d;
}
function ceilModel() {
  if (G.c3) return G.c3;
  const { nx, ny, c } = G, H = z => S.rooms.length ? S.rooms[z].h : S.set.h, hs = [...new Set(G.zones.map((z, i) => H(i)))].slice(0, 250), no = new Uint8Array(nx * ny), from = new Int32Array(nx * ny).fill(-1);
  for (let q = 0; q < nx * ny; q++) if (G.zone[q] >= 0) { no[q] = hs.indexOf(H(G.zone[q])) + 1; from[q] = q; }
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { // ein Feld über den Rand hinaus, damit an der Wand kein Spalt bleibt
    if (G.zone[q] >= 0) continue;
    for (let b = -1; b < 2 && from[q] < 0; b++) for (let a = -1; a < 2; a++) { const I = i + a, J = j + b, p = J * nx + I; if (I >= 0 && J >= 0 && I < nx && J < ny && G.zone[p] >= 0) { no[q] = no[p]; from[q] = p; break; } }
  }
  const k = Math.max(1, Math.round(.12 / c)), cx = Math.ceil(nx / k), cy = Math.ceil(ny / k), pts = [];
  for (let J = 0; J < cy; J++) for (let I = 0; I < cx; I++) {
    const i = Math.min(nx - 1, I * k + (k >> 1)), j = Math.min(ny - 1, J * k + (k >> 1)), z = G.zone[j * nx + i];
    pts.push({ x: G.x0 + (i + .5) * c, y: G.y0 + (j + .5) * c, z, h: z < 0 ? 0 : H(z) });
  }
  return G.c3 = { hs, no, from, k, cx, cy, pts };
}
function ceilContrib(l, fast) { // null, wenn die Leuchte nicht nach oben strahlt
  const src = l.up > 0 ? scene.sources({ ...l, up: 1 - l.up }, fast, 1).map(s => ({ ...s, tilt: 0, dir: -1 })) : [];
  if (l.up < 1) src.push(...scene.sources(l, fast, 1).filter(s => s.tilt > 0).map(s => ({ ...s, dir: 1 })));
  if (!src.length) return null;
  const { pts } = ceilModel(), out = new Float32Array(pts.length); let any = false;
  for (const s of src) {
    if (s.lm <= 0) continue; if (l.kind === 'wall') { s.x += Math.cos(l.rot * RAD) * .08; s.y += Math.sin(l.rot * RAD) * .08; }
    const { n, I0 } = beam(s.ang, s.lm), st = Math.sin(s.tilt * RAD), ax = st * Math.cos(s.rot * RAD), ay = st * Math.sin(s.rot * RAD), az = Math.cos(s.tilt * RAD) * s.dir;
    const view = scene.view(s.x, s.y);
    pts.forEach((p, i) => {
      const dh = p.h - s.z; if (p.z < 0 || dh < .02) return;
      const dx = p.x - s.x, dy = p.y - s.y;
      const e = along(s, dx, dy, dx * dx + dy * dy + dh * dh, (dx, dy) => { const d2 = Math.max(.0025, dx * dx + dy * dy + dh * dh), d = Math.sqrt(d2), cos = (dx * ax + dy * ay - dh * az) / d; return cos > 0 ? I0 * Math.pow(cos, n) * dh / (d2 * d) : 0; }); if (e < .02 || scene.blocked(s.x, s.y, s.z, p.x, p.y, p.h - .01, false, view) || scene.shadow(s.x, s.y, s.z, p.x, p.y, p.h - .01, false, view)) return;
      out[i] += e; any = true;
    });
  }
  return any ? out : null;
}
let ceilPix = null;
function paintCeil(e0) {
  const M = ceilModel(), { nx, ny } = G, { k, cx, cy, pts } = M, d = new Uint8Array(nx * ny * 4), A = R.amb, U = R.ceil, rgb = [0, 0, 0];
  for (let q = 0; q < nx * ny; q++) {
    const f = M.from[q]; if (f < 0) continue; const i = f % nx, j = (f - i) / nx, z = G.zone[f]; let E = A[0][f] + e0; for (let t = 0; t < 3; t++) rgb[t] = A[t + 1][f] + e0 * NIGHT3[t];
    if (U) { // weich zwischen den groben Feldern desselben Raums
      const fx = (i - (k >> 1)) / k, fy = (j - (k >> 1)) / k, I = Math.floor(fx), J = Math.floor(fy); let W = 0; const v = [0, 0, 0, 0];
      for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const x = I + a, y = J + b, p = y * cx + x; if (x < 0 || y < 0 || x >= cx || y >= cy || pts[p].z !== z) continue; const w = Math.abs(1 - a - (fx - I)) * Math.abs(1 - b - (fy - J)) + 1e-6; W += w; for (let t = 0; t < 4; t++) v[t] += U[t][p] * w; }
      if (W) { E += v[0] / W; for (let t = 0; t < 3; t++) rgb[t] += v[t + 1] / W; }
    }
    const v = E > 0 ? 255 * tone3(E) / E : 0, o = q * 4; for (let t = 0; t < 3; t++) d[o + t] = Math.min(255, rgb[t] * v); d[o + 3] = M.no[q];
  }
  ceilPix = { d, W: nx, H: ny, hole: holeMap() };
}
/* Von unten gesehen immer geschlossen. Von oben je nach Einstellung durchsichtig, geschlossen oder offen */
function ceil3(solid, glass) {
  const { e } = basis(), x1 = G.x0 + G.nx * G.c, y1 = G.y0 + G.ny * G.c;
  ceilModel().hs.forEach((h, i) => {
    const above = !cam.inside && e[1] > h, shut = above && S.set.ceil3 === 'closed', z = h + (shut ? .015 : -.004); // geschlossen knapp über den Einbauleuchten
    if (!cam.inside && (S.set.ceil3 === 'open' || S.set.cut3 < 100)) return;
    quad3(above && !shut ? glass : solid, [G.x0, G.y0, z], [x1, G.y0, z], [x1, y1, z], [G.x0, y1, z], shut ? [.2, .21, .23] : [.96, .95, .93], (shut ? 1005 : 5) + i);
    if (cam.inside && holeSteps().length) quad3(solid, [G.x0, G.y0, h + SLAB], [x1, G.y0, h + SLAB], [x1, y1, h + SLAB], [G.x0, y1, h + SLAB], [.2, .21, .23], 1005 + i); // Oberseite der Decke
  });
  if (cam.inside) holeEdges().forEach(({ a, b, nx, ny, h }) => quad3(solid, [...a, h - .004], [...b, h - .004], [...b, h + SLAB], [...a, h + SLAB], [.9, .89, .87].map(v => v * (.86 + .1 * nx + .05 * ny)), 3, [-nx * .1, -ny * .1])); // Deckenstärke
}

/* ----- Innenansicht: Kamera in Augenhöhe ----- */
const setFocal = a => { FOCAL = 1 / Math.tan(a); };
const EYE = 1.8, stairAt = (x, y) => scene.blocks.reduce((h, k) => k.stair && k.h > h && inPoly(x, y, k.p) ? k.h : h, 0);
function footH() { // Höhe unter den Füßen, über eine Schrittlänge gemittelt, damit die Kamera auf Treppen nicht springt
  const f = stairAt(cam.x, cam.y); let s = f, n = 1; if (!scene.blocks.some(k => k.stair)) return 0;
  for (const r of [.07, .14]) for (let i = 0; i < 8; i++) { const h = stairAt(cam.x + r * Math.cos(i * Math.PI / 4), cam.y + r * Math.sin(i * Math.PI / 4)); if (Math.abs(h - f) < .3) { s += h; n++; } }
  return s / n;
}
const eyeH = () => inHole(cam.x, cam.y) ? EYE + footH() : Math.min(EYE + footH(), (S.rooms.length ? scene.ceiling(cam.x, cam.y) : S.set.h) - .1);
function goInside() {
  cam.inside = true; cam.d = 0; cam.el = .06; cam.ready = true; setFocal(.6);
  const all = G.b3 ? G.b3.P : [], L = selObjs('lights'), own = L.length ? zoneOf(L[0]) : -1, big = G.zones.reduce((b, z, i) => b < 0 || z.area > G.zones[b].area ? i : b, -1), P = all.filter(p => p.z === (own >= 0 ? own : big));
  const thin = (a, n) => a.filter((p, i) => i % Math.ceil(a.length / n) === 0), seg = scene.seg, free = p => { const q = cellAt(p.x, p.y); if (q < 0 || G.blk[q] >= 0) return false; for (let i = 0; i < seg.length; i += 4) if (segNearest(p.x, p.y, [seg[i], seg[i + 1]], [seg[i + 2], seg[i + 3]]).d < .5) return false; return true; };
  let best = null, T = thin(P, 160);
  for (const p of thin(P.filter(free), 90)) { // Standpunkt und Richtung mit der größten sichtbaren Fläche
    const v = T.map(t => [t.x - p.x, t.y - p.y, t]).filter(t => Math.hypot(t[0], t[1]) > .3 && !scene.blocked(p.x, p.y, EYE, t[2].x, t[2].y, EYE) && !scene.shadow(p.x, p.y, EYE, t[2].x, t[2].y, EYE));
    for (let k = 0; k < 16; k++) { const a = k / 8 * Math.PI, c = Math.cos(a), s = Math.sin(a), n = v.filter(t => (t[0] * c + t[1] * s) / Math.hypot(t[0], t[1]) > .75).length; if (!best || n > best.n) best = { n, p, a }; }
  }
  if (best) { cam.x = best.p.x; cam.y = best.p.y; cam.az = Math.atan2(-Math.cos(best.a), -Math.sin(best.a)); }
  else { const b = solidBounds(); cam.x = (b.x0 + b.x1) / 2; cam.y = b.y1 - .5; cam.az = 0; }
  cam.z = eyeH(); refresh();
}
function leaveInside() { if (!cam.inside) return; cam.inside = false; cam.az = -.42; cam.el = .92; setFocal(.36); }
function walk(side, fwd) { // Wände, Fenster und Möbel halten auf, Türen lassen durch, Treppen führen hinauf, durch die Deckenöffnung bis zur letzten Stufe
  const stuck = S.blocks.some(b => !b.stair && inPoly(cam.x, cam.y, blockPoly(b))), sa = Math.sin(cam.az), ca = Math.cos(cam.az), go = (dx, dy) => {
    const L = Math.hypot(dx, dy); if (L < 1e-6) return false; const x = cam.x + dx, y = cam.y + dy, X = x + dx / L * .2, Y = y + dy / L * .2;
    const f = stairAt(cam.x, cam.y), g = stairAt(x, y), p = stairAt(X, Y);
    if (scene.blocked(cam.x, cam.y, 1, X, Y, 1, true) || !stuck && scene.shadow(cam.x, cam.y, f + .3, X, Y, f + .3, true)) return false;
    if (Math.abs(g - f) > .45 || Math.abs(p - f) > .6 || g > f && !inHole(x, y) && g + EYE > (S.rooms.length ? scene.ceiling(x, y) : S.set.h) - .05) return false; cam.x = x; cam.y = y; return true;
  };
  const dx = ca * side - sa * fwd, dy = -sa * side - ca * fwd; if (!go(dx, dy) && !go(dx, 0)) go(0, dy); // an der Wand entlanggleiten
  cam.z = eyeH(); redraw();
}
/* Gehen mit gehaltenen Tasten: WASD, innen auch Pfeiltasten. Umschalt geht schneller */
const MOVE = { KeyW: [0, 1, 0], KeyS: [0, -1, 0], KeyA: [-1, 0, 0], KeyD: [1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], ArrowLeft: [0, 0, 1], ArrowRight: [0, 0, -1] };
const held = new Set(); let runFast = false, stepT = 0;
function moveKey(e) { // true, wenn die Taste zum Gehen gehört
  if (!is3() || !MOVE[e.code] || e.altKey || e.code.startsWith('Arrow') && (!cam.inside || e.target.type === 'range')) return false;
  e.preventDefault(); runFast = e.shiftKey; if (held.has(e.code)) return true;
  if (!cam.inside) goInside();
  held.add(e.code); const q = MOVE[e.code]; if (q[2]) { cam.az += q[2] * .03; redraw(); } else walk(q[0] * .04, q[1] * .04); // auch kurzes Antippen bewegt
  if (!stepT) { stepT = performance.now(); requestAnimationFrame(stepWalk); } return true;
}
function stepWalk(t) {
  if (!held.size || !is3() || !cam.inside) { held.clear(); stepT = 0; return; }
  const dt = clamp((t - stepT) / 1000, 0, .06); stepT = t; let x = 0, y = 0, r = 0; held.forEach(k => { x += MOVE[k][0]; y += MOVE[k][1]; r += MOVE[k][2]; });
  const n = Math.hypot(x, y), v = (runFast ? 3 : 1.5) * dt; if (r) { cam.az += r * 1.6 * dt; redraw(); } if (n && v) walk(x / n * v, y / n * v);
  requestAnimationFrame(stepWalk);
}
addEventListener('keyup', e => { held.delete(e.code); runFast = e.shiftKey; });
addEventListener('blur', () => held.clear());
