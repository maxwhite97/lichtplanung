/* ===== Direktes Licht auf senkrechten Flächen (Wände, Stirnseiten, Türlaibungen, Blockseiten) =====
   Jede Fläche hat ein eigenes Messraster. Alle Raster liegen nebeneinander in einem gemeinsamen Bild (Atlas) für die Grafikkarte.
   Das Modell hängt am Raster G und wird mit ihm verworfen, die Beiträge je Leuchte liegen im Zwischenspeicher von recalc(). */
function wallModel() {
  if (G.w3) return G.w3;
  const list = [], faces = [];
  S.rooms.forEach((r, ri) => r.pts.forEach((a, i) => list.push({ a, b: r.pts[(i + 1) % r.pts.length], t: .07, h: r.h, ea: true, eb: true, ri })));
  S.walls.forEach(w => list.push({ a: w.a, b: w.b, t: w.t || .07, h: S.rooms.length ? scene.ceiling((w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2) : S.set.h, ea: endsAt(w.a, new Set([w.id])).length > 0, eb: endsAt(w.b, new Set([w.id])).length > 0, ri: -1 }));
  const walls = list.map(w => ({ ...w, L: Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) })).filter(w => w.L >= .01);
  const sides = S.blocks.map(b => { const p = blockPoly(b); return { p, h: b.h, sg: Math.sign(polyArea(p)) || 1 }; });
  const area = walls.reduce((s, w) => s + 2 * w.L * w.h, 0) + sides.reduce((s, b) => s + perimeter(b.p) * b.h, 0), step = Math.max(.07, Math.sqrt(area / 60000));
  const inDoor = (x, y) => scene.doors.some(d => Math.abs((x - d.x) * d.c + (y - d.y) * d.s) <= d.w && Math.abs((y - d.y) * d.c - (x - d.x) * d.s) <= .35);
  const buried = (x, y, self) => walls.some(w => w !== self && segNearest(x, y, w.a, w.b).d < w.t / 2 - .002) && !inDoor(x, y);
  /* Fläche von a nach b mit Normale (nx, ny). holes: Türöffnungen [von, bis, Höhe] entlang der Fläche */
  const face = (a, b, nx, ny, h, self, holes = []) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .015 || h < .02) return null;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, w = clamp(Math.ceil(L / step) + 1, 2, 1024), n = clamp(Math.ceil(h / step) + 1, 2, 256);
    const f = { a, ux, uy, nx, ny, L, h, w, n, x: new Float64Array(w), y: new Float64Array(w), z: new Float64Array(n), ok: new Uint8Array(w), from: new Int32Array(w), q: new Int32Array(w), wt: new Float32Array(w * n) };
    for (let j = 0; j < n; j++) f.z[j] = clamp(h * j / (n - 1), .01, h - .01);
    for (let i = 0; i < w; i++) {
      const s = clamp(L * i / (w - 1), Math.min(.01, L / 4), L - Math.min(.01, L / 4)), x = f.x[i] = a[0] + ux * s + nx * .01, y = f.y[i] = a[1] + uy * s + ny * .01;
      f.ok[i] = buried(x, y, self) ? 0 : 1; const q = f.q[i] = cellAt(x + nx * .09, y + ny * .09), zone = q < 0 ? -1 : G.zone[q];
      // Fläche je Messpunkt für die Lichtbilanz. Gemeinsame Kanten zweier Räume zählen nur auf der eigenen Raumseite
      if (f.ok[i] && zone >= 0 && (!self || self.ri < 0 || self.ri === zone)) for (let j = 0; j < n; j++) if (!holes.some(o => s > o[0] && s < o[1] && f.z[j] < o[2]) && f.z[j] >= scene.S.set.plane) f.wt[j * w + i] = L / (w - 1) * h / (n - 1) * (i && i < w - 1 ? 1 : .5) * (j && j < n - 1 ? 1 : .5);
    }
    if (!f.ok.includes(1)) return null; // vollständig in einer anderen Wand
    for (let i = 0; i < w; i++) for (let d = 0; d < w; d++) { if (f.ok[i - d]) { f.from[i] = i - d; break; } if (f.ok[i + d]) { f.from[i] = i + d; break; } }
    faces.push(f); return f;
  };
  for (const w of walls) {
    const ux = (w.b[0] - w.a[0]) / w.L, uy = (w.b[1] - w.a[1]) / w.L, t = w.t / 2, at = (s, o) => [w.a[0] + ux * s - uy * o, w.a[1] + uy * s + ux * o];
    const s0 = w.ea ? -t : 0, s1 = w.L + (w.eb ? t : 0); w.ux = ux; w.uy = uy;
    const holes = S.doors.map(d => ({ d, n: segNearest(d.x, d.y, w.a, w.b) })).filter(q => q.n.d < t + .08).map(q => [q.n.t * w.L - q.d.w / 2, q.n.t * w.L + q.d.w / 2, q.d.h]).sort((a, b) => a[0] - b[0]);
    const F = face(at(s0, t), at(s1, t), -uy, ux, w.h, w, holes.map(o => [o[0] - s0, o[1] - s0, o[2]])), B = face(at(s1, -t), at(s0, -t), uy, -ux, w.h, w, holes.map(o => [s1 - o[1], s1 - o[0], o[2]]));
    // Stirnseite, die durch eine Außenwand nach außen stößt, bekommt kein eigenes Raster
    const out = s => { const q = cellAt(...at(s, 0)); return G.zones.length > 0 && (q < 0 || G.zone[q] < 0); };
    w.parts = []; const put = (a, b, z0, z1) => {
      if (b - a < .005 || z1 <= z0) return;
      w.parts.push({ poly: wallRect({ a: at(a, 0), b: at(b, 0), t: w.t }), z0, z1, f: [F, z0 || (w.eb && b === s1 && out(b + .1)) ? null : face(at(b, t), at(b, -t), ux, uy, w.h, w), B, z0 || (w.ea && a === s0 && out(a - .1)) ? null : face(at(a, -t), at(a, t), -ux, -uy, w.h, w)] });
    };
    let s = s0; for (const [a, b, h] of holes) { put(s, a, 0, w.h); put(Math.max(a, s), Math.min(b, s1), h, w.h); s = Math.max(s, b); }
    put(s, s1, 0, w.h);
  }
  const blocks = sides.map(({ p, h, sg }) => p.map((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return face(a, b, (b[1] - a[1]) / L * sg, -(b[0] - a[0]) / L * sg, h, null); }));
  // Raster zeilenweise in den Atlas legen, hohe zuerst
  const W = 2048; let X = 0, Y = 0, row = 0;
  [...faces].sort((a, b) => b.n - a.n).forEach(f => { if (X + f.w > W) { X = 0; Y += row; row = 0; } f.X = X; f.Y = Y; X += f.w; row = Math.max(row, f.n); });
  let size = 0; faces.forEach(f => { f.o = size; size += f.w * f.n; });
  return G.w3 = { walls, blocks, faces, size, W, H: Math.max(1, Y + row) };
}
const faceUv = (f, p) => [(f.X + .5 + clamp(((p[0] - f.a[0]) * f.ux + (p[1] - f.a[1]) * f.uy) / f.L, 0, 1) * (f.w - 1)) / G.w3.W, (f.Y + .5 + clamp(p[2] / f.h, 0, 1) * (f.n - 1)) / G.w3.H];

