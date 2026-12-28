'use strict';
/* ===== Geometrie und Lichtberechnung (ohne DOM). Einheiten: Meter, Lumen, Lux, Grad ===== */
const RAD = Math.PI / 180;

function inPoly(x, y, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) &&
      x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  }
  return c;
}
function polyArea(p) {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return a / 2;
}
const perimeter = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);
function isConvex(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], c = p[(i + 2) % p.length];
    const k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(k) < 1e-9) continue;
    if (s && Math.sign(k) !== s) return false;
    s = Math.sign(k);
  }
  return true;
}
function segNearest(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy;
  const t = q ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / q)) : 0;
  const px = a[0] + dx * t, py = a[1] + dy * t;
  return { x: px, y: py, d: Math.hypot(x - px, y - py), t };
}
function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}
function pointsAlong(pts, n) { // n Punkte, gleichmäßig in Abschnittsmitten
  const len = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(d); L += d; }
  const out = [];
  for (let k = 0; k < n; k++) {
    let s = (k + .5) / n * L, i = 0;
    while (i < len.length - 1 && s > len[i]) s -= len[i++];
    const t = len[i] ? s / len[i] : 0, a = pts[i], b = pts[i + 1];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}
const lineLen = p => p.reduce((s, a, i) => i ? s + Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0, 0);

/* Farbtemperatur -> RGB 0..1, abgemildert wie das Auge es nach Anpassung sieht */
function cctRgb(k) {
  const t = k / 100, cl = v => Math.max(0, Math.min(255, v));
  const r = t <= 66 ? 255 : cl(329.7 * Math.pow(t - 60, -.1332));
  const g = cl(t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -.0755));
  const b = t >= 66 ? 255 : t <= 19 ? 0 : cl(138.52 * Math.log(t - 10) - 305.04);
  return [r, g, b].map(v => .4 + .6 * v / 255);
}

/* Lichtverteilung: I(θ) = I0·cosⁿθ, wobei am halben Abstrahlwinkel genau 50 % anliegen */
function beam(ang, lm) {
  if (ang >= 175) return { n: 0, I0: lm / (2 * Math.PI) };
  const n = Math.log(.5) / Math.log(Math.cos(ang / 2 * RAD));
  return { n, I0: lm * (n + 1) / (2 * Math.PI) };
}

const isLine = l => l.kind === 'line' || l.kind === 'track';
const lightPos = l => isLine(l) ? pointsAlong(l.pts, 1)[0] : [l.x, l.y];
/* Helligkeit 0..1 aus Schaltzustand, eigener Dimmung und Dimmung der Gruppe */
function level(l, S) {
  if (l.on === false) return 0;
  const g = l.grp && S && S.groups.find(q => q.id === l.grp);
  return l.dim / 100 * (g ? g.dim / 100 : 1);
}
/* Grundfläche eines Blocks als konvexes Vieleck */
function blockPoly(b) {
  const c = Math.cos(b.rot * RAD), s = Math.sin(b.rot * RAD), at = (u, v) => [b.x + u * c - v * s, b.y + u * s + v * c], w = b.w / 2, d = b.d / 2;
  if (b.round) return Array.from({ length: 28 }, (_, i) => at(w * Math.cos(i / 14 * Math.PI), d * Math.sin(i / 14 * Math.PI)));
  return [at(-w, -d), at(w, -d), at(w, d), at(-w, d)];
}
/* Grundfläche einer Wand mit eingestellter Breite */
function wallRect(w) {
  const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, x = -(w.b[1] - w.a[1]) / L * w.t / 2, y = (w.b[0] - w.a[0]) / L * w.t / 2;
  return [[w.a[0] + x, w.a[1] + y], [w.b[0] + x, w.b[1] + y], [w.b[0] - x, w.b[1] - y], [w.a[0] - x, w.a[1] - y]];
}
const fluxOf = l => l.lm * (l.kind === 'line' ? lineLen(l.pts) : l.kind === 'track' ? l.heads.length : 1);
const wattOf = l => l.w * (l.kind === 'line' ? lineLen(l.pts) : l.kind === 'track' ? l.heads.length : 1);