/* Direkte Beleuchtungsstärke einer Leuchte bei voller Helligkeit auf allen senkrechten Flächen */
function wallContrib(l, fast) {
  const M = wallModel(), out = new Float32Array(M.size), src = l.up < 1 ? scene.sources(l, fast, 1).map(s => ({ ...s, dir: 1 })) : [];
  if (l.up > 0) src.push(...scene.sources({ ...l, up: 1 - l.up }, fast, 1).map(s => ({ ...s, tilt: 0, dir: -1 }))); // Anteil nach oben
  const doors = scene.doors.length > 0, blocks = scene.blocks.length > 0;
  for (const s of src) {
    if (s.lm <= 0) continue;
    if (l.kind === 'wall') { s.x += Math.cos(l.rot * RAD) * .08; s.y += Math.sin(l.rot * RAD) * .08; } // Lichtaustritt vor der Wand
    const { n, I0 } = beam(s.ang, s.lm), st = Math.sin(s.tilt * RAD), ax = st * Math.cos(s.rot * RAD), ay = st * Math.sin(s.rot * RAD), az = Math.cos(s.tilt * RAD) * s.dir;
    for (const f of M.faces) {
      const D = (s.x - f.a[0]) * f.nx + (s.y - f.a[1]) * f.ny - .01; if (D <= 1e-4) continue; // Leuchte liegt hinter der Fläche
      for (let i = 0; i < f.w; i++) {
        if (!f.ok[i]) continue;
        const x = f.x[i], y = f.y[i], dx = x - s.x, dy = y - s.y, r2 = dx * dx + dy * dy; let way = -1; // -1 ungeprüft, 0 frei, 1 verdeckt, 2 je nach Höhe (Tür)
        for (let j = 0; j < f.n; j++) {
          const z = f.z[j], dh = s.z - z, d2 = Math.max(.0025, r2 + dh * dh), d = Math.sqrt(d2), cos = (dx * ax + dy * ay + dh * az) / d; if (cos <= 0) continue;
          const e = I0 * Math.pow(cos, n) * D / (d2 * d); if (e < .02) continue;
          if (way < 0) way = !scene.blocked(s.x, s.y, 1e4, x, y, 1e4) ? 0 : doors ? 2 : 1;
          if (way === 1) break;
          if (way === 2 && scene.blocked(s.x, s.y, s.z, x, y, z)) continue;
          if (blocks && scene.shadow(s.x, s.y, s.z, x, y, z)) continue;
          out[f.o + j * f.w + i] += e;
        }
      }
    }
  }
  return out;
}
/* Beitrag einer Leuchte zur Summe W = [E, r, g, b] addieren. Ergebnis: Lichtstrom in Lumen, der auf den Flächen landet */
function addWall(W, a, lv, rgb, zi) {
  let land = 0;
  for (const f of G.w3.faces) for (let i = 0; i < f.w; i++) {
    if (zi >= 0 && (f.q[i] < 0 || G.zone[f.q[i]] < 0)) continue; // Licht von innen endet an der Außenwand
    for (let j = 0, k = i; j < f.n; j++, k += f.w) { const e = a[f.o + k] * lv; if (!e) continue; land += e * f.wt[k]; W[0][f.o + k] += e; W[1][f.o + k] += e * rgb[0]; W[2][f.o + k] += e * rgb[1]; W[3][f.o + k] += e * rgb[2]; }
  }
  return land;
}
/* Von den Wänden zurückgeworfenes Licht startet im Streulicht dort, wo es auftrifft */
function wallSources(W, src, { k, cx, id, P }) {
  for (const f of G.w3.faces) for (let i = 0; i < f.w; i++) {
    const q = f.q[i], z = q < 0 ? -1 : G.zone[q]; if (z < 0) continue; const v = [0, 0, 0, 0];
    for (let j = 0, o = i; j < f.n; j++, o += f.w) if (f.wt[o]) for (let t = 0; t < 4; t++) v[t] += W[t][f.o + o] * f.wt[o];
    if (!v[0]) continue; const c = q % G.nx; let g = id[Math.floor((q - c) / G.nx / k) * cx + Math.floor(c / k)];
    if (g < 0 || P[g].z !== z) { let bd = Infinity; P.forEach((p, m) => { const d = Math.hypot(p.x - f.x[i], p.y - f.y[i]) + (p.z === z ? 0 : 1e3); if (d < bd) { bd = d; g = m; } }); }
    for (let t = 0; t < 4; t++) src[t][g] += v[t];
  }
}
let wallPix = null;
function paintWalls(e0) { // direktes Licht + Streulicht + Umgebungslicht als Farbe in den Atlas
  const M = G.w3, d = new Uint8Array(M.W * M.H * 4), W = R.wall, A = R.amb;
  for (const f of M.faces) for (let i = 0; i < f.w; i++) {
    const c = f.from[i], q = f.q[c], am = A.map(v => q < 0 ? 0 : v[q]);
    for (let j = 0; j < f.n; j++) {
      const k = f.o + j * f.w + c, e = W[0][k] + am[0] + e0, v = e > 0 ? 255 * tone3(e) / e : 0, o = ((f.Y + j) * M.W + f.X + i) * 4;
      for (let t = 0; t < 3; t++) d[o + t] = Math.min(255, (W[t + 1][k] + am[t + 1] + e0 * NIGHT3[t]) * v); d[o + 3] = 255;
    }
  }
  wallPix = { d, W: M.W, H: M.H };
}