class Scene {
  constructor(S) {
    this.S = S;
    this.rooms = S.rooms.map(r => ({
      r, b: bbox(r.pts), perim: perimeter(r.pts), area: Math.abs(polyArea(r.pts)), convex: isConvex(r.pts),
      open: S.doors.some(d => r.pts.some((a, i) => segNearest(d.x, d.y, a, r.pts[(i + 1) % r.pts.length]).d < .35)),
      split: S.walls.some(w => { for (let i = 0; i <= 20; i++) if (inPoly(w.a[0] + (w.b[0] - w.a[0]) * i / 20, w.a[1] + (w.b[1] - w.a[1]) * i / 20, r.pts)) return true; return false; })
    }));
    const seg = [];
    for (const r of S.rooms) r.pts.forEach((a, i) => { const b = r.pts[(i + 1) % r.pts.length]; seg.push(a[0], a[1], b[0], b[1]); });
    for (const w of S.walls) {
      seg.push(w.a[0], w.a[1], w.b[0], w.b[1]);
      if (w.t) wallRect(w).forEach((a, i, p) => { const b = p[(i + 1) % 4]; seg.push(a[0], a[1], b[0], b[1]); });
    }
    this.seg = new Float64Array(seg);
    this.blocks = S.blocks.map(b => {
      const p = blockPoly(b), sg = Math.sign(polyArea(p)) || 1; // Kanten mit nach innen zeigender Normale
      return { h: b.h, p, b: bbox(p), e: p.map((a, i) => { const q = p[(i + 1) % p.length]; return [a[0], a[1], -(q[1] - a[1]) * sg, (q[0] - a[0]) * sg]; }) };
    });
    this.doors = S.doors.map(d => ({ x: d.x, y: d.y, c: Math.cos(d.rot * RAD), s: Math.sin(d.rot * RAD), w: d.w / 2, h: d.h }));
  }
  roomAt(x, y) { // kleinster Raum gewinnt (z. B. Abstellkammer im Flur)
    let best = -1;
    this.rooms.forEach((q, i) => { if ((best < 0 || q.area < this.rooms[best].area) && x >= q.b.x0 && x <= q.b.x1 && y >= q.b.y0 && y <= q.b.y1 && inPoly(x, y, q.r.pts)) best = i; });
    return best;
  }
  roomNear(x, y) { // toleriert Leuchten, die genau auf der Wandlinie sitzen
    let i = this.roomAt(x, y);
    for (let k = 0; i < 0 && k < 8; k++) i = this.roomAt(x + .06 * Math.cos(k * Math.PI / 4), y + .06 * Math.sin(k * Math.PI / 4));
    return i;
  }
  ceiling(x, y) { const i = this.roomNear(x, y); return i < 0 ? this.S.set.h : this.S.rooms[i].h; }
  z(l) {
    if (l.mount === 'abs') return l.z;
    const p = lightPos(l);
    return Math.max(.05, this.ceiling(p[0], p[1]) - l.drop);
  }
  sources(l, fast, lv = level(l, this.S)) {
    const z = this.z(l), down = l.lm * lv * this.S.set.mf * (1 - l.up), one = (x, y, lm, tilt, rot) => ({ x, y, z, lm, ang: l.ang, tilt, rot });
    if (l.kind === 'track') return pointsAlong(l.pts, l.heads.length).map((p, i) => one(p[0], p[1], down, l.heads[i].tilt, l.heads[i].rot));
    if (l.kind === 'line') {
      const L = lineLen(l.pts), n = Math.max(1, Math.min(fast ? 10 : 60, Math.ceil(L / (fast ? .6 : .2))));
      return pointsAlong(l.pts, n).map(p => one(p[0], p[1], down * L / n, 0, 0));
    }
    if (l.kind === 'area') {
      const nx = fast ? 1 : Math.max(1, Math.min(6, Math.ceil(l.sx / .25))), ny = fast ? 1 : Math.max(1, Math.min(6, Math.ceil(l.sy / .25))), out = [];
      const c = Math.cos(l.rot * RAD), s = Math.sin(l.rot * RAD);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const u = ((i + .5) / nx - .5) * l.sx, v = ((j + .5) / ny - .5) * l.sy;
        out.push(one(l.x + u * c - v * s, l.y + u * s + v * c, down / (nx * ny), 0, 0));
      }
      return out;
    }
    return [one(l.x, l.y, down, l.tilt, l.rot)];
  }
  blocked(x1, y1, z1, x2, y2, z2) {
    const g = this.seg, dx = x2 - x1, dy = y2 - y1;
    next: for (let i = 0; i < g.length; i += 4) {
      const ex = g[i + 2] - g[i], ey = g[i + 3] - g[i + 1], den = dx * ey - dy * ex;
      if (den > -1e-12 && den < 1e-12) continue;
      const qx = g[i] - x1, qy = g[i + 1] - y1, t = (qx * ey - qy * ex) / den;
      if (t <= 1e-6 || t >= 1 - 1e-6) continue;
      const u = (qx * dy - qy * dx) / den;
      if (u < 0 || u > 1) continue;
      const px = x1 + dx * t, py = y1 + dy * t, h = z1 + (z2 - z1) * t;
      for (const d of this.doors) {
        if (h > d.h) continue;
        const ox = px - d.x, oy = py - d.y;
        if (Math.abs(ox * d.c + oy * d.s) <= d.w && Math.abs(oy * d.c - ox * d.s) <= .35) continue next;
      }
      return true;
    }
    return false;
  }
  /* Steht ein Block zwischen Leuchte und Punkt? Der Strahl fällt, sein tiefster Punkt im Block liegt also beim Austritt */
  shadow(x1, y1, z1, x2, y2, z2) {
    const dx = x2 - x1, dy = y2 - y1;
    next: for (const k of this.blocks) {
      if (z2 >= k.h && z1 >= k.h) continue;
      if (Math.max(x1, x2) < k.b.x0 || Math.min(x1, x2) > k.b.x1 || Math.max(y1, y2) < k.b.y0 || Math.min(y1, y2) > k.b.y1) continue;
      let t0 = 0, t1 = 1;
      for (const [ax, ay, nx, ny] of k.e) {
        const den = dx * nx + dy * ny, a = (x1 - ax) * nx + (y1 - ay) * ny;
        if (Math.abs(den) < 1e-12) { if (a < 0) continue next; continue; }
        const t = -a / den;
        if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
        if (t0 >= t1 - 1e-6) continue next;
      }
      if (Math.min(z1 + (z2 - z1) * t0, z1 + (z2 - z1) * t1) < k.h - 1e-6) return true;
    }
    return false;
  }
  /* Direkte Beleuchtungsstärke einer Leuchte bei voller Helligkeit auf dem Raster G */
  contrib(l, G, fast) {
    const src = this.sources(l, fast, 1), plane = this.S.set.plane;
    const info = src.map(s => { const i = this.roomNear(s.x, s.y); return { i, q: this.rooms[i] }; });
    let X0 = G.nx, Y0 = G.ny, X1 = -1, Y1 = -1;
    const box = info.map(({ q }) => {
      let b = [0, 0, G.nx - 1, G.ny - 1];
      if (q && !q.open) b = [Math.max(0, Math.floor((q.b.x0 - G.x0) / G.c)), Math.max(0, Math.floor((q.b.y0 - G.y0) / G.c)), Math.min(G.nx - 1, Math.ceil((q.b.x1 - G.x0) / G.c)), Math.min(G.ny - 1, Math.ceil((q.b.y1 - G.y0) / G.c))];
      X0 = Math.min(X0, b[0]); Y0 = Math.min(Y0, b[1]); X1 = Math.max(X1, b[2]); Y1 = Math.max(Y1, b[3]);
      return b;
    });
    const w = Math.max(0, X1 - X0 + 1), h = Math.max(0, Y1 - Y0 + 1), a = new Float32Array(w * h);
    src.forEach((s, k) => {
      if (s.z - plane < .02 || s.lm <= 0) return;
      const { n, I0 } = beam(s.ang, s.lm), { i: ri, q } = info[k], st = Math.sin(s.tilt * RAD);
      const ax = st * Math.cos(s.rot * RAD), ay = st * Math.sin(s.rot * RAD), az = Math.cos(s.tilt * RAD);
      const closed = !!q && !q.open, simple = !!q && q.convex && !q.split, b = box[k], noWalls = !this.seg.length, noBlocks = !this.blocks.length;
      for (let j = b[1]; j <= b[3]; j++) {
        const y = G.y0 + (j + .5) * G.c, dy = y - s.y;
        for (let i = b[0]; i <= b[2]; i++) {
          const cr = G.room[j * G.nx + i];
          if (closed && cr !== ri) continue;
          const hc = G.h[j * G.nx + i], dh = s.z - hc;
          if (dh < .02) continue;
          const x = G.x0 + (i + .5) * G.c, dx = x - s.x, d2 = dx * dx + dy * dy + dh * dh, d = Math.sqrt(d2);
          const cos = (dx * ax + dy * ay + dh * az) / d;
          if (cos <= 0) continue;
          const E = I0 * Math.pow(cos, n) * dh / (d2 * d);
          if (E < .01) continue;
          if (!noWalls && !(simple && cr === ri) && this.blocked(s.x, s.y, s.z, x, y, hc)) continue;
          if (!noBlocks && this.shadow(s.x, s.y, s.z, x, y, hc)) continue;
          a[(j - Y0) * w + i - X0] += E;
        }
      }
    });
    return { X0, Y0, w, h, a };
  }
}
/* Reflexionsanteil je Raum nach dem Modell der Ulbricht-Kugel: E = Φ·ρ / (A·(1−ρ)) */
const indirectLux = (flux, area, perim, h, rho) => flux * rho / ((2 * area + perim * h) * (1 - rho));

function makeGrid(scene, b, coarse = 1) {
  const c = coarse * Math.max(.04, Math.ceil(Math.sqrt((b.x1 - b.x0) * (b.y1 - b.y0) / 220000) * 100) / 100);
  const x0 = Math.floor(b.x0 / c) * c, y0 = Math.floor(b.y0 / c) * c;
  const nx = Math.max(1, Math.ceil((b.x1 - x0) / c)), ny = Math.max(1, Math.ceil((b.y1 - y0) / c));
  const room = new Int16Array(nx * ny).fill(-1), h = new Float32Array(nx * ny).fill(scene.S.set.plane), blk = new Int16Array(nx * ny).fill(-1);
  if (scene.rooms.length) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) room[j * nx + i] = scene.roomAt(x0 + (i + .5) * c, y0 + (j + .5) * c);
  scene.blocks.forEach((k, n) => { // Oberseite der Blöcke, der höchste gewinnt
    for (let j = Math.max(0, Math.floor((k.b.y0 - y0) / c)); j < Math.min(ny, Math.ceil((k.b.y1 - y0) / c)); j++)
      for (let i = Math.max(0, Math.floor((k.b.x0 - x0) / c)); i < Math.min(nx, Math.ceil((k.b.x1 - x0) / c)); i++) {
        const q = j * nx + i;
        if ((blk[q] < 0 || k.h > scene.blocks[blk[q]].h) && inPoly(x0 + (i + .5) * c, y0 + (j + .5) * c, k.p)) { blk[q] = n; h[q] = Math.max(scene.S.set.plane, k.h); }
      }
  });
  const G = { c, x0, y0, nx, ny, room, h, blk, zone: room, zones: scene.rooms.map(q => ({ area: q.area, perim: q.perim })) };
  if (!scene.rooms.length && scene.S.walls.length) findZones(scene, G);
  return G;
}

/* Ohne gezeichnete Räume: von Wänden umschlossene Flächen suchen. Offene Wandenden bis 2,5 m Abstand gelten als verbunden. */
function findZones(scene, G) {
  const W = scene.S.walls, { nx, ny, c } = G, N = nx * ny, bar = new Uint8Array(N), zone = new Int16Array(N).fill(-1), segs = W.map(w => [w.a, w.b]);
  let ends = W.flatMap((w, i) => [w.a, w.b].map(p => ({ p, i }))).filter(e => !W.some((w, i) => i !== e.i && segNearest(e.p[0], e.p[1], w.a, w.b).d < .1));
  const pairs = [];
  ends.forEach((a, i) => ends.forEach((b, j) => { const d = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]); if (j > i && a.i !== b.i && d < 2.5) pairs.push([d, a, b]); }));
  const used = new Set();
  pairs.sort((a, b) => a[0] - b[0]).forEach(([, a, b]) => { if (used.has(a) || used.has(b)) return; used.add(a).add(b); segs.push([a.p, b.p]); });
  for (const [a, b] of segs) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / c * 3));
    for (let k = 0; k <= n; k++) { const i = Math.floor((a[0] + (b[0] - a[0]) * k / n - G.x0) / c), j = Math.floor((a[1] + (b[1] - a[1]) * k / n - G.y0) / c); if (i >= 0 && j >= 0 && i < nx && j < ny) bar[j * nx + i] = 1; }
  }
  const solid = new Uint8Array(N); // Fläche breiter Wände gehört nicht zum Raum
  for (const w of W) if (w.t) {
    const b = bbox(wallRect(w));
    for (let j = Math.max(0, Math.floor((b.y0 - G.y0) / c)); j < Math.min(ny, Math.ceil((b.y1 - G.y0) / c)); j++) for (let i = Math.max(0, Math.floor((b.x0 - G.x0) / c)); i < Math.min(nx, Math.ceil((b.x1 - G.x0) / c)); i++)
      if (segNearest(G.x0 + (i + .5) * c, G.y0 + (j + .5) * c, w.a, w.b).d < w.t / 2) solid[j * nx + i] = bar[j * nx + i] = 1;
  }
  const seen = new Uint8Array(N), fill = start => {
    const st = [start], cells = []; let edge = false, sides = 0; seen[start] = 1;
    while (st.length) {
      const q = st.pop(), i = q % nx, j = (q - i) / nx; cells.push(q);
      if (!i || !j || i === nx - 1 || j === ny - 1) edge = true;
      for (const r of [i ? q - 1 : -1, i < nx - 1 ? q + 1 : -1, j ? q - nx : -1, j < ny - 1 ? q + nx : -1]) { if (r < 0) continue; if (bar[r]) sides++; else if (!seen[r]) { seen[r] = 1; st.push(r); } }
    }
    return { cells, edge, sides };
  };
  const zones = [];
  for (let q = 0; q < N; q++) if (!seen[q] && !bar[q]) {
    const f = fill(q), area = f.cells.length * c * c;
    if (f.edge || area < 1) continue; // außen oder nur ein Wandhohlraum
    f.cells.forEach(k => { zone[k] = zones.length; }); zones.push({ area, perim: f.sides * c });
  }
  for (let q = 0; q < N; q++) if (bar[q] && !solid[q]) for (const r of [q - 1, q + 1, q - nx, q + nx]) if (r >= 0 && r < N && !bar[r] && zone[r] >= 0) { zone[q] = zone[r]; break; }
  G.zone = zone; G.zones = zones;
}

/* Umriss des Lichtkegels (50-%-Grenze) auf der Messebene */
function coneOutline(s, plane) {
  const dh = s.z - plane;
  if (dh < .02 || s.ang >= 150) return null;
  const a = s.ang / 2 * RAD, t = s.tilt * RAD, r = s.rot * RAD, cr = Math.cos(r), sr = Math.sin(r), pts = [];
  let open = false, wide = 0;
  for (let i = 0; i < 72; i++) {
    const f = i / 72 * 2 * Math.PI, sa = Math.sin(a), ca = Math.cos(a);
    const u = ca * Math.sin(t) + sa * Math.cos(f) * Math.cos(t), v = sa * Math.sin(f);
    let z = ca * Math.cos(t) - sa * Math.cos(f) * Math.sin(t);
    if (z < .06) { z = .06; open = true; }
    const U = u / z * dh, V = v / z * dh;
    wide = Math.max(wide, Math.abs(V) * 2);
    pts.push([s.x + U * cr - V * sr, s.y + U * sr + V * cr]);
  }
  const long = dh * (Math.tan(t + a) - Math.tan(t - a));
  return { pts, open, wide, long, aim: [s.x + dh * Math.tan(t) * cr, s.y + dh * Math.tan(t) * sr] };
}
