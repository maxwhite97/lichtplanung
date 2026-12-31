/* ===== Hilfen ===== */
const $ = s => document.querySelector(s);
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) {
    if (k === 'class') e.className = props[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
    else if (k in e) e[k] = props[k]; else e.setAttribute(k, props[k]);
  }
  e.append(...kids.flat().filter(x => x != null));
  return e;
}
const uid = () => Math.random().toString(36).slice(2, 9);
const num = s => { const v = parseFloat(String(s).trim().replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
const fmt = (v, d = 2) => v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const fm = v => fmt(v) + ' m';
const short = v => v.toLocaleString('de-DE', { maximumFractionDigits: 3, useGrouping: false });
const clone = o => JSON.parse(JSON.stringify(o));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let toastT;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3800); }

/* ===== Leuchten-Bibliothek ===== */
const BASE = { ang: 36, lm: 500, w: 6, cct: 2700, dim: 100, mount: 'ceil', drop: 0, z: 1.5, tilt: 0, rot: 0, up: 0, on: true, grp: null };
const LIB = [
  ['Deckenspots', [
    { lib: 'spot15', name: 'Einbauspot 15°', kind: 'spot', ang: 15, lm: 450 },
    { lib: 'spot24', name: 'Einbauspot 24°', kind: 'spot', ang: 24, lm: 450 },
    { lib: 'spot36', name: 'Einbauspot 36°', kind: 'spot', ang: 36, lm: 500 },
    { lib: 'spot60', name: 'Einbauspot 60°', kind: 'spot', ang: 60, lm: 600, w: 7 },
    { lib: 'down90', name: 'Downlight 90°', kind: 'spot', ang: 90, lm: 900, w: 10 },
    { lib: 'auf36', name: 'Aufbauspot 36°', kind: 'spot', box: true, ang: 36, lm: 600, w: 7, drop: .12 },
    { lib: 'dreh36', name: 'Schwenkspot 36°', kind: 'spot', ang: 36, lm: 500, tilt: 25 }]],
  ['Pendel- und Deckenleuchten', [
    { lib: 'pendel60', name: 'Pendelleuchte 60°', kind: 'round', sx: .25, ang: 60, lm: 800, w: 9, drop: 1 },
    { lib: 'pendel110', name: 'Pendelschirm 110°', kind: 'round', sx: .45, ang: 110, lm: 1000, w: 11, drop: 1, up: .15 },
    { lib: 'kugel', name: 'Kugelpendel, rundum', kind: 'round', sx: .3, ang: 180, lm: 1000, w: 11, drop: .8, up: .5 },
    { lib: 'decke', name: 'Deckenleuchte rund', kind: 'round', sx: .4, ang: 120, lm: 2000, w: 22, drop: .08 },
    { lib: 'panel62', name: 'Panel 62 × 62 cm', kind: 'area', sx: .62, sy: .62, ang: 110, lm: 3600, w: 34, cct: 4000 },
    { lib: 'panel120', name: 'Panel 120 × 30 cm', kind: 'area', sx: 1.2, sy: .3, ang: 110, lm: 3800, w: 36, cct: 4000 }]],
  ['LED-Streifen und Schienen', [
    { lib: 'led', name: 'LED-Streifen', kind: 'line', ang: 120, lm: 1000, w: 10 },
    { lib: 'ledhell', name: 'LED-Lichtlinie, hell', kind: 'line', ang: 110, lm: 2000, w: 20, cct: 3000 },
    { lib: 'schiene', name: 'Stromschiene, 3 Strahler', kind: 'track', ang: 36, lm: 700, w: 8, drop: .15, heads: [{ tilt: 0, rot: 90 }, { tilt: 0, rot: 90 }, { tilt: 0, rot: 90 }] }]],
  ['LED-Röhren', [
    { lib: 'roehre60', name: 'LED-Röhre 60 cm', kind: 'area', tube: 1, sx: .6, sy: .03, ang: 150, lm: 900, w: 8, cct: 4000, drop: .08 },
    { lib: 'roehre120', name: 'LED-Röhre 120 cm', kind: 'area', tube: 1, sx: 1.2, sy: .03, ang: 150, lm: 1800, w: 15, cct: 4000, drop: .08 },
    { lib: 'roehre150', name: 'LED-Röhre 150 cm', kind: 'area', tube: 1, sx: 1.5, sy: .03, ang: 150, lm: 2400, w: 20, cct: 4000, drop: .08 },
    { lib: 'roehre2', name: 'Doppelröhre 150 cm', kind: 'area', tube: 2, sx: 1.5, sy: .1, ang: 150, lm: 4800, w: 40, cct: 4000, drop: .08 }]],
  ['Wand- und Stehleuchten', [
    { lib: 'wandud', name: 'Wandleuchte auf/ab', kind: 'wall', ang: 60, lm: 700, w: 8, mount: 'abs', z: 1.8, up: .5 },
    { lib: 'wand', name: 'Wandleuchte nach unten', kind: 'wall', ang: 90, lm: 500, w: 6, mount: 'abs', z: 1.8 },
    { lib: 'fluter', name: 'Deckenfluter', kind: 'stand', ang: 120, lm: 2500, w: 25, mount: 'abs', z: 1.8, up: .95 },
    { lib: 'steh', name: 'Stehleuchte mit Schirm', kind: 'stand', ang: 110, lm: 1000, w: 11, mount: 'abs', z: 1.5, up: .4 },
    { lib: 'tisch', name: 'Tischleuchte', kind: 'stand', ang: 110, lm: 500, w: 6, mount: 'abs', z: 1.2, up: .3 }]]
];
const LIBMAP = Object.fromEntries(LIB.flatMap(g => g[1]).map(i => [i.lib, i]));
function makeLight(lib, x, y) {
  const l = { ...BASE, ...clone(LIBMAP[lib]), id: uid(), x, y };
  if (isLine(l)) { delete l.x; delete l.y; }
  return l;
}
const tubeEnds = l => [-1, 1].map(s => [l.x + s * l.sx / 2 * Math.cos(l.rot * RAD), l.y + s * l.sx / 2 * Math.sin(l.rot * RAD)]);
const USES = { wohnen: ['Wohnzimmer', 150], ess: ['Esszimmer', 200], kueche: ['Küche', 300], bad: ['Bad', 200], schlaf: ['Schlafzimmer', 100], kind: ['Kinderzimmer', 200], flur: ['Flur, Treppe', 100], buero: ['Arbeitszimmer, Büro', 500], werk: ['Werkstatt, Hobbyraum', 300], neben: ['Abstellraum, Keller', 100] };

const goalOf = r => r.goal ?? (USES[r.use] || USES.wohnen)[1];
/* Blöcke: goal = Richtwert auf der Oberseite in Lux, 0 = nicht bewerten */
const BLOCKS = {
  insel: { name: 'Kücheninsel', w: 2, d: 1, h: .92, goal: 500 },
  tisch: { name: 'Esstisch', w: 1.8, d: .9, h: .75, goal: 300 },
  rund: { name: 'Runder Tisch', w: 1.2, d: 1.2, h: .75, goal: 300, round: true },
  couch: { name: 'Couchtisch', w: 1.1, d: .6, h: .45, goal: 150 },
  schrank: { name: 'Schrank', w: 1.2, d: .6, h: 2, goal: 0 },
  frei: { name: 'Block', w: 1, d: 1, h: 1, goal: 0 },
  treppe: { name: 'Treppe', stair: 'gerade', lw: .9, goal: 100 },
  treppel: { name: 'L-Treppe', stair: 'l', lw: .9, goal: 100 },
  treppeu: { name: 'U-Treppe', stair: 'u', lw: .9, goal: 100 },
  wendel: { name: 'Wendeltreppe', stair: 'wendel', round: true, lw: .9, goal: 100 }
};

/* ===== Zustand ===== */
const blank = () => ({ v: 1, name: 'Mein Projekt', set: { h: 2.5, plane: 0, mf: 1, snap: .05, ambient: .2, bright: 1, refl: true, showO: true, smooth: false, use: 'wohnen', goal: null, lo: 50, hi: 250, cut3: 100, plan3: true, amb3: .05, ceil3: 'glass' }, bg: null, rooms: [], walls: [], doors: [], lights: [], groups: [], switches: [], blocks: [] });
const KINDS = ['rooms', 'walls', 'doors', 'blocks', 'lights', 'switches'];
let S = blank();
const imgs = {}; // Bilddaten getrennt vom Zustand, damit der Verlauf klein bleibt: id -> {url, img}
let mode = 'kegel', tool = 'sel', placing = null, sel = [], V = { x: 0, y: 0, k: 80 };
let hist = [], hi = -1, draft = null, drag = null, mouse = null, guides = [], space = false, started = false, picking = true; // picking: Startfenster ist offen

const byId = (kind, id) => S[kind].find(o => o.id === id);
const selObjs = kind => sel.filter(s => s.kind === kind).map(s => byId(kind, s.id)).filter(Boolean);
const isSel = o => sel.some(s => s.id === o.id);

/* ===== Gruppen, Schalter, Dimmer ===== */
const members = g => S.lights.filter(l => l.grp === g.id);
const targetsOf = sw => sw.targets.map(id => byId('groups', id) || byId('lights', id)).filter(Boolean);
const lampsOf = t => t.kind ? [t] : members(t); // Gruppen haben kein kind
const isOn = t => lampsOf(t).some(l => l.on);
const setOn = (t, v) => lampsOf(t).forEach(l => { l.on = v; });
const swOn = sw => targetsOf(sw).some(isOn);
function setDim(sw, v) { const T = targetsOf(sw); T.forEach(q => { q.dim = v; }); if (v > 0 && !T.some(isOn)) T.forEach(q => setOn(q, true)); }
function toggleSw(sw) {
  const T = targetsOf(sw); if (!T.length) { toast('Noch nichts zugewiesen. Wähle rechts eine Gruppe oder Leuchte aus.'); return; }
  const v = !T.some(isOn); T.forEach(q => setOn(q, v));
}
const selLights = L => { sel = L.map(l => ({ kind: 'lights', id: l.id })); refresh(); };
const selGroup = () => { const L = selObjs('lights'), g = L.length && L[0].grp && byId('groups', L[0].grp); return g && L.length > 0 && L.every(l => l.grp === g.id) && members(g).length === L.length ? g : null; };
function makeGroup(L, name) {
  const g = { id: uid(), name: name || 'Gruppe ' + (S.groups.length + 1), dim: 100 }; S.groups.push(g);
  L.forEach(l => { l.grp = g.id; }); commit(); toast(`Gruppe „${g.name}“ mit ${L.length} Leuchten erstellt.`);
}
function prune() { // leere Gruppen und verwaiste Zuweisungen entfernen
  S.groups = S.groups.filter(g => members(g).length);
  S.lights.forEach(l => { if (l.grp && !byId('groups', l.grp)) l.grp = null; });
  S.switches.forEach(s => { s.targets = s.targets.filter(id => byId('groups', id) || byId('lights', id)); });
}

function commit() {
  prune();
  const j = JSON.stringify(S);
  if (hist[hi] !== j) { hist.length = hi + 1; hist.push(j); if (hist.length > 100) hist.shift(); hi = hist.length - 1; autosave(); }
  refresh();
}
function stepHist(d) {
  if (hi + d < 0 || hi + d >= hist.length) return;
  hi += d; S = JSON.parse(hist[hi]); draft = null;
  sel = sel.filter(s => byId(s.kind, s.id)); autosave(); refresh();
}
function resetHist() { hist = [JSON.stringify(S)]; hi = 0; sel = []; draft = null; }
const isEmpty = (q = S) => !q.bg && !['rooms', 'walls', 'lights', 'blocks'].some(k => q[k] && q[k].length);

/* ===== Automatisches Sichern (IndexedDB) ===== */
let db = null, saveT;
const dbReady = new Promise(res => {
  try {
    const r = indexedDB.open('lichtplanung', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('s');
    r.onsuccess = () => { db = r.result; res(); }; r.onerror = () => res();
  } catch { res(); }
});
const usedImgs = () => S.bg && imgs[S.bg.img] ? { [S.bg.img]: imgs[S.bg.img].url } : {};
/* Jedes bearbeitete Projekt hat einen eigenen Platz, damit ein neues Projekt kein anderes überschreibt. 'auto' stammt aus Versionen vor 1.13 */
const EXAMPLE = 'Beispielwohnung', KEEP = 8;
let pid = uid(), dirty = false;
function saveNow() { clearTimeout(saveT); if (db && dirty) try { db.transaction('s', 'readwrite').objectStore('s').put({ S, images: usedImgs(), t: Date.now() }, pid); dirty = false; } catch (e) { console.warn(e); } }
function autosave() { dirty = true; clearTimeout(saveT); saveT = setTimeout(saveNow, 600); }
function leave() { saveNow(); dirty = false; pid = uid(); } // vor jedem Projektwechsel
async function recent() { // zuletzt bearbeitete Projekte, neueste zuerst. Ältere als die letzten KEEP und ältere Beispiele werden entfernt
  await dbReady; if (!db) return []; saveNow();
  return new Promise((ok, no) => {
    const x = db.transaction('s', 'readwrite'), s = x.objectStore('s'), ids = s.getAllKeys(), all = s.getAll(); let out = [];
    all.onsuccess = () => {
      const L = all.result.map((p, i) => ({ id: ids.result[i], p })).filter(r => r.p && r.p.S && !isEmpty(r.p.S)).sort((a, b) => (b.p.t || 0) - (a.p.t || 0)), ex = L.find(r => r.p.S.name === EXAMPLE);
      const seen = new Set(), fresh = r => { const j = JSON.stringify(r.p.S); return !seen.has(j) && seen.add(j); }; // dieselbe Datei mehrmals geöffnet
      out = L.filter(r => (r.p.S.name !== EXAMPLE || r === ex) && fresh(r)).slice(0, KEEP); ids.result.forEach(id => { if (!out.some(r => r.id === id)) s.delete(id); });
    };
    x.oncomplete = () => ok(out); x.onabort = x.onerror = () => no(x.error);
  });
}
addEventListener('pagehide', saveNow);
const loadImg = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Bild nicht lesbar')); i.src = url; });
/* Graustufen-Fassung des Plans mit weißem Papier, damit Planfarben die Farbkarten nicht verfälschen */
function inkImg(o) {
  if (o.ink) return o.ink;
  const c = el('canvas', { width: o.img.naturalWidth, height: o.img.naturalHeight }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(o.img, 0, 0);
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data, h = new Uint32Array(256), lum = i => (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
  for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 200) h[lum(i)]++;
  let paper = 249; for (let i = 248; i > 110; i--) if (h[i] > h[paper]) paper = i;
  let near = 0; for (let i = paper - 3; i <= paper + 3; i++) near += h[i]; if (near < d.length / 16 * .04) paper = 255; // kein getönter Hintergrund
  for (let i = 0; i < d.length; i += 4) { const v = Math.min(255, 60 + lum(i) / paper * 195); d[i] = d[i + 1] = d[i + 2] = v; }
  x.putImageData(im, 0, 0); return o.ink = c;
}
async function loadProject(p) {
  const T = p && p.S, B = blank();
  if (!T || T.v !== 1 || !['rooms', 'walls', 'doors', 'lights'].every(k => Array.isArray(T[k]))) throw new Error('Keine gültige Projektdatei');
  for (const k of ['groups', 'switches', 'blocks']) if (!Array.isArray(T[k])) T[k] = []; // Dateien aus früheren Versionen
  T.set = { ...B.set, ...T.set };
  T.lights = T.lights.map(l => ({ ...BASE, ...l }));
  if (T.bg) {
    const url = (p.images || {})[T.bg.img];
    if (typeof url === 'string' && url.startsWith('data:image/')) imgs[T.bg.img] = { url, img: await loadImg(url) }; else T.bg = null;
  }
  leave(); S = T; resetHist(); started = !isEmpty(); cam.ready = false;
}

/* ===== Berechnung mit Zwischenspeicher je Leuchte ===== */
let scene, G, gKey = '', cache = new Map(), R = null, lightCv = document.createElement('canvas');
function contentBounds(calc) { // calc: nur der Bereich, in dem Licht gerechnet wird, ohne den Rand des hochgeladenen Plans
  const p = [];
  S.rooms.forEach(r => p.push(...r.pts)); S.walls.forEach(w => p.push(w.a, w.b)); S.blocks.forEach(b => p.push(...blockPoly(b))); S.switches.forEach(s => p.push([s.x, s.y]));
  const m = S.rooms.length ? .3 : 3;
  S.lights.forEach(l => (isLine(l) ? l.pts : [[l.x, l.y]]).forEach(q => p.push([q[0] - m, q[1] - m], [q[0] + m, q[1] + m])));
  if (S.bg && !(calc && (S.walls.length || S.rooms.length))) p.push([S.bg.x, S.bg.y], [S.bg.x + S.bg.w * S.bg.mpp, S.bg.y + S.bg.h * S.bg.mpp]);
  return p.length ? bbox(p) : { x0: 0, y0: 0, x1: 8, y1: 6 };
}
/* Licht fällt auch nach draußen: so weit um die Wohnung und um Leuchten im Freien wird gerechnet */
const AROUND = 5;
function lightBounds() {
  const b = contentBounds(true), p = [...(S.doors.length || S.walls.length ? [...S.rooms.flatMap(r => r.pts), ...S.walls.flatMap(w => [w.a, w.b])] : []), ...S.lights.filter(l => !S.rooms.some(r => inPoly(...lightPos(l), r.pts))).flatMap(l => S.walls.length ? [] : isLine(l) ? l.pts : [[l.x, l.y]])];
  b.area = (b.x1 - b.x0) * (b.y1 - b.y0); if (!S.lights.length || !p.length) return b;
  const o = bbox(p); b.x0 = Math.min(b.x0, o.x0 - AROUND); b.y0 = Math.min(b.y0, o.y0 - AROUND); b.x1 = Math.max(b.x1, o.x1 + AROUND); b.y1 = Math.max(b.y1, o.y1 + AROUND); return b;
}
/* Sitzt eine Leuchte genau auf einer Wandlinie, zählt für draußen ein Punkt auf der Raumseite. Sonst schiene sie durch die Wand */
function outFrom(l, x, y) {
  if (l.kind === 'wall') return [x + Math.cos(l.rot * RAD) * .1, y + Math.sin(l.rot * RAD) * .1];
  const on = S.walls.some(w => segNearest(x, y, w.a, w.b).d < .03) || S.rooms.some(r => r.pts.some((a, i) => segNearest(x, y, a, r.pts[(i + 1) % r.pts.length]).d < .03));
  if (on) for (let k = 0; k < 8; k++) { const p = [x + .15 * Math.cos(k * Math.PI / 4), y + .15 * Math.sin(k * Math.PI / 4)], q = cellAt(...p); if (q >= 0 && G.zone[q] >= 0) return p; }
  return [x, y];
}
/* Streulicht, das durch Fenster, Türen und Lücken nach draußen scheint: Die Öffnung leuchtet wie eine matte Fläche, so hell wie das Streulicht im Raum dahinter.
   Je Öffnung ein Schritt, Ergebnis true = fertig. Hängt nur vom Grundriss ab */
function glowStep() {
  const O = G.og || (G.og = { n: 0, list: [], open: [...S.doors.filter(d => !d.shut).map(d => ({ x: d.x, y: d.y, rot: d.rot, w: d.w, z: d.z || 0, h: d.h })), ...(G.gaps || []).map(([a, b]) => ({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, rot: Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, w: Math.hypot(b[0] - a[0], b[1] - a[1]), z: 0, h: S.set.h }))].filter(d => d.w > .15) });
  if (O.n >= O.open.length) return true;
  const d = O.open[O.n++], w = nearWall([d.x, d.y], .1), t = w && w.t || .07, c = Math.cos(d.rot * RAD), s = Math.sin(d.rot * RAD); if (!G.zones.length || winSide(d, t) === null) return false;
  const off = t / 2 + .12, q0 = cellAt(d.x - s * off, d.y + c * off), side = q0 >= 0 && G.zone[q0] >= 0 ? -1 : 1, nx = -s * side, ny = c * side, at = [], g = new Map(); // (nx, ny) zeigt nach draußen
  for (const u of [-.3, 0, .3]) { const q = cellAt(d.x + c * u * d.w - nx * (off + .2), d.y + s * u * d.w - ny * (off + .2)); if (q >= 0 && G.zone[q] >= 0) at.push(q); }
  const m = Math.max(3, Math.min(12, Math.ceil(d.w / .35))), rows = 4, dA = d.w / m * (d.h - d.z) / rows, z = Array.from({ length: rows }, (_, k) => d.z + (k + .5) / rows * (d.h - d.z)), P = Array.from({ length: m }, (_, k) => { const u = ((k + .5) / m - .5) * d.w; return [d.x + c * u + nx * (t / 2 + .02), d.y + s * u + ny * (t / 2 + .02)]; });
  const views = P.map(p => scene.view(p[0], p[1], false)), I = v => clamp(Math.floor((v - G.x0) / G.c), 0, G.nx - 1), J = v => clamp(Math.floor((v - G.y0) / G.c), 0, G.ny - 1), D = AROUND + d.w / 2;
  for (let j = J(d.y - D); j <= J(d.y + D); j++) for (let i = I(d.x - D); i <= I(d.x + D); i++) {
    const q = j * G.nx + i; if (G.zone[q] >= 0) continue; const x = G.x0 + (i + .5) * G.c, y = G.y0 + (j + .5) * G.c; if ((x - d.x) * nx + (y - d.y) * ny < t / 2) continue;
    let e = 0; P.forEach((p, k) => {
      const dx = x - p[0], dy = y - p[1], n = Math.max(.02, dx * nx + dy * ny); let f = 0;
      for (const v of z) { const dh = v - G.h[q]; if (dh > 0) { const r = dx * dx + dy * dy + dh * dh; f += n * dh / (r * r + 1e-3); } }
      if (f * dA > 2e-4 && !scene.blocked(p[0], p[1], 1e4, x, y, 1e4, true, views[k])) e += f * dA / Math.PI;
    });
    if (e > 5e-4) g.set(q, Math.min(.5, e));
  }
  if (at.length) O.list.push({ at, q: Int32Array.from(g.keys()), w: Float32Array.from(g.values()) }); return false;
}
/* Am Rand des gerechneten Bereichs läuft das Bild weich aus */
function edgeFade(q) {
  if (G.zone[q] >= 0) return 1; const i = q % G.nx, j = (q - i) / G.nx, t = Math.min(1, Math.min(i, j, G.nx - 1 - i, G.ny - 1 - j) * G.c / 1.5); return t * t * (3 - 2 * t);
}
/* Reicht ein Block bis zur Decke, hat er keine beleuchtete Oberseite */
const isTall = b => b.h >= scene.ceiling(b.x, b.y) - .05, tallAt = q => q >= 0 && G.sol[q] >= 0 && G.solTall[G.sol[q]];
/* Beiträge einer Leuchte: Boden d, Wände w, Decke u. Jeder wird erst gerechnet, wenn er gebraucht wird */
function lampCalc(M, l, fast, wall, ceil, until) { // until: Zeitgrenze, lange Leuchten werden dann in Teilen gerechnet. Fertig, wenn c.done
  const { name, w, cct, dim, on, grp, ...phys } = l, kk = JSON.stringify(phys); let c = M.get(l.id);
  if (!c || c.k !== kk || (c.fast && !fast)) c = { k: kk, fast: fast && (l.kind === 'line' || l.kind === 'area'), cones: new Map() };
  M.set(l.id, c); c.done = true; if (!(level(l, S) > 0)) return c;
  const n = scene.sources(l, fast, 1).length, late = () => until && performance.now() > until, stop = () => { c.done = false; return c; }, N = until ? 3 : 1e9;
  if (!c.d) { c.d = []; c.nd = 0; }
  while (c.nd < n) { if (late()) return stop(); c.d.push(scene.contrib(l, G, fast, zoneOf(l) >= 0, c.nd, c.nd + N)); c.nd += N; }
  if (wall) { if (!c.w) c.nw = 0; while (c.nw < 2 * n) { if (late()) return stop(); c.w = wallContrib(l, fast, c.nw, c.nw + N, c.w); c.nw += N; } } // 2 n: Anteil nach unten und nach oben
  if (ceil && c.u === undefined) { if (late()) return stop(); c.u = ceilContrib(l, fast); }
  return c;
}
const setTall = () => { G.tall = S.blocks.map(b => !b.stair && isTall(b)); G.solTall = scene.blocks.map(k => k.h >= scene.ceiling((k.b.x0 + k.b.x1) / 2, (k.b.y0 + k.b.y1) / 2) - (k.stair ? .45 : .05)); }; // oberste Stufen liegen schon in der Deckenöffnung
/* Nach einer Änderung am Grundriss erscheint sofort ein grobes Ergebnis. Das genaue entsteht danach in kurzen Schritten,
   zwischen denen das Programm bedienbar bleibt, und ersetzt das grobe, sobald es fertig ist */
let fine = null, sig = '', look = '';
function stepFine() {
  const F = fine; if (!F) return; if (drag) { F.t = setTimeout(stepFine, 80); return; }
  const keep = [scene, G], t0 = performance.now(), in3 = is3(), wall = in3 || S.set.refl; let left = false;
  try {
    scene = F.scene; if (F.G) G = F.G; else { G = F.G = makeGrid(scene, F.b, 1); setTall(); }
    for (const l of S.lights) { if (performance.now() - t0 > 14 || !lampCalc(F.cache, l, false, wall, in3, t0 + 14).done) { left = true; break; } }
    if (!left && wall && !G.b3 && G.zones.length) { if (performance.now() - t0 > 6) left = true; else G.b3 = bounceGrid(false); }
    while (!left && wall && !glowStep()) if (performance.now() - t0 > 14) left = true;
  } finally { [scene, G] = keep; }
  if (left) { F.t = setTimeout(stepFine, 0); return; }
  useFine(); recalc(); derive(); renderLegend(); redraw();
}
function useFine() { ({ scene, G, cache, key: gKey } = fine); fine = null; sig = ''; }
function dropFine() { if (fine) clearTimeout(fine.t); fine = null; }
function recalc(now) { // now: sofort das genaue Ergebnis, für Bilder und Listen
  if (!is3() && (peek || hoverAt)) { peek = null; endHover(); }
  let coarse = drag && drag.geo ? 2.5 : 1, fast = !!drag; const b = lightBounds();
  for (const k of ['x0', 'y0']) b[k] = Math.floor(b[k] - .1); for (const k of ['x1', 'y1']) b[k] = Math.ceil(b[k] + .1);
  const P = is3() && S.set.plane ? { ...S, set: { ...S.set, plane: 0 } } : S; // in 3D liegt die Lichtkarte immer auf dem Boden
  const keyOf = coarse => JSON.stringify([b, coarse, S.rooms.map(r => [r.pts, r.h]), S.walls, S.doors, S.blocks.map(q => [q.x, q.y, q.w, q.d, q.h, q.rot, q.round, q.stair, q.stg, q.lw, q.flip, q.hole]), P.set.plane, S.set.mf, S.set.h]);
  let key = keyOf(coarse);
  if (coarse > 1 || key === gKey) dropFine();
  else if (now || !R || !S.lights.length) { if (fine && fine.key !== key) dropFine(); if (fine && fine.G) { clearTimeout(fine.t); useFine(); } else dropFine(); }
  else {
    if (!fine || fine.key !== key) { dropFine(); fine = { key, b, scene: new Scene(P), G: null, cache: new Map(), t: setTimeout(stepFine, 150) }; }
    coarse = 2.5; fast = true; key = keyOf(coarse);
  }
  if (key !== gKey) { scene = new Scene(P); G = makeGrid(scene, b, coarse); setTall(); gKey = key; cache.clear(); }
  else { scene.S = P; scene.rooms.forEach((q, i) => q.r = S.rooms[i]); }
  // Auswählen, Umbenennen und Ähnliches ändert am Licht nichts
  const s = JSON.stringify([gKey, fast, is3(), peek, S.set.refl, S.set.lo, S.set.hi, S.set.goal, S.set.use, S.lights, S.groups.map(g => [g.id, g.dim]), S.rooms.map(r => [r.rho, r.use, r.goal]), S.blocks.map(q => q.goal)]), k = JSON.stringify([mode, S.set]);
  if (s === sig && R) { if (k !== look) { look = k; paintLight(); } return; }
  sig = s; look = k;
  const N = G.nx * G.ny, E = new Float32Array(N), cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N);
  const next = new Map();
  const stats = G.zones.map(z => ({ area: z.area, flux: 0, watt: 0, n: 0, sum: 0, min: Infinity, max: 0, count: 0 }));
  const refl = is3() || S.set.refl, rest = [], ceil = is3() ? [0, 0, 0, 0].map(() => new Float32Array(ceilModel().pts.length)) : null, wall = is3() || (refl && !fast) ? [0, 0, 0, 0].map(() => new Float32Array(wallModel().size)) : null;
  for (const l of S.lights) {
    let land = 0; const zi = zoneOf(l), lv = level(l, S), c = lampCalc(cache, l, fast, wall, ceil); next.set(l.id, c);
    const [r, g, bl] = cctRgb(l.cct);
    if (lv > 0) for (const { X0, Y0, w: W, h: H, a } of c.d) for (let j = 0; j < H; j++) for (let i = 0, p = j * W, q = (Y0 + j) * G.nx + X0; i < W; i++, p++, q++) {
      const e = a[p] * lv; if (e) { if (zi < 0 || G.zone[q] >= 0) land += e; // was nach draußen fällt, kommt nicht als Streulicht zurück
        E[q] += e; cr[q] += e * r; cg[q] += e * g; cb[q] += e * bl; }
    }
    if (wall && lv > 0) { land += addWall(wall, c.w, lv, [r, g, bl]) / (G.c * G.c); }
    if (ceil && lv > 0) { if (c.u) c.u.forEach((v, p) => { const e = v * lv; if (e) { ceil[0][p] += e; ceil[1][p] += e * r; ceil[2][p] += e * g; ceil[3][p] += e * bl; } }); }
    if (zi >= 0) {
      const f = fluxOf(l) * lv;
      if (refl) { const v = Math.max(0, f * S.set.mf - land * G.c * G.c); rest.push({ p: lightPos(l), z: zi, v: [v, v * r, v * g, v * bl] }); }
      stats[zi].flux += f; stats[zi].watt += wattOf(l); stats[zi].count++;
    }
  }
  cache = next;
  const amb = refl ? bounce3([E, cr, cg, cb], rest, wall, coarse > 1) : null; // örtlich verteiltes Streulicht, auch durch offene Türen
  if (amb && G.zones.length) { while (!glowStep()); for (const { at, q, w } of G.og.list) [E, cr, cg, cb].forEach((F, t) => { const v = at.reduce((s, p) => s + amb[t][p], 0) / at.length; for (let k = 0; k < q.length; k++) F[q[k]] += v * w[k]; }); }
  const top = S.blocks.map(() => ({ n: 0, sum: 0, min: Infinity, max: 0 })), ev = { n: 0, lo: 0, hi: 0 }, lo = S.set.lo / 100, hi = S.set.hi / 100;
  for (let q = 0; q < N; q++) {
    const zi = G.zone[q], bi = G.blk[q];
    const high = tallAt(q); if (high && !S.blocks[bi].stair) { E[q] = cr[q] = cg[q] = cb[q] = 0; continue; }
    if (zi >= 0) {
      if (amb) { E[q] += amb[0][q]; cr[q] += amb[1][q]; cg[q] += amb[2][q]; cb[q] += amb[3][q]; }
      if (high) continue; tally(stats[zi], E[q]);
      const g = goalAt(q); if (g > 0) { ev.n++; if (E[q] < g * lo) ev.lo++; else if (E[q] > g * hi) ev.hi++; }
    }
    if (bi >= 0 && !high) tally(top[bi], E[q]);
  }
  for (const s of [...stats, ...top]) { s.avg = s.n ? s.sum / s.n : 0; if (!s.n) s.min = 0; }
  const far = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; // sichtbar beleuchteter Bereich draußen, für das exportierte Bild
  if (G.zones.length) for (let q = 0; q < N; q++) if (G.zone[q] < 0 && E[q] >= 5) { const i = q % G.nx, x = G.x0 + i * G.c, y = G.y0 + (q - i) / G.nx * G.c; far.x0 = Math.min(far.x0, x); far.x1 = Math.max(far.x1, x); far.y0 = Math.min(far.y0, y); far.y1 = Math.max(far.y1, y); }
  R = { E, cr, cg, cb, stats, top, ev, amb, wall, ceil, far };
  paintLight();
}
function tally(s, e) { s.n++; s.sum += e; if (e < s.min) s.min = e; if (e > s.max) s.max = e; }
const baseGoal = () => goalOf(S.set);
function goalAt(q) { const bi = G.blk[q], zi = G.zone[q]; return bi >= 0 ? tallAt(q) ? 0 : S.blocks[bi].goal : zi < 0 ? 0 : S.rooms.length ? goalOf(S.rooms[zi]) : baseGoal(); }
function zoneOf(l) {
  const p = lightPos(l); if (S.rooms.length) return scene.roomNear(...p);
  const at = (x, y) => { const q = cellAt(x, y); return q < 0 ? -1 : G.zone[q]; }, D = .15;
  if (l.kind === 'wall') return at(p[0] + Math.cos(l.rot * RAD) * D, p[1] + Math.sin(l.rot * RAD) * D);
  let z = at(...p); for (let k = 0; k < 8 && z < 0; k++) z = at(p[0] + Math.cos(k * Math.PI / 4) * D, p[1] + Math.sin(k * Math.PI / 4) * D); // Leuchte sitzt auf der Wand
  return z;
}
/* Außerhalb der Wohnung ist es dunkel, sobald Räume oder geschlossene Wände vorhanden sind */
const OUT_NIGHT = [17, 19, 24], OUT_MAP = [62, 70, 77], hasOut = () => G.zones.length > 0;
/* Höhe der beleuchteten Fläche unter einem Punkt: Block oder Messebene */
function surfaceAt(p) {
  let b = null; scene.blocks.forEach(q => { if ((!b || q.h > b.h) && inPoly(p[0], p[1], q.p)) b = q; });
  return b && b.h > S.set.plane ? { h: b.h, b: S.blocks[b.i] } : { h: S.set.plane, b: null };
}
/* Hell-Dunkel-Farben: Schwarz = zu dunkel, Grün = passend, Rot = zu hell. t = ±1 liegt genau auf den Grenzwerten */
const EVAL = [[-2.4, [0, 0, 0]], [-1.6, [3, 6, 4]], [-1.2, [14, 34, 20]], [-.9, [36, 88, 48]], [-.35, [84, 184, 96]], [.4, [84, 184, 96]], [.7, [158, 186, 84]], [.92, [222, 180, 66]], [1.06, [226, 120, 52]], [1.25, [212, 52, 40]], [2.4, [160, 14, 20]]];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
function ramp(stops, t) { if (t <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops[stops.length - 1][1]; }
const evalT = (e, g) => e <= 0 ? -9 : e < g ? -Math.log(g / e) / Math.log(100 / S.set.lo) : Math.log(e / g) / Math.log(S.set.hi / 100);
const BANDS = [[0, '#46408c'], [10, '#3f5795'], [25, '#356f98'], [50, '#2b8595'], [100, '#2a9c8b'], [150, '#43b178'], [200, '#72c45f'], [300, '#a7d345'], [500, '#d9de3d'], [750, '#f6ec7a'], [1000, '#fffbd6']];
const BRGB = BANDS.map(b => [1, 3, 5].map(i => parseInt(b[1].slice(i, i + 2), 16)));
function paintLight() {
  if (!R || mode === 'plan') return;
  const { E, cr, cg, cb } = R; lightCv.width = G.nx; lightCv.height = G.ny;
  const c = lightCv.getContext('2d'), im = c.createImageData(G.nx, G.ny), d = im.data, out = hasOut(), dark = o => { d[o] = OUT_MAP[0]; d[o + 1] = OUT_MAP[1]; d[o + 2] = OUT_MAP[2]; d[o + 3] = 255; }, full = (o, v) => { d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255; };
  if (mode === 'lux') {
    for (let q = 0, o = 0; q < E.length; q++, o += 4) {
      if (tallAt(q)) { full(o, 158); continue; }
      const e = E[q]; if (G.zone[q] < 0 && e < 1) { if (out) dark(o); continue; }
      let b = BANDS.length - 1; while (b && e < BANDS[b][0]) b--;
      let k = BRGB[b]; if (S.set.smooth && b < BANDS.length - 1) k = mix(k, BRGB[b + 1], (e - BANDS[b][0]) / (BANDS[b + 1][0] - BANDS[b][0]));
      d[o] = k[0]; d[o + 1] = k[1]; d[o + 2] = k[2]; d[o + 3] = 255;
    }
  } else if (mode === 'eval') {
    const any = G.zones.length, base = baseGoal();
    for (let q = 0, o = 0; q < E.length; q++, o += 4) {
      if (tallAt(q)) { full(o, 158); continue; }
      if (out && G.zone[q] < 0) { dark(o); continue; }
      let g = goalAt(q); if (!any && G.blk[q] < 0) g = E[q] >= 1 ? base : 0; // ganz ohne Wände: nur beleuchtete Fläche bewerten
      if (!(g > 0)) { if (G.blk[q] >= 0) { d[o] = d[o + 1] = d[o + 2] = 205; d[o + 3] = 255; } continue; }
      const k = ramp(EVAL, evalT(E[q], g)); d[o] = k[0]; d[o + 1] = k[1]; d[o + 2] = k[2]; d[o + 3] = 255;
    }
  } else if (mode === '3d') { if (!R.amb) return; paint3(d); }
  else {
    const k = S.set.bright / 170;
    for (let q = 0, o = 0; q < E.length; q++, o += 4) {
      const fd = edgeFade(q), e = E[q] * fd, A = out && G.zone[q] < 0 ? OUT_NIGHT[0] / 255 : S.set.ambient, v = e > 0 ? (1 - A) * Math.pow(1 - Math.exp(-e * k), 1.15) / e * fd : 0;
      d[o] = 255 * (A + cr[q] * v); d[o + 1] = 255 * (A + cg[q] * v); d[o + 2] = 255 * (A * (out && G.zone[q] < 0 ? 1.4 : 1.06) + cb[q] * v); d[o + 3] = 255;
    }
  }
  c.putImageData(im, 0, 0); if (g3) g3.fresh = true;
}
function renderLegend() {
  const L = $('#legend'), m = S.lights.length ? mode : ''; L.replaceChildren();
  if (is3()) L.append(el('div', {}, cam.inside ? 'Ziehen schaut sich um, W, A, S, D zum Gehen, Umschalt für schneller.' : 'Ziehen dreht, rechte Maustaste verschiebt, Mausrad zoomt. W, A, S, D: durch die Wohnung gehen.'), S.lights.length && !S.lights.some(l => level(l, S) > 0) ? el('b', { style: 'margin:4px 0 0' }, 'Alle Leuchten sind aus, zu sehen ist nur das Umgebungslicht.') : '');
  if (m === 'lux') {
    const bar = S.set.smooth ? el('i', { class: 'grad', style: `background:linear-gradient(90deg,${BANDS.map((b, i) => `${b[1]} ${i / BANDS.length * 100}%`)})` }) : null;
    L.append(el('b', {}, 'Beleuchtungsstärke in Lux'), bar || '', el('div', { class: 'scale' }, BANDS.map(b => el('div', {}, bar ? null : el('i', { style: 'background:' + b[1] }), b[0] === 1000 ? '1000+' : String(b[0])))));
  }
  if (m === 'eval') {
    const g = baseGoal(), lx = p => Math.round(g * p / 100) + ' lx', pc = v => R && R.ev.n ? Math.round(v / R.ev.n * 100) + ' %' : '–', own = S.rooms.length > 0, e = R ? R.ev : { n: 0, lo: 0, hi: 0 };
    L.append(el('b', {}, own ? 'Vergleich mit dem Richtwert je Raum' : `Vergleich mit dem Richtwert von ${g} Lux`),
      el('i', { class: 'grad', style: `background:linear-gradient(90deg,${EVAL.map(([t, c]) => `rgb(${c.map(Math.round)}) ${(t + 2.4) / 4.8 * 100}%`)})` }),
      el('div', { class: 'ev' }, [['zu dunkel', `unter ${own ? S.set.lo + ' %' : lx(S.set.lo)}`, pc(e.lo)], ['passend', 'dazwischen', pc(e.n - e.lo - e.hi)], ['zu hell', `über ${own ? S.set.hi + ' %' : lx(S.set.hi)}`, pc(e.hi)]].map(([a, b, c]) => el('div', {}, el('strong', {}, `${a} ${c}`), el('span', {}, b)))));
  }
}
function luxAt(x, y) {
  if (!R) return null;
  const q = cellAt(x, y); return q < 0 || tallAt(q) ? null : R.E[q];
}
function cellAt(x, y) { const i = Math.floor((x - G.x0) / G.c), j = Math.floor((y - G.y0) / G.c); return i < 0 || j < 0 || i >= G.nx || j >= G.ny ? -1 : j * G.nx + i; }

/* ===== Zeichnen ===== */
const cv = $('#cv'), ctx = cv.getContext('2d');
const css = () => [cv.clientWidth, cv.clientHeight];
const toW = (sx, sy) => [V.x + sx / V.k, V.y + sy / V.k];
const toS = (p, v = V) => [(p[0] - v.x) * v.k, (p[1] - v.y) * v.k];
const NUMF = 'Bahnschrift,"DIN Alternate","Segoe UI",sans-serif';
let dirtyCalc = true, dirtyDraw = false;
function redraw(calc) {
  if (calc) dirtyCalc = true;
  if (dirtyDraw) return; dirtyDraw = true;
  requestAnimationFrame(() => {
    dirtyDraw = false;
    if (dirtyCalc) { dirtyCalc = false; recalc(); derive(); renderLegend(); }
    const [w, h] = css(), r = devicePixelRatio || 1;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    if (is3()) { if (!draw3(w, h, r)) { toast('Dieser Browser unterstützt keine 3D-Darstellung.'); setMode(flat); } placePop(); return; }
    ctx.setTransform(r, 0, 0, r, 0, 0);
    paint(ctx, w, h, V, false); placePop();
  });
}
function path(c, pts, v, close = true) { c.beginPath(); pts.forEach((p, i) => { const s = toS(p, v); i ? c.lineTo(...s) : c.moveTo(...s); }); if (close) c.closePath(); }
function label(c, t, x, y, o = {}) {
  c.font = `${o.bold ? 600 : 400} ${o.size || 12}px ${NUMF}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.bg) { const h = (o.size || 12) * 1.5, p = h / 3.6, w = c.measureText(t).width + 2 * p; c.fillStyle = o.bg; c.fillRect(x - (c.textAlign === 'center' ? w / 2 : p), y - h / 2, w, h); }
  c.fillStyle = o.color || '#1b2329'; c.fillText(t, x, y);
}
function symbol(c, l, v, z = 1) {
  const col = `rgb(${cctRgb(l.cct).map((q, i) => Math.round(255 * q * (i === 2 ? .8 : 1)))})`;
  c.save(); c.lineWidth = 1.5 * z; c.strokeStyle = '#1b2329'; c.fillStyle = level(l, S) > 0 ? col : '#8b959c';
  const circ = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); };
  const arrow = (x, y, rot, r) => { const a = rot * RAD; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 7 * z), y + Math.sin(a) * (r + 7 * z)); c.stroke(); };
  if (isLine(l)) {
    path(c, l.pts, v, false); c.lineCap = l.kind === 'line' ? 'round' : 'butt'; c.lineJoin = 'round';
    c.lineWidth = (l.kind === 'line' ? 6 : 4) * z; c.stroke();
    if (l.kind === 'line') {
      c.strokeStyle = c.fillStyle; c.lineWidth = 3 * z; c.stroke();
      if (l.tilt > 0 && l.tilt < 180) l.pts.slice(1).forEach((b, i) => { // Pfeile zeigen, wohin der Streifen strahlt
        const a = l.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) * v.k, w = Math.atan2(b[1] - a[1], b[0] - a[0]) + (l.side || 1) * Math.PI / 2, n = Math.max(1, Math.round(L / (90 * z))); if (L < 14 * z) return;
        pointsAlong([a, b], n).forEach(p => { const s = toS(p, v), at = (r, q) => [s[0] + Math.cos(w) * r * z - Math.sin(w) * q * z, s[1] + Math.sin(w) * r * z + Math.cos(w) * q * z]; c.beginPath(); c.moveTo(...at(5, -5)); c.lineTo(...at(13, 0)); c.lineTo(...at(5, 5)); c.closePath(); c.strokeStyle = '#1b2329'; c.lineWidth = 1.5 * z; c.stroke(); c.fill(); });
      });
    }
    else pointsAlong(l.pts, l.heads.length).forEach((p, i) => { const s = toS(p, v), h = l.heads[i]; c.lineWidth = 1.5 * z; if (h.tilt) arrow(s[0], s[1], h.rot, 5 * z); circ(s[0], s[1], 5 * z); });
  } else {
    const [x, y] = toS([l.x, l.y], v); c.translate(x, y);
    if (l.kind === 'area') { c.rotate(l.rot * RAD); const a = Math.max(10 * z, l.sx * v.k), b = Math.max((l.tube === 1 ? 5 : 10) * z, l.sy * v.k); c.beginPath(); c.rect(-a / 2, -b / 2, a, b); c.fill(); c.stroke(); if (l.tube === 2) { c.beginPath(); c.moveTo(-a / 2, 0); c.lineTo(a / 2, 0); c.stroke(); } }
    else if (l.kind === 'wall') { c.rotate(l.rot * RAD); c.beginPath(); c.arc(0, 0, 8 * z, -Math.PI / 2, Math.PI / 2); c.closePath(); c.fill(); c.stroke(); }
    else if (l.kind === 'round') { const r = Math.max(8 * z, l.sx / 2 * v.k); circ(0, 0, r); if (l.drop > .2) circ(0, 0, r * .35); }
    else if (l.kind === 'stand') { circ(0, 0, 8 * z); c.beginPath(); c.moveTo(-5 * z, -5 * z); c.lineTo(5 * z, 5 * z); c.moveTo(5 * z, -5 * z); c.lineTo(-5 * z, 5 * z); c.stroke(); }
    else {
      if (l.tilt) arrow(0, 0, l.rot, 7 * z);
      if (l.box) { c.beginPath(); c.rect(-7 * z, -7 * z, 14 * z, 14 * z); c.fill(); c.stroke(); } else circ(0, 0, 7 * z);
      c.fillStyle = '#1b2329'; c.beginPath(); c.arc(0, 0, 1.8 * z, 0, 7); c.fill();
    }
  }
  c.restore();
}
/* Stufen und Lauflinie, der Pfeil zeigt nach oben */
function stairSymbol(c, b, v, z) {
  const T = stairSteps(b); c.save(); c.fillStyle = c.strokeStyle; c.lineWidth = .8 * z; T.forEach(t => { path(c, t.p, v); c.stroke(); });
  const L = T.map(({ p }) => { const q = b.stair === 'wendel' ? p.slice(1, 4) : p, m = [0, 1].map(k => q.reduce((s, a) => s + a[k], 0) / q.length); return toS(b.stair === 'wendel' ? [b.x + (m[0] - b.x) * .66, b.y + (m[1] - b.y) * .66] : m, v); });
  if (L.length > 1) {
    const e = L[L.length - 1], a = Math.atan2(e[1] - L[L.length - 2][1], e[0] - L[L.length - 2][0]), r = 7 * z; c.lineWidth = 1.5 * z; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
    for (const s of [2.6, -2.6]) { c.moveTo(...e); c.lineTo(e[0] + Math.cos(a + s) * r, e[1] + Math.sin(a + s) * r); } c.stroke(); c.beginPath(); c.arc(...L[0], 2.5 * z, 0, 7); c.fill();
  }
  c.restore();
}
function swSymbol(c, sw, v, z = 1) {
  const s = toS([sw.x, sw.y], v), T = targetsOf(sw), on = T.some(isOn), r = 9 * z;
  c.save(); c.translate(...s); c.beginPath(); c.arc(0, 0, r + 2 * z, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = !T.length ? '#fff' : on ? '#ffd15c' : '#8b959c'; c.fill();
  c.lineWidth = 1.6 * z; c.strokeStyle = T.length ? '#1b2329' : '#c2620a'; if (!T.length) c.setLineDash([3 * z, 2 * z]); c.stroke(); c.setLineDash([]);
  c.lineCap = 'round'; c.beginPath();
  if (sw.kind === 'dimmer') { const a = (T.length ? T[0].dim : 100) / 100 * 270 * RAD + 135 * RAD; c.arc(0, 0, 5.4 * z, 135 * RAD, 405 * RAD); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 5 * z, Math.sin(a) * 5 * z); }
  else { c.rect(-3.2 * z, -5 * z, 6.4 * z, 10 * z); c.moveTo(-3.2 * z, 0); c.lineTo(3.2 * z, 0); if (T.length) { c.fillStyle = '#1b2329'; c.fillRect(-3.2 * z, on ? -5 * z : 0, 6.4 * z, 5 * z); } }
  c.stroke(); c.restore();
}
/* Umriss eines LED-Streifens: alle Punkte, die der Abstrahlwinkel quer zum Streifen noch erreicht */
function lineOutline(l, z, plane) {
  const dh = z - plane; if (dh < .02 || l.ang >= 150) return null;
  const r = dh * Math.tan(l.ang / 2 * RAD), P = l.pts, pieces = [];
  if (l.tilt > 0) { // zur Seite gerichtet: Streifen zwischen den beiden Grenzwinkeln, nach außen offen, wenn das Licht bis zur Waagerechten reicht
    const lo = l.tilt - l.ang / 2, hi = l.tilt + l.ang / 2; if (lo > 80) return null; const open = hi > 78, u0 = dh * Math.tan(Math.max(lo, -78) * RAD), u1 = open ? Math.max(u0, 0) + 6 : dh * Math.tan(hi * RAD);
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], w = Math.atan2(b[1] - a[1], b[0] - a[0]) + (l.side || 1) * Math.PI / 2, at = (p, u) => [p[0] + Math.cos(w) * u, p[1] + Math.sin(w) * u], q = [at(a, u1), at(a, u0), at(b, u0), at(b, u1)]; if (!open) q.push(q[0]);
      pieces.push(q.flatMap((p, k) => { if (!k) return [p]; const o = q[k - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1]) / .1)); return Array.from({ length: n }, (_, m) => [o[0] + (p[0] - o[0]) * (m + 1) / n, o[1] + (p[1] - o[1]) * (m + 1) / n]); }));
    }
    return { pieces, wide: u1 - u0, open, pts: pieces.flat() };
  }
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], w = Math.atan2(b[1] - a[1], b[0] - a[0]), out = []; let cur = [];
    for (let k = 0; k <= 24; k++) out.push([b[0] + r * Math.cos(w - Math.PI / 2 + k / 24 * Math.PI), b[1] + r * Math.sin(w - Math.PI / 2 + k / 24 * Math.PI)]);
    for (let k = 0; k <= 24; k++) out.push([a[0] + r * Math.cos(w + Math.PI / 2 + k / 24 * Math.PI), a[1] + r * Math.sin(w + Math.PI / 2 + k / 24 * Math.PI)]);
    out.push(out[0]);
    const fine = out.flatMap((p, k) => { if (!k) return [p]; const o = out[k - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1]) / .1)); return Array.from({ length: n }, (_, q) => [o[0] + (p[0] - o[0]) * (q + 1) / n, o[1] + (p[1] - o[1]) * (q + 1) / n]); });
    for (const p of fine) { // Teile im Inneren eines anderen Abschnitts weglassen
      if (P.some((q, j) => j && j !== i && segNearest(p[0], p[1], P[j - 1], q).d < r - 1e-3)) { if (cur.length > 1) pieces.push(cur); cur = []; } else cur.push(p);
    }
    if (cur.length > 1) pieces.push(cur);
  }
  return { pieces, wide: 2 * r, pts: pieces.flat() };
}
/* Ohne Leuchten und beim Zeichnen bleibt der Plan hell, sonst wäre er schlecht zu erkennen */
const shownMode = exp => !S.lights.length || !exp && (['rect', 'poly', 'wall', 'door', 'win', 'winfull', 'ref'].includes(tool) || blockTool()) ? 'plan' : mode;
function paint(c, W, H, v, exp) {
  const mode = shownMode(exp);
  const night = mode === 'kegel', z = exp ? exp : 1, inkW = night ? '#f3f1ea' : '#1b2329', wallC = night || mode === 'eval' ? '#f3f1ea' : inkW; // helle Wände, damit sie sich vom Schwarz abheben
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  if (S.bg && imgs[S.bg.img]) { const s = toS([S.bg.x, S.bg.y], v); c.globalAlpha = S.bg.opacity; c.drawImage(mode === 'lux' || mode === 'eval' ? inkImg(imgs[S.bg.img]) : imgs[S.bg.img].img, s[0], s[1], S.bg.w * S.bg.mpp * v.k, S.bg.h * S.bg.mpp * v.k); c.globalAlpha = 1; }
  if (!exp) {
    let g = 1; while (g * v.k < 28) g *= g === 2 || g === 20 ? 2.5 : 2;
    c.strokeStyle = night ? '#00000022' : '#1b232914'; c.lineWidth = 1; c.beginPath();
    for (let x = Math.ceil(v.x / g) * g; x < v.x + W / v.k; x += g) { const s = Math.round((x - v.x) * v.k) + .5; c.moveTo(s, 0); c.lineTo(s, H); }
    for (let y = Math.ceil(v.y / g) * g; y < v.y + H / v.k; y += g) { const s = Math.round((y - v.y) * v.k) + .5; c.moveTo(0, s); c.lineTo(W, s); }
    c.stroke();
  }
  if (mode !== 'plan' && R) {
    const s = toS([G.x0, G.y0], v).map(Math.round), e = toS([G.x0 + G.nx * G.c, G.y0 + G.ny * G.c], v).map(Math.round), w = e[0] - s[0], h = e[1] - s[1];
    // Erst deckend zusammensetzen, dann einmal multiplizieren: so entsteht am Kartenrand keine Naht
    const m = paint.buf || (paint.buf = document.createElement('canvas')), r = exp ? 1 : devicePixelRatio || 1;
    m.width = Math.round(W * r); m.height = Math.round(H * r);
    const q = m.getContext('2d'); q.scale(r, r); q.imageSmoothingEnabled = true;
    if (night || hasOut()) { const a = S.set.ambient * 255; q.fillStyle = `rgb(${hasOut() ? night ? OUT_NIGHT : OUT_MAP : [a, a, a * 1.06]})`; q.fillRect(0, 0, W, H); }
    q.drawImage(lightCv, s[0], s[1], w, h);
    c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(m, 0, 0, W, H); c.restore();
  }
  /* Blöcke */
  S.blocks.forEach(b => {
    const a = !exp && isSel(b), p = toS([b.x, b.y], v); path(c, blockPoly(b), v); c.lineJoin = 'miter';
    if (mode === 'plan') { c.fillStyle = '#5b687126'; c.fill(); }
    c.strokeStyle = a ? (night ? '#8db6ff' : '#1c5bd0') : wallC; c.lineWidth = (a ? 2.5 : 1.5) * z; c.stroke();
    if (b.stair) stairSymbol(c, b, v, z);
    const r = Math.abs(Math.cos(b.rot * RAD)), hh = (b.d * r + b.w * (1 - r)) / 2 * v.k, ww = (b.w * r + b.d * (1 - r)) * v.k;
    if (ww > 96 * z && hh > 14 * z) label(c, `${b.name} ${fm(b.h)}`, p[0], p[1] + hh - 10 * z, { size: 10.5 * z, color: inkW, bg: mode === 'eval' || b.stair && !night ? '#ffffffd0' : b.stair ? '#1b2329b8' : null });
  });
  /* Räume und Wände */
  const wt = Math.max(2.5 * z, .07 * v.k); c.lineJoin = 'miter'; c.lineCap = 'square';
  S.rooms.forEach(r => {
    path(c, r.pts, v);
    if (mode === 'plan') { c.fillStyle = '#1c5bd00d'; c.fill(); }
    c.strokeStyle = !exp && isSel(r) ? (night ? '#8db6ff' : '#1c5bd0') : wallC; c.lineWidth = wt; c.stroke();
  });
  S.walls.forEach(w => { path(c, [w.a, w.b], v, false); c.strokeStyle = !exp && isSel(w) ? (night ? '#8db6ff' : '#1c5bd0') : wallC; c.lineWidth = w.t ? Math.max(1.5 * z, w.t * v.k) : wt; c.stroke(); });
  S.doors.forEach(d => {
    const on = S.walls.find(w => w.t && segNearest(d.x, d.y, w.a, w.b).d < .05), s = toS([d.x, d.y], v), a = !exp && isSel(d), dt = on ? Math.max(wt, on.t * v.k) : wt; c.save(); c.translate(...s); c.rotate(d.rot * RAD);
    const w = d.w * v.k; c.fillStyle = a ? '#8db6ff' : d.shut ? '#b08457' : d.win ? night || mode === 'eval' ? '#55779c' : '#d5e8f7' : night || mode === 'eval' ? '#77736a' : '#fff'; c.fillRect(-w / 2, -dt / 2 - 1, w, dt + 2);
    c.strokeStyle = a ? '#1c5bd0' : inkW; c.lineWidth = 1.2 * z; c.strokeRect(-w / 2, -dt / 2 - 1, w, dt + 2);
    if (d.win) { const y = d.z > .05 ? [-dt / 6, dt / 6] : [0]; c.beginPath(); y.forEach(q => { c.moveTo(-w / 2, q); c.lineTo(w / 2, q); }); c.stroke(); } c.restore();
  });
  /* Luxwerte als Zahlen */
  if ((mode === 'lux' || mode === 'eval') && R) {
    let g = .25; while (g * v.k < 46 * z) g *= 2;
    for (let x = Math.ceil(Math.max(v.x, G.x0) / g) * g + g / 2; x < Math.min(v.x + W / v.k, G.x0 + G.nx * G.c); x += g)
      for (let y = Math.ceil(Math.max(v.y, G.y0) / g) * g + g / 2; y < Math.min(v.y + H / v.k, G.y0 + G.ny * G.c); y += g) {
        const nw = nearWall([x, y], 17 * z / v.k); if (nw || S.lights.some(l => !isLine(l) && Math.hypot(l.x - x, l.y - y) * v.k < 18 * z)) continue;
        const e = luxAt(x, y), q = cellAt(x, y); if (e == null || q < 0 || G.zone[q] < 0 && (e < 1 || mode === 'eval')) continue;
        const g0 = goalAt(q), white = mode === 'lux' ? e < 50 : g0 > 0 && (evalT(e, g0) < -.75 || evalT(e, g0) > 1.12);
        label(c, String(Math.round(e)), ...toS([x, y], v), { size: 11 * z, color: white ? '#fff' : '#1b2329' });
      }
  }
  /* Kegel: am Boden (ohne die Flächen unter Blöcken) und zusätzlich auf jeder Blockoberseite in deren Höhe */
  if (mode !== 'plan' && mode !== 'eval') S.lights.forEach(l => {
    if (l.kind === 'area' || !(level(l, S) > 0)) return;
    const picked = !exp && isSel(l), line = l.kind === 'line', z0 = scene.z(l), S0 = S.set.plane;
    const jobs = line ? [{ p: lightPos(l), at: h => lineOutline(l, z0, h) }] : scene.sources(l).map(s => ({ p: [s.x, s.y], s, at: h => coneOutline(s, h) }));
    /* Nur zeichnen, was das Licht erreicht: Teile des Umrisses hinter Wänden entfallen */
    const inside = hasOut() && zoneOf(l) >= 0;
    const seen = (p, h) => { if (inside && !line) { const q = cellAt(...p), o = seen.out || (seen.out = outFrom(l, ...seen.from)); if ((q < 0 || G.zone[q] < 0) && scene.blocked(...o, z0, p[0], p[1], h)) return false; } let a = p, d = 0; if (line) l.pts.slice(1).forEach((b, i) => { const n = segNearest(p[0], p[1], l.pts[i], b); if (!i || n.d < d) { d = n.d; a = l.tilt ? scene.offWall(n.x, n.y, Math.atan2(b[1] - l.pts[i][1], b[0] - l.pts[i][0]) + (l.side || 1) * Math.PI / 2) : [n.x, n.y]; } }); else a = seen.from; return !scene.blocked(a[0], a[1], z0, p[0], p[1], h, false, line ? null : scene.view(a[0], a[1])); };
    const store = (cache.get(l.id) || {}).cones || new Map(), run = (o, h, id) => { // sichtbare Teile des Umrisses, einmal je Leuchte bestimmt
      let L = store.get(id + '|' + h); if (L) return L; L = [];
      (o.pieces || [[...o.pts, o.pts[0]]]).forEach(q => { let cur = null; q.forEach(p => { if (!seen(p, h)) { cur = null; return; } if (!cur) L.push(cur = []); cur.push(p); }); }); store.set(id + '|' + h, L); return L;
    };
    const draw = (o, h, id) => run(o, h, id).forEach(q => { c.beginPath(); q.forEach((p, i) => { const k = toS(p, v); i ? c.lineTo(...k) : c.moveTo(...k); }); c.stroke(); });
    jobs.forEach(({ p, s, at }, id) => {
      seen.from = p; seen.out = null;
      const o = at(S0); if (!o) return;
      const ri = scene.roomNear(...p); c.save();
      if (ri >= 0) { path(c, S.rooms[ri].pts, v); c.clip(); }
      c.setLineDash([5 * z, 4 * z]); c.lineWidth = (picked ? 2 : 1.2) * z; c.strokeStyle = picked ? (night ? '#8db6ff' : '#1c5bd0') : night ? '#ffffffb0' : '#1b2329b0';
      const tops = scene.blocks.filter(b => b.h > S0);
      c.save();
      if (tops.length) { c.beginPath(); c.rect(0, 0, W, H); tops.forEach(b => { blockPoly(b).forEach((q, i) => { const k = toS(q, v); i ? c.lineTo(...k) : c.moveTo(...k); }); c.closePath(); }); c.clip('evenodd'); }
      draw(o, S0, id); c.restore();
      tops.filter(b => !b.stair).forEach(b => { const k = at(b.h); if (!k) return; const u = bbox(k.pts || k.pieces.flat()); if (u.x0 > b.b.x1 || u.x1 < b.b.x0 || u.y0 > b.b.y1 || u.y1 < b.b.y0) return; c.save(); path(c, blockPoly(b), v); c.clip(); draw(k, b.h, id); c.restore(); });
      c.setLineDash([]);
      const ext = (k, g) => o.pts.reduce((a, b) => g * b[k] > g * a[k] ? b : a), hw = 34 * z / v.k;
      const spot = [[ext(1, 1), 0, -11], [ext(1, -1), 0, 11], [ext(0, 1), -34, 0], [ext(0, -1), 34, 0]].find(([q, dx, dy]) => seen(q, S0) && o.wide * v.k > (dx ? 170 : 62) * z && (ri < 0 || [-hw, hw].every(m => inPoly(q[0] + dx * z / v.k + m, q[1] + dy * z * 1.6 / v.k, S.rooms[ri].pts))));
      if (S.set.showO && (mode !== 'lux' || picked) && !o.open && spot) {
        const q = toS(spot[0], v); q[0] += spot[1] * z; q[1] += spot[2] * z;
        label(c, line ? `Breite ${fm(o.wide)}` : s.tilt ? `${fmt(o.long)} × ${fmt(o.wide)} m` : `Ø ${fm(o.wide)}`, q[0], q[1], { size: 11 * z, color: night ? '#fff' : '#1b2329', bg: line ? (night ? '#1b2329b8' : '#ffffffd0') : null });
      }
      c.restore();
    });
  });
  /* Verbindungen vom ausgewählten Schalter zu seinen Leuchten */
  if (!exp) selObjs('switches').forEach(sw => {
    c.strokeStyle = night ? '#8db6ff' : '#1c5bd0'; c.lineWidth = 1.2; c.setLineDash([2, 4]); const a = toS([sw.x, sw.y], v);
    targetsOf(sw).flatMap(lampsOf).forEach(l => { const b = toS(lightPos(l), v); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(b[0], b[1], 13, 0, 7); c.stroke(); c.setLineDash([2, 4]); });
    c.setLineDash([]); c.lineWidth = 2; c.beginPath(); c.arc(a[0], a[1], 15, 0, 7); c.stroke();
  });
  if (!exp && hot) S.lights.filter(l => hot.includes(l.id)).forEach(l => {
    c.save(); c.strokeStyle = '#ffb000'; c.globalAlpha = .75;
    if (isLine(l)) { path(c, l.pts, v, false); c.lineWidth = 14; c.lineCap = 'round'; c.stroke(); } else { const s = toS([l.x, l.y], v); c.lineWidth = 5; c.beginPath(); c.arc(s[0], s[1], 13, 0, 7); c.stroke(); }
    c.restore();
  });
  S.lights.forEach(l => {
    if (!exp && isSel(l)) {
      c.strokeStyle = night ? '#8db6ff' : '#1c5bd0'; c.lineWidth = 2;
      if (isLine(l)) { c.save(); path(c, l.pts, v, false); c.lineWidth = 12; c.globalAlpha = .6; c.stroke(); c.restore(); }
      else if (l.tube) { c.save(); path(c, tubeEnds(l), v, false); c.lineCap = 'round'; c.lineWidth = Math.max(16, l.sy * v.k + 10); c.globalAlpha = .6; c.stroke(); c.restore(); }
      else { const s = toS([l.x, l.y], v); c.beginPath(); c.arc(s[0], s[1], Math.max(12, (l.sx || 0) * v.k * .72 + 4), 0, 7); c.stroke(); }
    }
    symbol(c, l, v, z);
  });
  S.switches.forEach(sw => {
    swSymbol(c, sw, v, z); if (v.k < 45 * z) return;
    const s = toS([sw.x, sw.y], v), T = targetsOf(sw), t = sw.kind === 'dimmer' && T.length ? `${sw.name} ${Math.round(T[0].dim)} %` : sw.name;
    label(c, t, s[0], s[1] + 20 * z, { size: 10.5 * z, color: night ? '#fff' : '#1b2329', bg: night ? '#1b2329b8' : '#ffffffd0' });
  });
  /* Raumnamen */
  S.rooms.forEach((r, i) => {
    const b = bbox(r.pts), top = r.pts.map((a, k) => [a, r.pts[(k + 1) % r.pts.length]]).filter(e => Math.abs(e[0][1] - e[1][1]) < .02 && inPoly((e[0][0] + e[1][0]) / 2, e[0][1] + .05, r.pts)).sort((p, q) => p[0][1] - q[0][1])[0];
    const x = top ? (top[0][0] + top[1][0]) / 2 : (b.x0 + b.x1) / 2, s = toS([x, top ? top[0][1] : (b.y0 + b.y1) / 2], v), w = (b.x1 - b.x0) * v.k;
    if (w < 80 * z) return;
    const col = night ? '#fff' : mode === 'lux' && R ? '#1b2329' : '#1b2329', bgc = night ? '#1b2329b8' : '#ffffffd0';
    let t = r.name; if (w > 190 * z) t += `  ${fmt(Math.abs(polyArea(r.pts)), 1)} m²`;
    if (mode !== 'plan' && R && R.stats[i] && w > 240 * z) t += `  Ø ${Math.round(R.stats[i].avg)} lx`;
    label(c, t, s[0], s[1] + wt / 2 + 13 * z, { size: 12 * z, bold: true, color: col, bg: bgc });
  });
  if (exp) return;
  /* Griffe */
  const handle = (p, round) => { const s = toS(p, v); c.fillStyle = '#fff'; c.strokeStyle = '#1c5bd0'; c.lineWidth = 2; c.beginPath(); round ? c.arc(s[0], s[1], 5, 0, 7) : c.rect(s[0] - 4, s[1] - 4, 8, 8); c.fill(); c.stroke(); };
  if (sel.length === 1 && tool === 'sel') {
    handles().forEach(h => handle(h.p, h.aim));
    const r = selObjs('rooms')[0]; if (r) r.pts.forEach((a, i) => { const b = r.pts[(i + 1) % r.pts.length]; dim(c, a, b, v); });
    const w = selObjs('walls')[0]; if (w) dim(c, w.a, w.b, v);
  }
  c.strokeStyle = '#e0457b'; c.lineWidth = 1;
  guides.forEach(g => { c.beginPath(); if (g.x != null) { const s = (g.x - v.x) * v.k; c.moveTo(s, 0); c.lineTo(s, H); } else { const s = (g.y - v.y) * v.k; c.moveTo(0, s); c.lineTo(W, s); } c.stroke(); });
  if (draft) drawDraft(c, v);
  if (drag && drag.t === 'box') { const a = toS(drag.a, v), b = toS(drag.b, v); c.fillStyle = '#1c5bd022'; c.strokeStyle = '#1c5bd0'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
  if (swTool() && mouse) { const g = { kind: tool, targets: swFor ? [swFor] : [] }; placeSwitch(g, mouse.w); c.globalAlpha = .65; swSymbol(c, g, v); c.globalAlpha = 1; }
  if (placing && mouse && !isLine(LIBMAP[placing]) && !drag) { const g = makeLight(placing, 0, 0); placeAt(g, mouse.w, true); c.globalAlpha = .6; symbol(c, g, v); c.globalAlpha = 1; }
}
function dim(c, a, b, v, t) {
  const s = toS(a, v), e = toS(b, v); if (!t && Math.hypot(e[0] - s[0], e[1] - s[1]) < 44) return;
  label(c, t || fm(Math.hypot(b[0] - a[0], b[1] - a[1])), (s[0] + e[0]) / 2, (s[1] + e[1]) / 2, { bg: '#1c5bd0', color: '#fff' });
}
function drawDraft(c, v) {
  const p = draft.pts, q = draft.cur; c.strokeStyle = tool === 'ref' || tool === 'mes' ? '#e0457b' : '#3f82f5'; c.lineWidth = 2; c.fillStyle = '#3f82f533';
  if (!q || !p.length) return;
  if (tool === 'rect' || blockTool()) {
    const a = p[0], r = [a, [q[0], a[1]], q, [a[0], q[1]]]; path(c, r, v); c.fill(); c.stroke();
    dim(c, r[0], r[1], v); dim(c, r[1], r[2], v);
  } else {
    path(c, [...p, q], v, false); c.stroke();
    if (tool === 'poly') { path(c, [...p, q], v); c.fill(); p.forEach(k => { const s = toS(k, v); c.fillStyle = '#fff'; c.beginPath(); c.arc(s[0], s[1], 4, 0, 7); c.fill(); c.stroke(); }); }
    dim(c, p[p.length - 1], q, v);
  }
  if (draft.typed) { const s = toS(q, v); label(c, draft.typed + ' m ↵', s[0] + 14, s[1] - 20, { align: 'left', bg: '#1b2329', color: '#fff', size: 13 }); }
}

/* ===== Ansicht ===== */
function fit() {
  if (is3()) { const i = cam.inside; fit3(); if (i) refresh(); return; }
  const b = contentBounds(), [w, h] = css(), k = clamp(Math.min((w - 70) / (b.x1 - b.x0), (h - 110) / (b.y1 - b.y0)), 4, 400);
  V = { k, x: (b.x0 + b.x1) / 2 - w / 2 / k, y: (b.y0 + b.y1) / 2 - h / 2 / k }; redraw();
}
function zoomAt(sx, sy, f) { if (is3()) { zoom3(f); return; } const p = toW(sx, sy); V.k = clamp(V.k * f, 3, 1500); V.x = p[0] - sx / V.k; V.y = p[1] - sy / V.k; redraw(); }
let flat = 'kegel'; // zuletzt benutzte 2D-Ansicht
function setMode(m) {
  if (m === '3d' && !is3()) { if (tool !== 'sel' || placing) setTool('sel'); mouse = null; }
  mode = m; if (m !== '3d') flat = m; $('#cv3').hidden = m !== '3d'; document.querySelectorAll('#modes button').forEach(b => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', b.dataset.m === m); });
  refresh();
  redraw(true);
}

/* ===== Einrasten ===== */
function verts(skip) { const p = []; const ok = q => !skip || Math.hypot(q[0] - skip[0], q[1] - skip[1]) > 1e-6; S.rooms.forEach(r => r.pts.forEach(q => ok(q) && p.push(q))); S.walls.forEach(w => { ok(w.a) && p.push(w.a); ok(w.b) && p.push(w.b); }); return p; }
function snapPt(w, from, ev, skip) {
  guides = []; const px = 9 / V.k, g = S.set.snap;
  let [x, y] = w, fx = true, fy = true;
  const vs = verts(skip).concat(draft ? draft.pts : []);
  let best = null, bd = px; for (const q of vs) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = q; } }
  if (best) return [...best];
  if (from) {
    const a = Math.atan2(y - from[1], x - from[0]), n = Math.round(a / (Math.PI / 2)) * Math.PI / 2;
    if (ev && ev.shiftKey || Math.abs(a - n) < 6 * RAD) { if (Math.abs(Math.cos(n)) > .5) { y = from[1]; fy = false; } else { x = from[0]; fx = false; } }
  }
  const pick = (val, k) => { let b = null, d = 6 / V.k; for (const q of vs) { const e = Math.abs(q[k] - val); if (e < d) { d = e; b = q[k]; } } return b; };
  if (fx) { const a = pick(x, 0); if (a != null) { x = a; guides.push({ x }); } else if (g) x = Math.round(x / g) * g; }
  if (fy) { const a = pick(y, 1); if (a != null) { y = a; guides.push({ y }); } else if (g) y = Math.round(y / g) * g; }
  return [x, y];
}
function nearWall(w, max) {
  let best = null;
  const t = (a, b, th = 0) => { const n = segNearest(w[0], w[1], a, b); if (n.d < max + th / 2 && (!best || n.d < best.d)) best = { ...n, a, b, t: th }; };
  S.rooms.forEach(r => r.pts.forEach((a, i) => t(a, r.pts[(i + 1) % r.pts.length]))); S.walls.forEach(q => t(q.a, q.b, q.t));
  return best;
}
function placeAt(l, w, ghost) { // Leuchte einrasten: an der Wand, an Nachbarleuchten, an der Raummitte
  guides = []; const g = S.set.snap; let [x, y] = w;
  if (l.kind === 'wall') {
    const n = nearWall(w, .5);
    if (n) {
      let a = Math.atan2(n.b[1] - n.a[1], n.b[0] - n.a[0]) + Math.PI / 2;
      if (Math.cos(a) * (x - n.x) + Math.sin(a) * (y - n.y) < 0) a += Math.PI;
      l.rot = Math.round(((a / RAD) % 360 + 360) % 360 * 10) / 10; l.x = n.x + (.08 + n.t / 2) * Math.cos(a); l.y = n.y + (.08 + n.t / 2) * Math.sin(a); return;
    }
  }
  const xs = [], ys = [];
  S.lights.forEach(o => { if (o.id !== l.id && !isSel(o) && !isLine(o)) { xs.push(o.x); ys.push(o.y); } });
  const ri = new Scene({ ...S, doors: [], walls: [], blocks: [] }).roomAt(x, y);
  if (ri >= 0) { const b = bbox(S.rooms[ri].pts); xs.push((b.x0 + b.x1) / 2); ys.push((b.y0 + b.y1) / 2); }
  S.blocks.forEach(b => { if (inPoly(x, y, blockPoly(b))) { xs.push(b.x); ys.push(b.y); } });
  const pick = (v, arr) => { let b = null, d = 7 / V.k; for (const q of arr) if (Math.abs(q - v) < d) { d = Math.abs(q - v); b = q; } return b; };
  const ax = pick(x, xs), ay = pick(y, ys);
  if (ax != null) { x = ax; guides.push({ x }); } else if (g) x = Math.round(x / g) * g;
  if (ay != null) { y = ay; guides.push({ y }); } else if (g) y = Math.round(y / g) * g;
  l.x = x; l.y = y;
}

function placeSwitch(s, w) { // rastet an der nächsten Wand ein, auf der Seite des Mauszeigers
  const n = nearWall(w, .45), off = Math.min(.25, Math.max(.06, 13 / V.k)) + (n ? n.t / 2 : 0); guides = [];
  if (!n) { s.x = w[0]; s.y = w[1]; return; }
  let a = Math.atan2(n.b[1] - n.a[1], n.b[0] - n.a[0]) + Math.PI / 2;
  if (Math.cos(a) * (w[0] - n.x) + Math.sin(a) * (w[1] - n.y) < 0) a += Math.PI;
  s.x = n.x + off * Math.cos(a); s.y = n.y + off * Math.sin(a);
}
function addBlock(lib, x, y, w, d) {
  const b = { ...BLOCKS[lib], id: uid(), x, y, rot: 0 };
  if (b.stair) { // Höhe des Raums, etwa 18 cm Steigung und 27 cm Auftritt
    b.h = scene.ceiling(x, y); b.stg = Math.max(2, Math.round(b.h / .18)); const m = b.stg - 1, r = v => Math.round(v * 100) / 100, half = r((m - 1) / 2 * .27 + b.lw);
    [b.w, b.d] = { gerade: [r(m * .27), .9], l: [half, half], u: [half, 1.9], wendel: [1.8, 1.8] }[b.stair];
    if (w) { if (b.stair === 'gerade' && d > w) { [w, d] = [d, w]; b.rot = 270; } b.lw = r(Math.min(.9, w / 2, d / 2)); }
  }
  if (w) { b.w = w; b.d = d; }
  S.blocks.push(b); setTool('sel'); sel = [{ kind: 'blocks', id: b.id }]; commit();
}

/* Wandenden, die an einem Punkt zusammentreffen: [Wand, 'a' | 'b'] */
const JOIN = .03;
const endsAt = (p, not) => S.walls.flatMap(w => ['a', 'b'].map(k => [w, k])).filter(([w, k]) => !not.has(w.id) && Math.hypot(w[k][0] - p[0], w[k][1] - p[1]) < JOIN);
function moveEnd(w, k, q) { endsAt(w[k], new Set([w.id])).forEach(([o, e]) => { o[e] = [...q]; }); w[k] = q; }
/* Was an der Wand befestigt ist: Wandleuchten und Schalter */
const mounted = w => [...S.lights.filter(l => l.kind === 'wall'), ...S.switches].filter(o => segNearest(o.x, o.y, w.a, w.b).d < (w.t || 0) / 2 + .28);
function setWallT(w, t) { // Befestigtes bleibt auf der Oberfläche sitzen
  const d = (t - (w.t || 0)) / 2;
  mounted(w).forEach(o => { const n = segNearest(o.x, o.y, w.a, w.b); if (n.d > 1e-6) { o.x += (o.x - n.x) / n.d * d; o.y += (o.y - n.y) / n.d * d; } });
  w.t = t; S.set.wt = t;
}

/* ===== Treffer und Griffe ===== */
function handles() {
  const out = []; if (sel.length !== 1) return out;
  const { kind } = sel[0], o = byId(kind, sel[0].id); if (!o) return out;
  if (kind === 'rooms') o.pts.forEach((p, i) => out.push({ p, set: q => { o.pts[i] = q; }, from: p }));
  if (kind === 'walls') out.push({ p: o.a, set: q => moveEnd(o, 'a', q), other: () => o.b }, { p: o.b, set: q => moveEnd(o, 'b', q), other: () => o.a });
  if (kind === 'blocks') {
    const c = Math.cos(o.rot * RAD), s = Math.sin(o.rot * RAD);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => {
      const at = (p, q) => [o.x + p * o.w / 2 * c - q * o.d / 2 * s, o.y + p * o.w / 2 * s + q * o.d / 2 * c], fix = at(-u, -v);
      out.push({ p: at(u, v), set: q => { // gegenüberliegende Ecke bleibt stehen
        const dx = q[0] - fix[0], dy = q[1] - fix[1]; o.w = Math.max(.1, u * (dx * c + dy * s)); o.d = Math.max(.1, v * (dy * c - dx * s));
        o.x = fix[0] + (u * o.w * c - v * o.d * s) / 2; o.y = fix[1] + (u * o.w * s + v * o.d * c) / 2;
      } });
    });
  }
  if (kind === 'lights') {
    if (isLine(o)) o.pts.forEach((p, i) => out.push({ p, set: q => { o.pts[i] = q; }, other: () => o.pts[i ? i - 1 : 1] }));
    if (mode !== 'plan' && scene && ['spot', 'track'].includes(o.kind)) scene.sources(o).forEach((s, i) => {
      const c = s.tilt > 0 && coneOutline(s, S.set.plane), tgt = o.kind === 'track' ? o.heads[i] : o;
      if (c) out.push({ p: c.aim, aim: true, set: q => { const dx = q[0] - s.x, dy = q[1] - s.y; tgt.tilt = clamp(Math.round(Math.atan2(Math.hypot(dx, dy), s.z - S.set.plane) / RAD), 1, 80); tgt.rot = Math.round((Math.atan2(dy, dx) / RAD + 360) % 360); } });
    });
  }
  return out;
}
function hit(w) {
  const px = 9 / V.k;
  for (const s of S.switches) if (Math.hypot(s.x - w[0], s.y - w[1]) < 12 / V.k) return { kind: 'switches', id: s.id };
  for (let i = S.lights.length - 1; i >= 0; i--) {
    const l = S.lights[i];
    const d = isLine(l) ? Math.min(...l.pts.slice(1).map((b, k) => segNearest(w[0], w[1], l.pts[k], b).d)) : l.tube ? segNearest(w[0], w[1], ...tubeEnds(l)).d : Math.hypot(l.x - w[0], l.y - w[1]) - Math.max(0, Math.min(l.sx || 0, l.sy || l.sx || 0) / 2 - px / 2);
    if (d < px * 1.2) return { kind: 'lights', id: l.id };
  }
  for (const d of S.doors) if (Math.hypot(d.x - w[0], d.y - w[1]) < Math.max(px, d.w / 2) && Math.abs((w[1] - d.y) * Math.cos(d.rot * RAD) - (w[0] - d.x) * Math.sin(d.rot * RAD)) < px) return { kind: 'doors', id: d.id };
  for (const q of S.walls) if (segNearest(w[0], w[1], q.a, q.b).d < Math.max(px, (q.t || 0) / 2)) return { kind: 'walls', id: q.id };
  for (let i = S.blocks.length - 1; i >= 0; i--) if (inPoly(w[0], w[1], blockPoly(S.blocks[i]))) return { kind: 'blocks', id: S.blocks[i].id };
  let r = null, ra = Infinity; for (const q of S.rooms) { const a = Math.abs(polyArea(q.pts)); if (inPoly(w[0], w[1], q.pts) && a < ra) { r = q; ra = a; } }
  return r && { kind: 'rooms', id: r.id };
}

/* ===== Werkzeuge ===== */
const TOOLS = [
  ['sel', 'Auswählen', 'M4 2.5v10l2.8-2.6 1.8 3.8 1.7-.8-1.8-3.7H12z', 'V'],
  ['hand', 'Verschieben', 'M8 2v12M2 8h12M8 2 6.5 3.5M8 2l1.5 1.5M8 14l-1.5-1.5M8 14l1.5-1.5M2 8l1.5-1.5M2 8l1.5 1.5M14 8l-1.5-1.5M14 8l-1.5 1.5', 'H'],
  ['rect', 'Rechteck', 'M2.5 3.5h11v9h-11z', 'R'],
  ['poly', 'Raumform', 'M2.5 2.5h7v4h4v7h-11z', 'P'],
  ['wall', 'Wand', 'M2 13 13 2M3.5 14.5l11-11', 'W'],
  ['door', 'Tür', 'M2 13h3M12 13h2M5 13V4a8 8 0 0 1 7 9', 'T'],
  ['mes', 'Messen', 'M1.5 10.5l9-9 4 4-9 9zM5 7l1.5 1.5M8 4l1.5 1.5', 'M'],
  ['ref', 'Referenz', 'M2 4v8M14 4v8M2 8h12M4 6 2 8l2 2M12 6l2 2-2 2', 'K']];
const EXTRA = [
  ['Fenster und Treppen', [['win', 'Fenster', 'M2.5 2.5h11v9h-11zM8 2.5v9M1.5 13.5h13'], ['winfull', 'Bodentief', 'M3 1.5h10v13H3zM8 1.5v13'], ['b:treppe', 'Treppe', 'M1.5 13.5h3v-3h3v-3h3v-3h4'], ['b:treppel', 'L-Treppe', 'M1.5 9.5h13v5h-13zM9.5 9.5v-8h5v8M4 9.5v5M6.7 9.5v5M9.5 6.8h5M9.5 4.2h5'], ['b:treppeu', 'U-Treppe', 'M1.5 2.5h13v11h-13zM1.5 8h9M10.5 2.5v11M4.5 2.5v11M7.5 2.5v11'], ['b:wendel', 'Wendeltr.', 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 2v12M2 8h12M3.8 3.8l8.4 8.4M12.2 3.8l-8.4 8.4']]],
  ['Schalter', [['switch', 'Schalter', 'M3 1.5h10v13H3zM5.5 4h5v8h-5zM5.5 8h5'], ['dimmer', 'Dimmer', 'M3.8 12.2a6 6 0 1 1 8.4 0M8 8l3-3']]],
  ['Möbel und Blöcke', [['b:insel', 'Kücheninsel', 'M1.5 4.5h13v7h-13zM10 6.5h2.5v3H10z'], ['b:tisch', 'Esstisch', 'M3 5h10v6H3zM5 3h2M9 3h2M5 13h2M9 13h2'], ['b:rund', 'Runder Tisch', 'M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3z'], ['b:couch', 'Couchtisch', 'M2.5 5.5h11v5h-11z'], ['b:schrank', 'Schrank', 'M2 3.5h12v9H2zM8 3.5v9'], ['b:frei', 'Freier Block', 'M2.5 2.5h11v11h-11zM2.5 13.5l11-11']]]];
const swTool = () => tool === 'switch' || tool === 'dimmer', blockTool = () => tool.startsWith('b:');
let swFor = null; // Ziel, das ein neu platzierter Schalter gleich steuert
const HINTS = {
  switch: 'An die Wand klicken, an der der Schalter sitzen soll. Esc bricht ab.',
  dimmer: 'An die Wand klicken, an der der Dimmer sitzen soll. Esc bricht ab.',
  pick: 'Leuchten anklicken, die geschaltet werden sollen. Nochmal klicken entfernt sie. Esc beendet.',
  hand: 'Ziehen verschiebt den Plan. Das geht auch jederzeit mit Leertaste oder mittlerer Maustaste.',
  rect: 'Raum aufziehen. Genaue Maße: erste Ecke klicken, dann z. B. 4,5x3,2 tippen und Enter.',
  poly: 'Ecken nacheinander anklicken, Doppelklick oder Klick auf den Anfang schließt den Raum. Länge tippen und Enter geht auch.',
  wall: 'Anfang und Ende der Wand anklicken. Esc beendet.',
  door: 'Auf eine Wand klicken, um eine Tür oder einen Durchgang zu setzen.',
  win: 'Auf eine Wand klicken, um ein Fenster zu setzen. Esc bricht ab.',
  winfull: 'Auf eine Wand klicken, um ein bodentiefes Fenster zu setzen. Esc bricht ab.',
  mes: 'Zwei Punkte anklicken, um den Abstand zu messen.',
  ref: 'Zwei Punkte anklicken, deren Abstand du kennst, zum Beispiel eine bemaßte Wand.'
};
function setTool(t, lib = null) {
  if (is3() && (t !== 'sel' || lib)) setMode(flat); // gezeichnet und platziert wird im Plan
  tool = t; placing = lib; draft = null; guides = []; if (t !== 'sel' && t !== 'pick' || lib) sel = []; if (!swTool()) swFor = null;
  document.querySelectorAll('.tools button').forEach(b => b.classList.toggle('on', b.dataset.t === t && !lib));
  document.querySelectorAll('.item').forEach(b => b.classList.toggle('on', b.dataset.lib === lib));
  const L = lib && LIBMAP[lib];
  $('#hint').textContent = L ? (L.kind === 'line' ? 'Verlauf Punkt für Punkt anklicken, Doppelklick, Enter oder Esc beendet den Streifen.' : L.kind === 'track' ? 'Anfang und Ende der Schiene anklicken. Esc beendet.' : L.kind === 'wall' ? 'An eine Wand klicken. Esc beendet.' : `${L.name}: zum Platzieren klicken. Esc beendet.`) : blockTool() ? `${BLOCKS[t.slice(2)].name}: klicken für die Standardgröße oder in der gewünschten Größe aufziehen. Esc bricht ab.` : HINTS[t] || '';
  cv.style.cursor = t === 'hand' ? 'grab' : t === 'sel' && !lib ? 'default' : 'crosshair';
  if (t !== 'sel' || lib) started = true;
  refresh();
}
const lineTool = () => placing && isLine(LIBMAP[placing]);

function addRoom(pts) {
  if (Math.abs(polyArea(pts)) < .1) return false;
  const r = { id: uid(), name: 'Raum ' + (S.rooms.length + 1), pts, h: S.set.h, rho: .5, use: 'wohnen' };
  S.rooms.push(r); setTool('sel'); sel = [{ kind: 'rooms', id: r.id }]; commit(); return true;
}
function finishDraft() {
  if (!draft) return;
  const p = draft.pts.filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > .01);
  if (tool === 'poly') { if (p.length > 2) { draft = null; addRoom(p); } return; }
  if (lineTool()) { draft = null; if (p.length > 1) { const l = makeLight(placing); l.pts = p; S.lights.push(l); sel = [{ kind: 'lights', id: l.id }]; commit(); } else redraw(); }
}
function addPoint(p) {
  if (!draft) { draft = { pts: [p], cur: p, typed: '' }; redraw(); return; }
  const d = draft; d.typed = '';
  const last = d.pts[d.pts.length - 1];
  if (blockTool()) { const a = d.pts[0], w = Math.abs(p[0] - a[0]), h = Math.abs(p[1] - a[1]); if (w < .1 || h < .1) return; draft = null; addBlock(tool.slice(2), (p[0] + a[0]) / 2, (p[1] + a[1]) / 2, w, h); return; }
  if (tool === 'rect') { const a = d.pts[0]; if (Math.abs(p[0] - a[0]) < .1 || Math.abs(p[1] - a[1]) < .1) return; draft = null; addRoom([a, [p[0], a[1]], p, [a[0], p[1]]]); return; }
  if (Math.hypot(p[0] - last[0], p[1] - last[1]) < .01) return;
  if (tool === 'poly' && d.pts.length > 2 && Math.hypot(p[0] - d.pts[0][0], p[1] - d.pts[0][1]) < .01) { finishDraft(); return; }
  d.pts.push(p); d.cur = p;
  if (tool === 'wall') { S.walls.push({ id: uid(), a: last, b: p, ...(S.set.wt ? { t: S.set.wt } : {}) }); draft = { pts: [[...p]], cur: p, typed: '' }; commit(); }
  else if (tool === 'mes') { toast('Abstand: ' + fm(Math.hypot(p[0] - last[0], p[1] - last[1]))); $('#stInfo').textContent = 'Gemessen: ' + fm(Math.hypot(p[0] - last[0], p[1] - last[1])); draft = null; }
  else if (tool === 'ref') { draft = null; refDialog(last, p); }
  else if (lineTool() && LIBMAP[placing].kind === 'track') finishDraft();
  redraw();
}
function draftTarget(ev) {
  const free = tool === 'ref' || tool === 'mes', from = draft && draft.pts[draft.pts.length - 1];
  if (free) { guides = []; let q = [...mouse.w]; if (ev.shiftKey && from) Math.abs(q[0] - from[0]) > Math.abs(q[1] - from[1]) ? q[1] = from[1] : q[0] = from[0]; return q; }
  return snapPt(mouse.w, tool === 'rect' || blockTool() ? null : from, ev);
}

/* ===== Maus ===== */
const evPos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => {
  cv.focus(); const s = evPos(e); mouse = { s, w: toW(...s) }; const w = mouse.w;
  if (e.button === 2) return;
  try { cv.setPointerCapture(e.pointerId); } catch { /* Zeiger bereits losgelassen */ }
  if (e.button === 1 || space || tool === 'hand') { e.preventDefault(); drag = { t: 'pan', s, x: V.x, y: V.y }; cv.style.cursor = 'grabbing'; return; }
  if (placing && !lineTool()) {
    const l = makeLight(placing, w[0], w[1]); placeAt(l, w); guides = []; S.lights.push(l); sel = [{ kind: 'lights', id: l.id }]; commit(); return;
  }
  if (lineTool() || blockTool() || ['rect', 'poly', 'wall', 'mes', 'ref'].includes(tool)) { const fresh = !draft; addPoint(draftTarget(e)); if (fresh && draft && (tool === 'rect' || blockTool())) draft.down = s; return; }
  if (swTool()) {
    const q = { id: uid(), kind: tool, name: tool === 'dimmer' ? 'Dimmer' : 'Schalter', x: 0, y: 0, targets: swFor ? [swFor] : [] }, g = swFor && byId('groups', swFor);
    if (g) q.name = g.name; placeSwitch(q, w); S.switches.push(q); setTool('sel'); sel = [{ kind: 'switches', id: q.id }]; commit(); return;
  }
  if (tool === 'pick') {
    const l = hit(w), sw = selObjs('switches')[0]; if (!sw) { setTool('sel'); return; }
    if (l && l.kind === 'lights') { sw.targets = sw.targets.includes(l.id) ? sw.targets.filter(i => i !== l.id) : [...sw.targets, l.id]; commit(); } return;
  }
  if (['door', 'win', 'winfull'].includes(tool)) {
    const n = nearWall(w, 20 / V.k); if (!n) { toast('Bitte direkt auf eine Wand klicken.'); return; }
    const d = { id: uid(), x: n.x, y: n.y, rot: Math.atan2(n.b[1] - n.a[1], n.b[0] - n.a[0]) / RAD, w: .9, h: 2.1 };
    if (tool !== 'door') Object.assign(d, { win: true, w: tool === 'win' ? 1.2 : 1.6, z: tool === 'win' ? .9 : 0, h: Math.max(1.2, Math.min(2.2, scene.ceiling(n.x, n.y) - .1)) }); S.doors.push(d); setTool('sel'); sel = [{ kind: 'doors', id: d.id }]; commit(); return;
  }
  const h = handles().find(q => { const p = toS(q.p); return Math.hypot(p[0] - s[0], p[1] - s[1]) < 9; });
  if (h) { drag = { t: 'handle', h, geo: !['lights', 'switches'].includes(sel[0].kind) }; return; }
  const t = hit(w), was = t && sel.some(q => q.id === t.id);
  if ((e.shiftKey || e.ctrlKey || e.metaKey) && t && t.kind !== 'rooms') { sel = was ? sel.filter(q => q.id !== t.id) : [...sel, t]; refresh(); return; }
  if (t && (was || t.kind !== 'rooms')) {
    if (!was) sel = [t];
    const o = clone(S), ids = new Set(sel.map(q => q.id));
    for (const r of selObjs('rooms')) { // Inhalt des Raums wandert mit
      S.lights.forEach(l => inPoly(...lightPos(l), r.pts) && ids.add(l.id));
      S.walls.forEach(q => inPoly((q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, r.pts) && ids.add(q.id));
      S.blocks.forEach(b => inPoly(b.x, b.y, r.pts) && ids.add(b.id)); S.switches.forEach(q => inPoly(q.x, q.y, r.pts) && ids.add(q.id));
      S.doors.forEach(d => r.pts.some((a, i) => segNearest(d.x, d.y, a, r.pts[(i + 1) % r.pts.length]).d < .05) && ids.add(d.id));
    }
    const links = []; // angrenzende Wände gehen am Knotenpunkt mit
    for (const q of selObjs('walls')) {
      mounted(q).forEach(k => ids.add(k.id)); S.doors.forEach(k => segNearest(k.x, k.y, q.a, q.b).d < .05 && ids.add(k.id));
      if (!e.altKey) for (const n of S.walls) for (const k of ['a', 'b']) if (!ids.has(n.id) && segNearest(n[k][0], n[k][1], q.a, q.b).d < JOIN + (q.t || 0) / 2 && !links.some(m => m.id === n.id && m.k === k)) links.push({ id: n.id, k, p: [...n[k]] });
    }
    drag = { t: 'move', links, w, o, ids, main: t, geo: sel.some(q => !['lights', 'switches'].includes(q.kind)) }; refresh(); return;
  }
  drag = { t: 'box', a: w, b: w, room: t, s };
});
cv.addEventListener('pointermove', e => {
  const s = evPos(e); mouse = { s, w: toW(...s) }; const w = mouse.w, d = drag;
  if (!d) {
    if (draft) { draft.cur = draftTarget(e); if (tool === 'poly' && draft.pts.length > 2 && Math.hypot(...[0, 1].map(i => (w[i] - draft.pts[0][i]) * V.k)) < 10) draft.cur = [...draft.pts[0]]; }
    else if (tool === 'sel' && !placing) { const g = handles().some(q => { const p = toS(q.p); return Math.hypot(p[0] - s[0], p[1] - s[1]) < 9; }), t = hit(w); cv.style.cursor = space ? 'grab' : g || t && (t.kind !== 'rooms' || sel.some(q => q.id === t.id)) ? 'move' : 'default'; }
    statusBar(); if (draft || placing || swTool()) redraw(); return;
  }
  if (d.t === 'pan') { V.x = d.x - (s[0] - d.s[0]) / V.k; V.y = d.y - (s[1] - d.s[1]) / V.k; redraw(); return; }
  if (d.t === 'box') { d.b = w; redraw(); return; }
  if (d.t === 'handle') { const q = d.h.aim ? w : snapPt(w, d.h.other && d.h.other(), e, d.last || d.h.p); d.h.set(q); d.last = q; redraw(true); derive(); return; }
  if (d.t === 'move') {
    let dx = w[0] - d.w[0], dy = w[1] - d.w[1]; if (!d.on && Math.hypot(dx, dy) * V.k < 4) return; d.on = true;
    const g = S.set.snap, mo = d.o[d.main.kind].find(q => q.id === d.main.id);
    if (d.main.kind === 'lights' && !isLine(mo)) { const l = byId('lights', mo.id); placeAt(l, [mo.x + dx, mo.y + dy]); dx = l.x - mo.x; dy = l.y - mo.y; }
    else if (d.main.kind === 'doors' && sel.length === 1) {
      const n = nearWall(w, 1), o = byId('doors', mo.id); if (n) { o.x = n.x; o.y = n.y; o.rot = Math.atan2(n.b[1] - n.a[1], n.b[0] - n.a[0]) / RAD; } redraw(true); return;
    } else if (d.main.kind === 'switches' && sel.length === 1) { placeSwitch(byId('switches', mo.id), w); redraw(); return;
    } else if (g) { dx = Math.round(dx / g) * g; dy = Math.round(dy / g) * g; }
    const mv = p => [p[0] + dx, p[1] + dy];
    d.links.forEach(m => { byId('walls', m.id)[m.k] = mv(m.p); });
    for (const k of KINDS) d.o[k].forEach(o => {
      if (!d.ids.has(o.id)) return; const n = byId(k, o.id);
      if (o.pts) n.pts = o.pts.map(mv); else if (k === 'walls') { n.a = mv(o.a); n.b = mv(o.b); } else { n.x = o.x + dx; n.y = o.y + dy; }
    });
    redraw(true);
  }
});
cv.addEventListener('pointerup', e => {
  const d = drag; drag = null; guides = [];
  if (draft && draft.down) { const s = evPos(e); if (Math.hypot(s[0] - draft.down[0], s[1] - draft.down[1]) > 6) { mouse = { s, w: toW(...s) }; addPoint(draftTarget(e)); } else if (blockTool()) { const p = draft.pts[0]; draft = null; addBlock(tool.slice(2), ...p); } else draft.down = null; return; }
  if (!d) return;
  if (d.t === 'pan') { cv.style.cursor = tool === 'hand' ? 'grab' : 'default'; return; }
  if (d.t === 'box') {
    const b = bbox([d.a, d.b]);
    if (Math.hypot(...[0, 1].map(i => (d.b[i] - d.a[i]) * V.k)) < 5) sel = d.room ? [d.room] : [];
    else { const n = S.lights.filter(l => { const p = lightPos(l); return p[0] >= b.x0 && p[0] <= b.x1 && p[1] >= b.y0 && p[1] <= b.y1; }).map(l => ({ kind: 'lights', id: l.id })); sel = e.shiftKey || e.ctrlKey || e.metaKey ? [...sel, ...n.filter(q => !sel.some(s => s.id === q.id))] : n; }
    refresh(); return;
  }
  if (d.t === 'move' && !d.on && d.main.kind === 'switches' && sel.length === 1) { const q = byId('switches', d.main.id); if (q.kind === 'switch') toggleSw(q); else if (!q.targets.length) toggleSw(q); }
  commit();
});
cv.addEventListener('pointercancel', () => { drag = null; draft = null; guides = []; refresh(); });
cv.addEventListener('pointerleave', () => { mouse = null; if (!drag) { guides = []; redraw(); statusBar(); } });
cv.addEventListener('dblclick', () => { if (draft) { finishDraft(); return; } if (tool !== 'sel' || placing || !mouse) return; const t = hit(mouse.w), g = t && t.kind === 'lights' && byId('groups', byId('lights', t.id).grp); if (g) selLights(members(g)); });
cv.addEventListener('contextmenu', e => { e.preventDefault(); draft ? finishDraft() : placing || tool !== 'sel' ? setTool('sel') : 0; });
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(...evPos(e), Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * .0016)); }, { passive: false });

/* ===== Tastatur ===== */
function removeSel() { if (!sel.length) return; const ids = new Set(sel.map(s => s.id)); for (const k of KINDS) S[k] = S[k].filter(o => !ids.has(o.id)); sel = []; commit(); }
function shiftLight(l, dx, dy) { if (isLine(l)) l.pts = l.pts.map(p => [p[0] + dx, p[1] + dy]); else { l.x += dx; l.y += dy; } }
/* Gemeinsamer Versatz für alle Kopien, damit die Anordnung gleich bleibt: neben die Auswahl, möglichst in denselben Raum und ohne andere Leuchten zu treffen */
function copyShift(L, B) {
  if (L.length + B.length === 1) return L.length ? isLine(L[0]) ? [.5, .5] : [.5, 0] : [.3, .3];
  const C = L.map(lightPos), all = [...L.flatMap(l => isLine(l) ? l.pts : [[l.x, l.y]]), ...B.flatMap(blockPoly)], b = bbox(all), zone = p => { const q = cellAt(...p); return q < 0 ? -1 : G.zone[q]; };
  let gap = Infinity; C.forEach((p, i) => C.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (j > i && d > .05) gap = Math.min(gap, d); })); gap = clamp(gap, .5, 1.5);
  const w = b.x1 - b.x0, h = b.y1 - b.y0, down = [[0, h + gap], [0, -h - gap]], side = [[w + gap, 0], [-w - gap, 0]], half = [[0, gap / 2], [0, -gap / 2], [gap / 2, 0], [-gap / 2, 0]];
  const T = (w >= h ? [...down, ...side] : [...side, ...down]).concat(half), others = S.lights.map(lightPos);
  const good = ([x, y]) => all.every(p => !G.zones.length || zone(p) < 0 || zone([p[0] + x, p[1] + y]) === zone(p)) && C.every(p => others.every(o => Math.hypot(p[0] + x - o[0], p[1] + y - o[1]) > .15));
  return (T.find(good) || [.5, .5]).map(v => Math.round(v * 1000) / 1000);
}
/* Achse durch mehrere Leuchten: Richtung, Reihenfolge und größte Abweichung. Fast waagrecht oder senkrecht gilt als genau gerade */
function axisOf(L) {
  const P = L.map(lightPos), m = [0, 1].map(k => P.reduce((s, p) => s + p[k], 0) / P.length); let xx = 0, yy = 0, xy = 0;
  P.forEach(p => { const x = p[0] - m[0], y = p[1] - m[1]; xx += x * x; yy += y * y; xy += x * y; });
  let a = Math.atan2(2 * xy, xx - yy) / 2; const s = Math.round(a / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(a - s) < 3 * RAD) a = s;
  const u = [Math.cos(a), Math.sin(a)], it = L.map((l, i) => { const x = P[i][0] - m[0], y = P[i][1] - m[1]; return { l, p: P[i], t: x * u[0] + y * u[1], off: Math.abs(y * u[0] - x * u[1]) }; }).sort((a, b) => a.t - b.t);
  return { m, u, it, dev: Math.max(...it.map(q => q.off)), len: it[it.length - 1].t - it[0].t };
}
/* Leuchten auf ihre Achse setzen, gap = Abstand von Mitte zu Mitte. Ohne gap bleiben die beiden äußeren stehen */
function spread(L, gap) {
  const { m, u, it, len } = axisOf(L), n = it.length - 1, g = gap || len / n, t0 = (it[0].t + it[n].t) / 2 - g * n / 2, r = v => Math.round(v * 1e4) / 1e4;
  it.forEach((q, i) => shiftLight(q.l, r(m[0] + u[0] * (t0 + g * i) - q.p[0]), r(m[1] + u[1] * (t0 + g * i) - q.p[1])));
}
function arrangePanel(L) {
  const { it, dev, len } = axisOf(L), n = it.length - 1;
  if (dev > .3 || len < .1) return sect('Abstände', el('p', { class: 'note' }, 'Zum Ausrichten Leuchten auswählen, die ungefähr auf einer Achse liegen.'));
  const gaps = it.slice(1).map((q, i) => q.t - it[i].t), even = gaps.every(g => Math.abs(g - len / n) < .005) && dev < .005;
  return sect('Abstände', el('div', { class: 'row', style: 'margin-top:0' }, live(btn(even ? '✓ Gleichmäßig auf einer Achse' : n > 1 ? 'Gleichmäßig auf der Achse verteilen' : 'Gerade ausrichten', () => { spread(L); commit(); }), b => { b.disabled = even; })),
    field('Abstand Mitte zu Mitte', () => gaps.every(g => Math.abs(g - len / n) < .005) ? len / n : null, v => spread(L, v), { unit: 'm', min: .05, max: 50, d: 3 }),
    el('p', { class: 'note' }, n > 1 ? 'Beim Verteilen bleiben die beiden äußeren Leuchten an ihrem Platz. Mit einem festen Abstand bleibt die Mitte der Reihe stehen.' : 'Die Mitte zwischen beiden Leuchten bleibt stehen.'));
}
function duplicate() {
  const L = selObjs('lights'), B = selObjs('blocks'); if (!L.length && !B.length) return;
  const [dx, dy] = copyShift(L, B), grp = new Map(); // vollständig ausgewählte Gruppen werden mitkopiert
  S.groups.filter(g => { const M = members(g); return M.length > 1 && M.every(isSel); }).forEach(g => { const c = { ...g, id: uid(), name: g.name + ' (Kopie)' }; grp.set(g.id, c.id); S.groups.push(c); });
  const n = L.map(l => { const c = clone(l); c.id = uid(); if (grp.has(l.grp)) c.grp = grp.get(l.grp); shiftLight(c, dx, dy); return c; });
  const b = B.map(q => ({ ...q, id: uid(), x: q.x + dx, y: q.y + dy }));
  S.lights.push(...n); S.blocks.push(...b); sel = [...n.map(l => ({ kind: 'lights', id: l.id })), ...b.map(q => ({ kind: 'blocks', id: q.id }))]; commit();
}
addEventListener('keydown', e => {
  if ($('#dlg').open || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  const k = e.key.toLowerCase(), m = e.ctrlKey || e.metaKey;
  if (m) {
    const f = { z: () => stepHist(e.shiftKey ? 1 : -1), y: () => stepHist(1), d: duplicate, s: saveFile, g: () => { const L = selObjs('lights'); if (L.length > 1 && !selGroup()) makeGroup(L); }, a: () => { sel = S.lights.map(l => ({ kind: 'lights', id: l.id })); refresh(); } }[k];
    if (f) { e.preventDefault(); f(); } return;
  }
  if (moveKey(e)) return;
  if (draft && /^[\d,.x*]$/.test(k) && tool !== 'ref' && tool !== 'mes') { draft.typed += k; redraw(); return; }
  if (draft && k === 'backspace') { if (draft.typed) draft.typed = draft.typed.slice(0, -1); else if (draft.pts.length > 1) draft.pts.pop(); else draft = null; redraw(); return; }
  if (k === 'enter' && draft) {
    e.preventDefault(); const t = draft.typed; if (!t) { finishDraft(); return; }
    const a = draft.pts[draft.pts.length - 1], c = draft.cur, sg = v => v < 0 ? -1 : 1;
    if (tool === 'rect') { const [p, q] = t.split(/[x*]/).map(num); if (p > 0 && q > 0) { draft.down = null; addPoint([a[0] + p * sg(c[0] - a[0]), a[1] + q * sg(c[1] - a[1])]); } else toast('Bitte Breite und Tiefe angeben, zum Beispiel 4,5x3,2.'); }
    else { const v = num(t), L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (v > 0 && L > 0) addPoint([a[0] + (c[0] - a[0]) / L * v, a[1] + (c[1] - a[1]) / L * v]); }
    return;
  }
  if (k === 'escape') { if (draft && lineTool()) { finishDraft(); setTool('sel'); } else if (draft) { // Streifen und Schienen bleiben, wie sie bis hierher gezeichnet sind
    draft = null; guides = []; redraw(); } else if (tool !== 'sel' || placing) setTool('sel'); else { sel = []; refresh(); } return; }
  if (e.target.type === 'range') return;
  if (k === ' ' && e.target.tagName !== 'BUTTON') { space = true; cv.style.cursor = 'grab'; e.preventDefault(); return; }
  if (k === 'delete' || k === 'backspace') { removeSel(); return; }
  if (k.startsWith('arrow') && sel.length && e.target === cv) {
    e.preventDefault(); const q = e.shiftKey ? .5 : S.set.snap || .01, dx = k === 'arrowleft' ? -q : k === 'arrowright' ? q : 0, dy = k === 'arrowup' ? -q : k === 'arrowdown' ? q : 0;
    selObjs('lights').forEach(l => { if (isLine(l)) l.pts = l.pts.map(p => [p[0] + dx, p[1] + dy]); else { l.x += dx; l.y += dy; } }); [...selObjs('blocks'), ...selObjs('switches')].forEach(q => { q.x += dx; q.y += dy; }); commit(); return;
  }
  const t = TOOLS.find(q => q[3].toLowerCase() === k); if (t) startTool(t[0]);
});
addEventListener('keyup', e => { if (e.key === ' ') { space = false; if (!drag) cv.style.cursor = tool === 'sel' && !placing ? 'default' : 'crosshair'; } });
function startTool(t) { if (t === 'ref' && !S.bg) { toast('Lade zuerst einen Plan hoch, den du ausmessen möchtest.'); return; } setTool(t); }

/* ===== Eigenschaften ===== */
const right = $('#right'); let deriveFns = [];
function derive() { deriveFns.forEach(f => f()); }
function field(name, get, set, o = {}) {
  const v = get(), d = o.d, show = x => x == null ? '' : short(d != null ? +x.toFixed(d) : x);
  const inp = el('input', { type: 'text', inputMode: 'decimal', value: show(v), placeholder: v == null ? 'gemischt' : '', 'aria-label': name });
  const apply = (x, done) => { x = clamp(x, o.min ?? 0, o.max ?? 1e6); set(x); if (range) range.value = x; mark(x); if (done) commit(); else redraw(true); return x; };
  inp.addEventListener('change', () => { const x = num(inp.value); if (Number.isNaN(x)) { inp.value = show(get()); toast('Bitte eine Zahl eingeben.'); return; } inp.value = show(apply(x, true)); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); });
  let range = null, chips = null;
  if (o.step) {
    range = el('input', { type: 'range', min: o.min ?? 0, max: o.smax ?? o.max, step: o.step, 'aria-label': name });
    range.value = v ?? 0;
    range.addEventListener('input', () => { inp.value = show(apply(+range.value)); }); range.addEventListener('change', () => commit());
  }
  if (o.chips) chips = el('div', { class: 'chips' }, o.chips.map(c => el('button', { 'data-v': c, onclick: () => { inp.value = show(apply(c, true)); } }, short(c) + (o.unit === '°' ? '°' : ''))));
  const mark = x => chips && [...chips.children].forEach(b => b.classList.toggle('on', +b.dataset.v === x));
  mark(v);
  return el('div', { class: 'f' }, el('label', {}, name), el('div', { class: 'u' }, inp, el('em', {}, o.unit || '')), range, chips);
}
function textField(name, get, set) { const i = el('input', { type: 'text', value: get() ?? '', 'aria-label': name }); i.addEventListener('change', () => { set(i.value.trim() || get()); commit(); }); return el('div', { class: 'f t' }, el('label', {}, name), i); }
function selectField(name, opts, get, set) { const i = el('select', { 'aria-label': name }, opts.map(([v, t]) => el('option', { value: v }, t))); i.value = get(); i.addEventListener('change', () => { set(i.value); commit(); }); return el('div', { class: 'f t' }, el('label', {}, name), i); }
function check(name, get, set) { const i = el('input', { type: 'checkbox', checked: get() }); i.addEventListener('change', () => { set(i.checked); commit(); }); return el('label', { class: 'chk' }, i, el('span', {}, name)); }
const btn = (t, f, c) => el('button', { onclick: f, class: c || '' }, t);
const sect = (t, ...k) => el('section', {}, t ? el('h2', {}, t) : null, ...k);
const live = (node, f) => { deriveFns.push(() => f(node)); f(node); return node; };
const dl = rows => rows.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]);

function refresh() {
  document.title = S.name + ' – Lichtplanung';
  if (document.activeElement !== $('#pname')) $('#pname').value = S.name;
  $('#bUndo').disabled = hi <= 0; $('#bRedo').disabled = hi >= hist.length - 1;
  $('#start').hidden = picking || started || !isEmpty();
  if (dirtyCalc || !R) { dirtyCalc = false; }
  recalc(); renderLegend(); deriveFns = [];
  const top = right.scrollTop, act = document.activeElement, keep = right.contains(act) && act.getAttribute('aria-label');
  const L = selObjs('lights'), r = selObjs('rooms'), w = selObjs('walls'), d = selObjs('doors'), b = selObjs('blocks'), q = selObjs('switches');
  right.replaceChildren(...(L.length ? lightPanel(L) : r.length === 1 ? roomPanel(r[0]) : d.length === 1 ? doorPanel(d[0]) : b.length === 1 ? blockPanel(b[0]) : q.length === 1 ? switchPanel(q[0]) : w.length && w.length === sel.length ? wallPanel(w) : sel.length ? [sect('Auswahl', el('p', { class: 'note' }, `${sel.length} ${sel.length === 1 ? 'Element' : 'Elemente'} ausgewählt.`), btn('Löschen', removeSel, 'danger'))] : projectPanel()));
  right.scrollTop = top;
  switchList(); groupList();
  if (keep) { const n = [...right.querySelectorAll('[aria-label]')].find(q => q.getAttribute('aria-label') === keep && q.type === act.type); if (n) n.focus(); }
  redraw(); statusBar();
}
/* Schalter und Gruppen, immer sichtbar. Beim Überfahren leuchten die zugehörigen Leuchten im Plan auf */
let hot = null, groupsOpen = false; const openGrp = new Set(); // Gruppen-Sektion anfangs eingeklappt
const setHot = L => { hot = L && L.map(l => l.id); redraw(); };
const hover = (n, lamps) => { n.addEventListener('mouseenter', () => setHot(lamps())); n.addEventListener('mouseleave', () => setHot(null)); return n; };
function fill(n, ...kids) { // Inhalt ersetzen, Fokus und Scrollstand behalten
  const act = document.activeElement, keep = n.contains(act) && act.getAttribute('aria-label'), old = n.querySelector('ul'), top = old ? old.scrollTop : 0;
  n.replaceChildren(...kids.filter(Boolean)); const ul = n.querySelector('ul'); if (ul) ul.scrollTop = top;
  if (keep) { const k = [...n.querySelectorAll('[aria-label]')].find(q => q.getAttribute('aria-label') === keep); if (k) k.focus({ preventScroll: true }); }
}
function dimRow(name, get, set) {
  const r = el('input', { type: 'range', min: 0, max: 100, step: 5, 'aria-label': name }), p = el('output', {}, Math.round(get()) + ' %'); r.value = get();
  r.addEventListener('input', () => { set(+r.value); p.textContent = r.value + ' %'; redraw(true); }); r.addEventListener('change', () => commit());
  return el('div', { class: 'dim' }, r, p);
}
function switchList() {
  const n = $('#switches'); n.hidden = !S.lights.length && !S.switches.length;
  const pick = q => { sel = [{ kind: 'switches', id: q.id }]; refresh(); };
  const tile = q => {
    const T = targetsOf(q), v = T.length > 0 && swOn(q), dimmer = q.kind === 'dimmer', t = T.map(k => k.kind ? lampName(k) : k.name).join(', '), press = () => { if (!T.length) { pick(q); toast('Noch nichts zugewiesen. Wähle unten eine Gruppe oder Leuchte aus.'); return; } toggleSw(q); commit(); };
    const b = el('button', { class: 'press', type: 'button', role: 'switch', 'aria-checked': v, 'aria-label': `${dimmer ? 'Dimmer' : 'Schalter'} ${q.name}`, title: T.length ? `${q.name}: ${v ? 'an' : 'aus'}, schaltet ${t}` : `${q.name}: noch nichts zugewiesen`, onclick: press }, el('i'), el('strong', {}, q.name));
    return hover(el('li', { class: [v ? 'lit' : '', T.length ? '' : 'none', dimmer ? 'wide' : '', isSel(q) ? 'on' : ''].join(' ') }, b, dimmer && T.length ? dimRow(q.name + ' Helligkeit', () => T[0].dim, x => setDim(q, x)) : null, el('button', { class: 'edit', type: 'button', 'aria-label': q.name + ' bearbeiten', title: 'Bearbeiten', onclick: () => pick(q) }, '⋯')), () => T.flatMap(lampsOf));
  };
  fill(n, el('div', { class: 'head' }, el('h2', {}, 'Schalter und Dimmer'), btn('Alles an', () => { S.lights.forEach(l => { l.on = true; }); commit(); }), btn('Alles aus', () => { S.lights.forEach(l => { l.on = false; }); commit(); })),
    S.switches.length ? el('ul', {}, S.switches.map(tile)) : el('p', { class: 'note' }, 'Noch keine Schalter. Wähle links „Schalter“ oder „Dimmer“ und klicke im Plan auf eine Wand.'));
}
function groupList() {
  const n = $('#groups'), cur = selGroup(), free = S.lights.filter(l => !l.grp); n.hidden = !S.lights.length;
  const row = g => {
    const M = members(g), names = [...new Set(M.map(l => l.name))], open = openGrp.has(g.id);
    const body = el('div', { class: 'body' }, el('small', {}, `${M.length} × ${names.length === 1 ? names[0] : 'verschiedene Leuchten'}`), dimRow(g.name + ' dimmen', () => g.dim, v => { g.dim = v; }), btn('Auswählen und bearbeiten', () => selLights(M))); body.hidden = !open;
    const name = el('button', { class: 'name', type: 'button', 'aria-expanded': open, 'aria-label': 'Gruppe ' + g.name, onclick: () => { const o = !openGrp.has(g.id); o ? openGrp.add(g.id) : openGrp.delete(g.id); body.hidden = !o; name.setAttribute('aria-expanded', o); } }, el('strong', {}, g.name), g.dim < 100 ? el('small', {}, Math.round(g.dim) + ' %') : null);
    return hover(el('li', { class: cur === g ? 'on' : '' }, name, power(() => isOn(g), v => setOn(g, v), g.name + ' schalten'), body), () => M);
  };
  const sum = live(el('small', { title: 'Eingeschaltete Leuchten und Leistung' }), n => { const a = S.lights.filter(l => level(l, S) > 0); n.textContent = `${a.length} von ${S.lights.length} an, ${fmt(a.reduce((p, l) => p + wattOf(l) * level(l, S), 0), 0)} W`; });
  const head = el('div', { class: 'head' }, el('h2', {}, el('button', { class: 'name', type: 'button', 'aria-expanded': groupsOpen, 'aria-label': 'Gruppen auf- oder zuklappen', onclick: () => { groupsOpen = !groupsOpen; groupList(); } }, S.groups.length ? `Gruppen (${S.groups.length})` : 'Gruppen')), sum);
  n.classList.toggle('shut', !groupsOpen); if (!groupsOpen) { fill(n, head); return; }
  fill(n, head,
    S.groups.length ? el('ul', {}, S.groups.map(row)) : el('p', { class: 'note' }, 'Noch keine Gruppen. Klicke Leuchten mit gedrückter Strg-Taste an und gib ihnen unten einen Gruppennamen.'),
    S.groups.length && free.length ? btn(`${free.length} ${free.length === 1 ? 'Leuchte' : 'Leuchten'} ohne Gruppe auswählen`, () => selLights(free), 'free') : null);
}
/* Ein/Aus wie ein Lichtschalter */
function power(get, set, name = 'Licht') {
  return live(el('button', { class: 'power', type: 'button', role: 'switch', 'aria-label': name, onclick: () => { set(!get()); commit(); } }, el('i'), el('span')), n => { const v = get(); n.setAttribute('aria-checked', v); n.classList.toggle('on', v); n.lastChild.textContent = v ? 'An' : 'Aus'; });
}
const lampName = l => { const same = S.lights.filter(q => q.name === l.name); return same.length > 1 ? `${l.name} (${same.indexOf(l) + 1})` : l.name; };
/* Verschiedene Leuchten lassen sich nicht gemeinsam einstellen, nur schalten und dimmen */
const sameType = L => L.every(l => l.lib === L[0].lib);
function groupPanel(L) {
  const g = selGroup(), list = el('div', { class: 'list' }, L.map(l => btn([el('span', {}, lampName(l)), el('small', {}, l.on ? '' : 'aus')], () => selLights([l])))), out = [];
  if (g) out.push(sect('Gruppe', textField('Name', () => g.name, v => { g.name = v; }), power(() => isOn(g), v => setOn(g, v), 'Gruppe schalten'),
    field('Gruppe dimmen', () => g.dim, v => { g.dim = v; }, { unit: '%', max: 100, step: 5, d: 0 }),
    el('div', { class: 'row' }, btn('Schalter setzen', () => { const id = g.id; swFor = id; setTool('switch'); }), btn('Dimmer setzen', () => { const id = g.id; swFor = id; setTool('dimmer'); })),
    el('div', { class: 'row' }, btn('Gruppe auflösen', () => { L.forEach(l => { l.grp = null; }); commit(); }))));
  else {
    const i = el('input', { type: 'text', placeholder: 'Name, z. B. Küche', 'aria-label': 'Gruppenname' }), go = () => makeGroup(L, i.value.trim());
    i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    out.push(sect(`${L.length} Leuchten ausgewählt`, el('div', { class: 'join' }, i, btn('Gruppe erstellen', go, 'primary')),
      L.some(l => l.grp) ? el('p', { class: 'note' }, 'Einige Leuchten gehören schon zu einer Gruppe und wechseln dann in die neue.') : null,
      power(() => L.some(l => l.on), v => L.forEach(l => { l.on = v; }), 'Auswahl schalten')));
  }
  out.push(arrangePanel(L));
  return { head: out, list: sect('Leuchten', list) };
}
function stairFields(b, F) {
  const cm = v => fmt(v * 100, 1) + ' cm';
  return sect('Treppe', textField('Name', () => b.name, v => { b.name = v; }),
    F('Höhe', 'h', { unit: 'm', min: .1, max: 10, d: 3 }), F('Anzahl Steigungen', 'stg', { min: 2, max: 60, d: 0 }),
    F(b.round ? 'Durchmesser längs' : 'Länge', 'w', { unit: 'm', min: .2, max: 30, d: 3 }), F(b.round ? 'Durchmesser quer' : b.stair === 'gerade' ? 'Breite' : 'Breite gesamt', 'd', { unit: 'm', min: .2, max: 30, d: 3 }),
    ['l', 'u'].includes(b.stair) ? F('Laufbreite', 'lw', { unit: 'm', min: .2, max: 5, d: 2 }) : null, F('Drehung', 'rot', { unit: '°', max: 360, step: 5, d: 0 }),
    el('div', { class: 'row' }, btn('Um 90° drehen', () => { b.rot = (b.rot + 90) % 360; commit(); }), b.stair === 'gerade' ? btn('Richtung umkehren', () => { b.rot = (b.rot + 180) % 360; commit(); }) : btn('Spiegeln', () => { b.flip = !b.flip; commit(); })),
    live(el('p', { class: 'note' }), n => {
      const m = Math.max(1, Math.round(b.stg) - 1), lw = Math.min(b.lw, b.w - .1, b.stair === 'u' ? b.d / 2 : b.d - .1), s = b.h / (m + 1), a = b.stair === 'gerade' ? b.w / m : b.stair === 'wendel' ? 330 * RAD / m * (b.w + b.d) / 4 * .66 : (b.stair === 'l' ? b.w + b.d - 2 * lw : 2 * (b.w - lw)) / Math.max(1, m - 1), k = 2 * s + a;
      n.textContent = `Steigung ${cm(s)}, Auftritt ${cm(a)}${b.stair === 'wendel' ? ' in der Lauflinie' : ''}. ${k >= .59 && k <= .65 ? 'Das Schrittmaß ist bequem.' : `Bequem wäre ein Schrittmaß von 59 bis 65 cm, hier sind es ${cm(k)}.`} Der Pfeil im Plan zeigt nach oben. Stufen knapp unter der Decke zählen nicht zum Mittelwert.`;
    }), reachesTop(b) ? check('Öffnung in der Decke', () => b.hole !== false, v => { b.hole = v; }) : el('p', { class: 'note' }, 'Die Treppe endet unter der Decke, deshalb bleibt die Decke geschlossen.'),
    live(el('p', { class: 'note bad' }), n => { const k = S.lights.filter(l => l.mount === 'ceil' && inHole(...lightPos(l)) && zoneOf(l) >= 0).length; n.hidden = !k; n.textContent = `▲ ${k === 1 ? 'Eine Leuchte hängt' : k + ' Leuchten hängen'} in der Deckenöffnung. Verschiebe ${k === 1 ? 'sie' : 'diese'} oder schalte die Öffnung aus.`; }),
    F('Richtwert auf den Stufen', 'goal', { unit: 'lx', max: 5000, d: 0 }));
}
function blockPanel(b) {
  const i = S.blocks.indexOf(b), F = (n, k, o) => field(n, () => b[k], v => { b[k] = v; }, o);
  return [sect(b.stair ? 'Licht auf den Stufen' : 'Licht auf der Oberseite', live(el('div'), n => {
    if (G.tall[i]) { n.replaceChildren(el('p', { class: 'note' }, 'Der Block reicht bis zur Decke. Er wirft Schatten, hat aber keine beleuchtete Oberseite und wird nicht bewertet.')); return; }
    const s = R.top[i]; if (!s) return; const g = b.goal, st = !g ? null : s.avg < g * S.set.lo / 100 ? ['bad', `▲ zu dunkel, Richtwert ${g} Lux`] : s.avg > g * S.set.hi / 100 ? ['bad', `▲ zu hell, Richtwert ${g} Lux`] : ['good', `✓ passend, Richtwert ${g} Lux`];
    n.replaceChildren(el('div', { class: 'big' }, `${Math.round(s.avg)} `, el('small', {}, 'Lux im Mittel')), st ? el('p', { class: 'note ' + st[0] }, st[1]) : '', el('dl', { class: 'res' }, ...dl([['Dunkelste Stelle', Math.round(s.min) + ' lx'], ['Hellste Stelle', Math.round(s.max) + ' lx']])));
  })), b.stair ? stairFields(b, F) : sect('Block', textField('Name', () => b.name, v => { b.name = v; }),
    F('Höhe', 'h', { unit: 'm', min: .01, max: 10, smax: 2.5, step: .01, d: 3 }), F(b.round ? 'Durchmesser längs' : 'Breite', 'w', { unit: 'm', min: .1, max: 30, d: 3 }), F(b.round ? 'Durchmesser quer' : 'Tiefe', 'd', { unit: 'm', min: .1, max: 30, d: 3 }),
    F('Drehung', 'rot', { unit: '°', max: 360, step: 5, d: 0 }), F('Richtwert Oberseite', 'goal', { unit: 'lx', max: 5000, d: 0 }), el('p', { class: 'note' }, 'Beim Richtwert 0 wird die Oberseite in der Hell/Dunkel-Ansicht nicht bewertet.')),
    sect(null, el('div', { class: 'row' }, btn('Duplizieren', duplicate), btn('Löschen', removeSel, 'danger')))];
}
function switchPanel(q) {
  const T = targetsOf(q), free = S.groups.filter(g => !q.targets.includes(g.id)), add = el('select', { 'aria-label': 'Gruppe zuweisen' }, el('option', { value: '' }, free.length ? 'Gruppe auswählen …' : S.groups.length ? 'Alle Gruppen zugewiesen' : 'Noch keine Gruppen vorhanden'), free.map(g => el('option', { value: g.id }, g.name)));
  add.disabled = !free.length;
  add.addEventListener('change', () => { if (add.value) { const g = byId('groups', add.value); if (/^(Schalter|Dimmer)$/.test(q.name) && !q.targets.length) q.name = g.name; q.targets.push(g.id); commit(); } });
  return [sect(q.kind === 'dimmer' ? 'Dimmer' : 'Lichtschalter', textField('Name', () => q.name, v => { q.name = v; }),
    T.length ? power(() => swOn(q), v => targetsOf(q).forEach(t => setOn(t, v)), 'Schalten') : null,
    T.length && q.kind === 'dimmer' ? field('Helligkeit', () => T[0].dim, v => setDim(q, v), { unit: '%', max: 100, step: 1, chips: [25, 50, 75, 100], d: 0 }) : null),
  sect('Schaltet', T.length ? el('div', { class: 'list' }, T.map(t => el('div', {}, btn([el('span', {}, t.kind ? lampName(t) : t.name), el('small', {}, t.kind ? 'Leuchte' : `Gruppe, ${members(t).length} Leuchten`)], () => selLights(lampsOf(t))), el('button', { class: 'x', 'aria-label': 'Zuweisung entfernen', title: 'Zuweisung entfernen', onclick: () => { q.targets = q.targets.filter(i => i !== t.id); commit(); } }, '×')))) : el('p', { class: 'note bad' }, '▲ Noch nichts zugewiesen'),
    el('div', { class: 'row' }, add), el('div', { class: 'row' }, tool === 'pick' ? btn('Fertig', () => setTool('sel'), 'primary') : btn('Einzelne Leuchte im Plan anklicken', () => setTool('pick')))),
  sect(null, el('p', { class: 'note' }, q.kind === 'dimmer' ? 'Klick auf den Dimmer im Plan öffnet den Regler.' : 'Klick auf den Schalter im Plan schaltet das Licht. Mehrere Schalter dürfen dieselbe Gruppe steuern.'), btn('Löschen', removeSel, 'danger'))];
}
/* Regler direkt am Dimmer im Plan */
const pop = $('#dimpop'), popR = pop.querySelector('input'), popB = pop.querySelector('button'), popT = pop.querySelector('span');
const popSw = () => !is3() && sel.length === 1 && sel[0].kind === 'switches' && tool === 'sel' && !(drag && drag.on) ? selObjs('switches').find(q => q.kind === 'dimmer' && targetsOf(q).length) : null;
function placePop() {
  const q = popSw(); pop.hidden = !q; if (!q) return;
  const s = toS([q.x, q.y]), [w, h] = css(), v = targetsOf(q)[0].dim;
  pop.style.left = clamp(s[0] - 95, 8, w - 200) + 'px'; pop.style.top = (s[1] > h - 110 ? s[1] - 66 : s[1] + 32) + 'px';
  popR.value = v; popT.textContent = Math.round(v) + ' %'; popB.textContent = swOn(q) ? 'Aus' : 'An';
}
popR.addEventListener('input', () => { const q = popSw(); if (q) { setDim(q, +popR.value); redraw(true); } });
popR.addEventListener('change', commit);
popB.addEventListener('click', () => { const q = popSw(); if (q) { toggleSw(q); commit(); } });

function shared(L, k) { return L.every(l => l[k] === L[0][k]) ? L[0][k] : null; }
function lightPanel(L) {
  const l = L[0], one = L.length === 1, grp = one ? null : groupPanel(L);
  if (!one && !sameType(L)) return [...grp.head, sect('Eigenschaften', el('p', { class: 'note' }, 'Hier sind verschiedene Leuchten zusammengefasst. Klicke auf eine einzelne Leuchte, um ihre Eigenschaften zu ändern.')), grp.list, sect(null, el('div', { class: 'row' }, btn('Duplizieren', duplicate), btn('Löschen', removeSel, 'danger')))];
  const all = (k, v) => L.forEach(q => { q[k] = v; }), F = (n, k, o) => field(n, () => shared(L, k), v => all(k, v), o);
  const kinds = new Set(L.map(q => q.kind)), same = kinds.size === 1, per = same && l.kind === 'line' ? '/m' : '';
  const g1 = one && l.grp && byId('groups', l.grp);
  const main = sect(one ? null : 'Eigenschaften aller Leuchten',
    one ? textField('Name', () => l.name, v => { l.name = v; }) : el('p', { class: 'note' }, `Änderungen gelten für alle ${L.length} Leuchten.`),
    one ? power(() => l.on, v => { l.on = v; }, 'Leuchte schalten') : null,
    one && S.groups.length ? selectField('Gruppe', [['', 'keine'], ...S.groups.map(q => [q.id, q.name])], () => l.grp || '', v => { l.grp = v || null; }) : null,
    g1 ? el('div', { class: 'row' }, btn(`Ganze Gruppe auswählen (${members(g1).length})`, () => selLights(members(g1)))) : null,
    g1 && g1.dim < 100 ? el('p', { class: 'note' }, `Die Gruppe ist zusätzlich auf ${Math.round(g1.dim)} % gedimmt.`) : null,
    F(same && l.kind === 'track' ? 'Lichtstrom je Strahler' : 'Lichtstrom', 'lm', { unit: 'lm' + per, min: 0, max: 50000, smax: 5000, step: 50, d: 0 }),
    F('Leistung', 'w', { unit: 'W' + per, max: 2000, d: 1 }),
    F('Abstrahlwinkel', 'ang', { unit: '°', min: 5, max: 180, step: 1, chips: [15, 24, 36, 60, 90, 120], d: 0 }),
    F('Farbtemperatur', 'cct', { unit: 'K', min: 1800, max: 6500, step: 100, chips: [2200, 2700, 3000, 4000], d: 0 }),
    F('Gedimmt auf', 'dim', { unit: '%', max: 100, step: 5, d: 0 }));
  const pos = sect('Montage');
  if (L.every(q => q.mount === 'ceil')) pos.append(F('Abstand zur Decke', 'drop', { unit: 'm', max: 10, smax: 2.5, step: .05, d: 2 }));
  if (L.every(q => q.mount === 'abs')) pos.append(F('Höhe über Boden', 'z', { unit: 'm', min: .05, max: 20, smax: 3, step: .05, d: 2 }));
  if (same && l.kind === 'spot') pos.append(F('Neigung', 'tilt', { unit: '°', max: 80, smax: 60, step: 1, d: 0 }), F('Richtung', 'rot', { unit: '°', max: 360, step: 5, d: 0 }), el('p', { class: 'note' }, 'Geneigte Spots kannst du auch am runden Griff im Plan ausrichten.'));
  if (same && l.kind === 'line') {
    const t = shared(L, 'tilt'), aim = v => { L.forEach(q => { if (v === 90 && !(q.tilt > 0 && q.tilt < 180)) q.side = wallSide(q); q.tilt = v; }); commit(); };
    pos.append(el('h3', {}, 'Lichtrichtung'), el('div', { class: 'seg' }, [[0, 'Nach unten'], [90, 'Zur Seite'], [180, 'Nach oben']].map(([v, n]) => el('button', { class: t === v ? 'on' : '', 'aria-pressed': t === v, onclick: () => aim(v) }, n))),
      field('Winkel', () => t, v => { L.forEach(q => { if (v > 0 && !(q.tilt > 0)) q.side = wallSide(q); q.tilt = v; }); }, { unit: '°', max: 180, step: 5, d: 0 }),
      L.some(q => q.tilt > 0 && q.tilt < 180) ? el('div', { class: 'row' }, btn('Seite wechseln', () => { L.forEach(q => { q.side = -(q.side || 1); }); commit(); })) : '',
      el('p', { class: 'note' }, '0° strahlt nach unten, 90° waagerecht zur Seite, 180° nach oben. Der Pfeil im Plan zeigt zur beleuchteten Seite.'),
      L.some(q => q.tilt > 90 && q.mount === 'ceil' && q.drop < .05) ? el('p', { class: 'note bad' }, 'Direkt an der Decke kann das Licht nicht nach oben. Gib dem Streifen etwas Abstand zur Decke.') : '');
  }
  if (same && l.kind === 'area') pos.append(F('Länge', 'sx', { unit: 'm', min: .05, max: 5, d: 2 }), L.some(q => q.tube) ? '' : F('Breite', 'sy', { unit: 'm', min: .05, max: 5, d: 2 }), F('Drehung', 'rot', { unit: '°', max: 360, step: 5, d: 0 }), el('div', { class: 'row' }, btn('Um 90° drehen', () => { L.forEach(q => { q.rot = (q.rot + 90) % 360; }); commit(); })));
  if (same && l.kind === 'round') pos.append(F('Durchmesser', 'sx', { unit: 'm', min: .05, max: 3, d: 2 }));
  if (same && !['spot', 'track'].includes(l.kind) && !(l.kind === 'line' && L.every(q => q.tilt > 0 && !q.up))) pos.append(field('Lichtanteil nach oben', () => { const v = shared(L, 'up'); return v == null ? v : v * 100; }, v => all('up', v / 100), { unit: '%', max: 100, step: 5, d: 0 }));
  if (one && l.kind === 'track') {
    pos.append(field('Anzahl Strahler', () => l.heads.length, v => { v = Math.round(v); while (l.heads.length < v) l.heads.push({ ...l.heads[l.heads.length - 1] }); l.heads.length = v; }, { min: 1, max: 20, d: 0 }));
    l.heads.forEach((h, i) => pos.append(el('h3', {}, 'Strahler ' + (i + 1)), field(`Neigung ${i + 1}`, () => h.tilt, v => { h.tilt = v; }, { unit: '°', max: 80, smax: 60, step: 1, d: 0 }), field(`Richtung ${i + 1}`, () => h.rot, v => { h.rot = v; }, { unit: '°', max: 360, step: 5, d: 0 })));
  }
  const act = sect(null, el('div', { class: 'row' }, btn('Duplizieren', duplicate), btn('Löschen', removeSel, 'danger')));
  if (!one) return [...grp.head, main, pos, grp.list, act];
  const res = sect('Licht auf ' + (surfaceAt(lightPos(l)).b ? '„' + surfaceAt(lightPos(l)).b.name + '“' : S.set.plane ? 'Tischhöhe' : 'dem Boden'), live(el('div'), n => section(n, l)), live(el('dl', { class: 'res', style: 'margin-top:8px' }), n => n.replaceChildren(...dl(lightFacts(l)))));
  return [res, main, pos, act];
}
/* Seite des Streifens, auf der die nächste Wand liegt: 1 = rechts vom gezeichneten Verlauf, -1 = links */
function wallSide(l) {
  let best = l.side || 1, bd = Infinity, g = scene.seg; const P = l.pts.slice(1).map((b, i) => [l.pts[i], b]).sort((p, q) => lineLen(q) - lineLen(p))[0], w = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), m = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];
  for (const s of [1, -1]) {
    const dx = Math.cos(w + s * Math.PI / 2), dy = Math.sin(w + s * Math.PI / 2), q = cellAt(m[0] + dx * .15, m[1] + dy * .15);
    if (G.zones.length && (q < 0 || G.zone[q] < 0)) return s; // Streifen liegt an der Außenwand
    for (let i = 0; i < g.length; i += 4) { const ex = g[i + 2] - g[i], ey = g[i + 3] - g[i + 1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const qx = g[i] - m[0], qy = g[i + 1] - m[1], r = (qx * ey - qy * ex) / den, u = (qx * dy - qy * dx) / den; if (r > 1e-3 && u >= 0 && u <= 1 && r < bd) { bd = r; best = s; } }
  }
  return best;
}
function lightFacts(l) {
  const s = scene.sources(l)[0], sf = surfaceAt(lightPos(l)).h, dh = s.z - sf, o = coneOutline(s, sf), rows = [];
  if (l.kind === 'line') rows.push(['Länge', fm(lineLen(l.pts))], ['Lichtstrom gesamt', Math.round(fluxOf(l) * level(l, S)) + ' lm'], ['Leistung gesamt', fmt(wattOf(l), 1) + ' W']);
  rows.push(['Höhe über der Fläche', fm(Math.max(0, dh))]);
  if (dh < .02) return rows;
  if (l.kind === 'line' && !l.tilt) { const q = lineOutline(l, s.z, sf); rows.push(['Breite des Lichtstreifens', q ? fm(q.wide) : 'sehr breit']); }
  if (o && !['line', 'area'].includes(l.kind)) rows.push(s.tilt ? ['Lichtkegel', o.open ? `offen × ${fm(o.wide)}` : `${fmt(o.long)} × ${fm(o.wide)}`] : ['Lichtkegel Ø', fm(o.wide)]);
  if (!isLine(l) && l.kind !== 'area') { const { I0 } = beam(s.ang, s.lm), c = Math.cos(s.tilt * RAD); rows.push(['Lichtstärke Mitte', Math.round(I0) + ' cd'], ['Beleuchtung Mitte', Math.round(I0 * c * c * c / dh / dh) + ' lx']); }
  return rows;
}
function section(n, l) { // Seitenansicht: Decke, Leuchte, Kegel, Messebene
  const p = lightPos(l), H = scene.ceiling(...p), s = scene.sources(l)[0], W = 272, top = 14, bot = 128, k = (bot - top) / Math.max(H, s.z), y = z => bot - z * k, x = W / 2, sf = surfaceAt(p), pl = y(sf.h), a = s.ang / 2, t = s.tilt;
  const X = g => clamp(x + Math.tan(clamp(g, -89, 89) * RAD) * (pl - y(s.z)), -2000, 2000), o = coneOutline(s, sf.h), col = `rgb(${cctRgb(l.cct).map(q => Math.round(q * 255))})`;
  const lit = s.z > sf.h + .02 && s.lm > 0, bw = sf.b ? clamp(sf.b.w * k, 20, 200) : 0;
  n.innerHTML = `<svg id="sec" viewBox="0 0 ${W} 150" role="img" aria-label="Seitenansicht">
   ${sf.b ? `<rect x="${x - bw / 2}" y="${pl}" width="${bw}" height="${bot - pl}" style="fill:#cfd6da;stroke-width:1.2"/><text x="${W - 8}" y="${pl + 12}" text-anchor="end">${fm(sf.h)}</text>` : ''}
   ${l.kind === 'line' && t && s.lm > 0 ? `<clipPath id="secc"><rect x="0" y="${y(H)}" width="${W}" height="${pl - y(H)}"/></clipPath><path clip-path="url(#secc)" d="M${x} ${y(s.z)}${Array.from({ length: 13 }, (_, i) => { const g = (t - a + a * i / 6) * RAD; return `L${x + 400 * Math.sin(g)} ${y(s.z) + 400 * Math.cos(g)}`; }).join('')}Z" style="fill:${col};stroke:#b58b2a;stroke-width:1"/>` : lit ? `<path d="M${x} ${y(s.z)}L${X(t - a)} ${pl}L${X(t + a)} ${pl}Z" style="fill:${col};stroke:#b58b2a;stroke-width:1"/>` : ''}
   <path d="M0 ${y(H)}H${W}M0 ${bot}H${W}" stroke-width="2.5"/>
   ${S.set.plane && !sf.b ? `<path d="M0 ${pl}H${W}" stroke-dasharray="4 3" stroke-width="1"/>` : ''}
   ${s.z < H - .01 && l.mount === 'ceil' ? `<path d="M${x} ${y(H)}V${y(s.z)}"/>` : l.mount === 'abs' && l.kind === 'stand' ? `<path d="M${x} ${bot}V${y(s.z)}"/>` : ''}
   <circle cx="${x}" cy="${y(s.z)}" r="4" style="fill:#1b2329"/>
   <path d="M14 ${y(H)}V${bot}M10 ${y(H)}h8M10 ${bot}h8" stroke-width="1"/>
   <text x="20" y="${(y(H) + bot) / 2 + 4}">${fm(H)}</text>
   <text x="${x + 9}" y="${y(s.z) + (y(s.z) - y(H) < 10 ? 13 : -4)}">${Math.round(s.ang)}°</text>
   ${lit && o && !o.open && !['line', 'area'].includes(l.kind) ? `<text x="${clamp((X(t - a) + X(t + a)) / 2, 50, W - 50)}" y="144" text-anchor="middle">${t ? fm(o.long) : 'Ø ' + fm(o.wide)}</text>` : ''}</svg>`;
}
function roomPanel(r) {
  const b = bbox(r.pts), i = S.rooms.indexOf(r);
  const isRect = r.pts.length === 4 && r.pts.every(p => (Math.abs(p[0] - b.x0) < 1e-6 || Math.abs(p[0] - b.x1) < 1e-6) && (Math.abs(p[1] - b.y0) < 1e-6 || Math.abs(p[1] - b.y1) < 1e-6));
  const size = (k, v) => { const c = bbox(r.pts); r.pts = r.pts.map(p => k ? [p[0], Math.abs(p[1] - c.y0) < 1e-6 ? p[1] : c.y0 + v] : [Math.abs(p[0] - c.x0) < 1e-6 ? p[0] : c.x0 + v, p[1]]); };
  const grid = roomPanel.g || (roomPanel.g = { nx: 3, ny: 2, lib: 'spot36' });
  const vnum = (n, k) => field(n, () => grid[k], v => { grid[k] = Math.round(v); }, { min: 1, max: 20, d: 0 });
  return [
    sect('Ausleuchtung', live(el('div'), n => {
      const s = R.stats[i]; if (!s) return; const goal = goalOf(r), ok = s.avg >= goal * .9;
      n.replaceChildren(el('div', { class: 'big' }, `${Math.round(s.avg)} `, el('small', {}, 'Lux im Mittel')),
        el('p', { class: 'note ' + (ok ? 'good' : 'bad') }, s.count ? ok ? `✓ Richtwert von ${goal} Lux erreicht` : `▲ ${Math.round(goal - s.avg)} Lux unter dem Richtwert von ${goal}` : `Noch keine Leuchte im Raum. Richtwert: ${goal} Lux`),
        el('dl', { class: 'res' }, ...dl([['Dunkelste Stelle', Math.round(s.min) + ' lx'], ['Hellste Stelle', Math.round(s.max) + ' lx'], ['Gleichmäßigkeit (min/mittel)', s.avg ? fmt(s.min / s.avg) : '–'], ['Lichtstrom', Math.round(s.flux) + ' lm'], ['Leistung', `${fmt(s.watt, 1)} W, ${fmt(s.watt / Math.abs(polyArea(r.pts)), 1)} W/m²`]])));
    })),
    sect('Raum', textField('Name', () => r.name, v => { r.name = v; }),
      selectField('Nutzung', Object.entries(USES).map(([k, v]) => [k, v[0]]), () => r.use, v => { r.use = v; r.goal = null; }),
      field('Richtwert', () => goalOf(r), v => { r.goal = v; }, { unit: 'lx', min: 1, max: 5000, d: 0 }),
      field('Raumhöhe', () => r.h, v => { r.h = v; }, { unit: 'm', min: 1, max: 20, smax: 6, step: .05, d: 2 }),
      isRect ? field('Breite', () => b.x1 - b.x0, v => size(0, v), { unit: 'm', min: .3, max: 200, d: 3 }) : null,
      isRect ? field('Tiefe', () => b.y1 - b.y0, v => size(1, v), { unit: 'm', min: .3, max: 200, d: 3 }) : null,
      live(el('dl', { class: 'res' }), n => n.replaceChildren(...dl([['Fläche', fmt(Math.abs(polyArea(r.pts)), 2) + ' m²']]))),
      selectField('Oberflächen', [['0.3', 'dunkel'], ['0.5', 'mittel'], ['0.7', 'hell, weiß']], () => String(r.rho), v => { r.rho = +v; })),
    sect('Leuchten verteilen', selectField('Leuchte', LIB.flatMap(g => g[1]).filter(q => ['spot', 'round', 'area'].includes(q.kind)).map(q => [q.lib, q.name]), () => grid.lib, v => { grid.lib = v; }),
      vnum('Nebeneinander', 'nx'), vnum('Untereinander', 'ny'),
      btn('Gleichmäßig platzieren', () => {
        const c = bbox(r.pts), n = [];
        for (let y = 0; y < grid.ny; y++) for (let x = 0; x < grid.nx; x++) { const px = c.x0 + (x + .5) / grid.nx * (c.x1 - c.x0), py = c.y0 + (y + .5) / grid.ny * (c.y1 - c.y0); if (inPoly(px, py, r.pts)) n.push(makeLight(grid.lib, px, py)); }
        S.lights.push(...n); sel = n.map(l => ({ kind: 'lights', id: l.id })); commit(); toast(`${n.length} Leuchten platziert.`);
      }, 'wide')),
    sect(null, btn('Raum löschen', removeSel, 'danger'))];
}
function wallPanel(W) {
  const w = W[0], one = W.length === 1, th = () => W.every(q => q.t === w.t) ? w.t || .07 : null;
  return [sect(one ? 'Wand' : `${W.length} Wände`,
    field('Breite', th, v => W.forEach(q => setWallT(q, v)), { unit: 'm', min: .02, max: 1.5, smax: .6, step: .005, chips: [.1, .115, .175, .24, .3, .365], d: 3 }),
    one ? field('Länge', () => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), v => { const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1; moveEnd(w, 'b', [w.a[0] + (w.b[0] - w.a[0]) / L * v, w.a[1] + (w.b[1] - w.a[1]) / L * v]); }, { unit: 'm', min: .05, max: 200, d: 3 }) : null,
    el('p', { class: 'note' }, 'Verbundene Wände gehen beim Verschieben am Knotenpunkt mit. Mit gedrückter Alt-Taste löst du die Wand heraus.'),
    el('div', { class: 'row' }, btn('Breite für alle Wände', () => { const v = th(); if (v) { S.walls.forEach(q => setWallT(q, v)); commit(); toast('Breite für alle Wände übernommen.'); } }), btn('Löschen', removeSel, 'danger')))];
}
function doorPanel(d) {
  if (d.win) return [sect(d.z > .05 ? 'Fenster' : 'Bodentiefes Fenster', field('Breite', () => d.w, v => { d.w = v; }, { unit: 'm', min: .2, max: 15, d: 2 }), field('Fensterhöhe', () => d.h - d.z, v => { d.h = d.z + v; }, { unit: 'm', min: .2, max: 20, d: 2 }),
    field('Höhe über dem Boden', () => d.z, v => { const h = d.h - d.z; d.z = v; d.h = v + h; }, { unit: 'm', min: 0, max: 10, d: 2 }), el('p', { class: 'note' }, 'Bei 0 m über dem Boden ist das Fenster bodentief. Gerechnet wird am Abend: Licht geht durch die Scheibe nach draußen, das Glas wirft nur wenig zurück. Tageslicht ist nicht enthalten.'), btn('Löschen', removeSel, 'danger'))];
  return [sect('Tür oder Durchgang', el('div', { class: 'seg' }, [[false, 'Offen'], [true, 'Geschlossen']].map(([v, t]) => el('button', { class: !!d.shut === v ? 'on' : '', 'aria-pressed': !!d.shut === v, onclick: () => { d.shut = v; commit(); } }, t))), field('Breite', () => d.w, v => { d.w = v; }, { unit: 'm', min: .3, max: 10, d: 2 }), field('Höhe', () => d.h, v => { d.h = v; }, { unit: 'm', min: .3, max: 20, d: 2 }), el('p', { class: 'note' }, d.shut ? 'Geschlossen lässt die Tür kein Licht durch.' : 'Offen fällt Licht durch die Tür in den Nachbarraum oder nach draußen.'), btn('Löschen', removeSel, 'danger'))];
}
function projectPanel() {
  const s = S.set, out = [];
  if (is3()) out.push(panel3());
  if (mode === 'eval') out.push(sect('Hell und dunkel bewerten',
    S.rooms.length ? el('p', { class: 'note' }, 'Der Richtwert kommt aus der Nutzung des jeweiligen Raums.') : [selectField('Nutzung', Object.entries(USES).map(([k, v]) => [k, v[0]]), () => s.use, v => { s.use = v; s.goal = null; }), field('Richtwert', () => baseGoal(), v => { s.goal = v; }, { unit: 'lx', min: 1, max: 5000, d: 0 })],
    field('Zu dunkel unter', () => s.lo, v => { s.lo = v; }, { unit: '%', min: 5, max: 95, step: 5, d: 0 }), field('Zu hell über', () => s.hi, v => { s.hi = v; }, { unit: '%', min: 110, max: 1000, smax: 600, step: 10, d: 0 }),
    el('h3', {}, 'Referenzwerte in Lux'), live(el('table'), n => n.replaceChildren(el('tr', {}, ['Nutzung', 'dunkel <', 'Richtwert', 'hell >'].map(h => el('th', {}, h))), ...Object.values(USES).map(([a, g]) => el('tr', {}, [a, Math.round(g * s.lo / 100), g, Math.round(g * s.hi / 100)].map(c => el('td', {}, String(c))))))),
    el('p', { class: 'note' }, 'Übliche Empfehlungen für Wohnräume. Für Arbeitsplätze gilt 500 Lux nach EN 12464-1.')));
  if (S.rooms.length && !is3()) out.push(sect('Räume', el('table', {}, el('tr', {}, el('th', {}, 'Raum'), el('th', {}, 'Mittel'), el('th', {}, 'Richtwert')),
    S.rooms.map((r, i) => el('tr', {}, el('td', {}, btn(r.name, () => { sel = [{ kind: 'rooms', id: r.id }]; refresh(); })), live(el('td'), n => { n.textContent = R.stats[i] ? Math.round(R.stats[i].avg) + ' lx' : ''; }), el('td', {}, goalOf(r) + ' lx')))),
    live(el('p', { class: 'note' }), n => { n.textContent = `${S.lights.length} Leuchten, ${fmt(S.lights.reduce((a, l) => a + wattOf(l), 0), 1)} W Anschlussleistung`; })));
  out.push(sect('Berechnung',
    field(S.rooms.length ? 'Raumhöhe für neue Räume' : 'Raumhöhe', () => s.h, v => { s.h = v; }, { unit: 'm', min: 1, max: 20, smax: 6, step: .05, d: 2 }),
    is3() ? null : el('h3', {}, 'Licht messen auf'),
    is3() ? null : el('div', { class: 'seg' }, [[0, 'Boden'], [.75, 'Tisch 0,75 m']].map(([v, t]) => el('button', { class: s.plane === v ? 'on' : '', 'aria-pressed': s.plane === v, onclick: () => { s.plane = v; commit(); } }, t))),
    is3() ? null : check('Reflexionen von Wänden und Decke mitrechnen', () => s.refl, v => { s.refl = v; }),
    field('Wartungsfaktor', () => s.mf, v => { s.mf = v; }, { min: .3, max: 1, step: .05, d: 2 }),
    el('p', { class: 'note' }, '1 = Neuzustand. Für Alterung und Schmutz rechnet man üblicherweise mit 0,8.')));
  out.push(sect('Darstellung',
    is3() ? field('Umgebungslicht', () => s.amb3 * 100, v => { s.amb3 = v / 100; }, { unit: '%', max: 50, step: 1, d: 0 }) : field('Umgebungslicht', () => s.ambient * 100, v => { s.ambient = v / 100; }, { unit: '%', max: 90, step: 5, d: 0 }),
    field(is3() ? 'Helligkeit der Darstellung' : 'Helligkeit der Kegel', () => s.bright * 100, v => { s.bright = v / 100; }, { unit: '%', min: 20, max: 400, step: 10, d: 0 }),
    check('Durchmesser an den Kegeln anzeigen', () => s.showO, v => { s.showO = v; }),
    check('Lux-Ansicht mit fließenden Farbverläufen', () => s.smooth, v => { s.smooth = v; }),
    selectField('Raster', [['0', 'aus'], ['0.01', '1 cm'], ['0.05', '5 cm'], ['0.1', '10 cm'], ['0.25', '25 cm']], () => String(s.snap), v => { s.snap = +v; })));
  if (S.bg) out.push(sect('Hochgeladener Plan',
    el('p', { class: 'note ' + (S.bg.cal ? 'good' : 'bad') }, S.bg.cal ? '✓ Maßstab ist festgelegt' : '▲ Maßstab noch nicht festgelegt'),
    field('Deckkraft', () => S.bg.opacity * 100, v => { S.bg.opacity = v / 100; }, { unit: '%', min: 5, max: 100, step: 5, d: 0 }),
    el('div', { class: 'row' }, btn('Maßstab festlegen', scaleDialog), btn('90° drehen', rotateBg)),
    el('div', { class: 'row' }, btn('Plan entfernen', () => { S.bg = null; commit(); }, 'danger'))));
  return out;
}
function statusBar() {
  const w = mouse && mouse.w; $('#stPos').textContent = w ? `x ${fm(w[0])}   y ${fm(w[1])}` : '';
  const e = w && S.lights.length ? luxAt(...w) : null; $('#stLux').textContent = e != null ? `${Math.round(e)} Lux ${G.blk[cellAt(...w)] >= 0 ? 'auf „' + S.blocks[G.blk[cellAt(...w)]].name + '“' : S.set.plane ? 'auf Tischhöhe' : 'am Boden'}` : '';
  if (tool !== 'mes') $('#stInfo').textContent = S.bg && !S.bg.cal ? 'Maßstab noch nicht festgelegt' : '';
}

/* ===== Dialoge ===== */
function dialog(title, build) {
  const d = $('#dlg'); return new Promise(res => {
    const close = v => { d.onclose = null; d.close(); res(v); };
    d.replaceChildren(el('h2', {}, title), ...build(close).filter(Boolean)); d.onclose = () => { if (!d.open) res(null); }; d.showModal(); // d.open: verspätete Meldung des vorigen Fensters
  });
}
const ask = (t, text, yes) => dialog(t, close => [el('p', {}, text), el('div', { class: 'row' }, btn('Abbrechen', () => close(false)), btn(yes, () => close(true), 'primary'))]);
const hasObj = () => KINDS.some(k => S[k].length);
function applyScale(f, anchor, withObj) { // f = neuer/alter Maßstab
  const m = p => [anchor[0] + (p[0] - anchor[0]) * f, anchor[1] + (p[1] - anchor[1]) * f], b = S.bg;
  [b.x, b.y] = m([b.x, b.y]); b.mpp *= f; b.cal = true;
  if (withObj) {
    S.rooms.forEach(r => { r.pts = r.pts.map(m); }); S.walls.forEach(w => { w.a = m(w.a); w.b = m(w.b); }); S.doors.forEach(d => { [d.x, d.y] = m([d.x, d.y]); });
    S.lights.forEach(l => { if (isLine(l)) l.pts = l.pts.map(m); else [l.x, l.y] = m([l.x, l.y]); });
    S.blocks.forEach(q => { [q.x, q.y] = m([q.x, q.y]); q.w *= f; q.d *= f; if (q.lw) q.lw *= f; }); S.switches.forEach(q => { [q.x, q.y] = m([q.x, q.y]); });
  }
  setTool('sel'); commit(); fit(); toast('Maßstab übernommen.');
}
function moveChk() { return hasObj() ? el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: true }), el('span', {}, 'Bereits gezeichnete Räume und Leuchten mit anpassen')) : null; }
function refDialog(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) return;
  dialog('Wie lang ist die Strecke in Wirklichkeit?', close => {
    const i = el('input', { type: 'text', inputMode: 'decimal', placeholder: 'z. B. 4,25', autofocus: true, 'aria-label': 'Länge in Metern' }), c = moveChk();
    const go = () => { const v = num(i.value); if (!(v > 0)) { toast('Bitte eine Länge in Metern eingeben.'); i.focus(); return; } const w = !!c && c.firstChild.checked; close(); applyScale(v / L, a, w); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    return [el('p', {}, i, ' Meter'), c, el('div', { class: 'row' }, btn('Abbrechen', () => close()), btn('Übernehmen', go, 'primary'))];
  });
}
function scaleDialog() {
  const b = S.bg; if (!b) return;
  dialog('Maßstab festlegen', close => {
    const n = el('input', { type: 'text', inputMode: 'numeric', value: '100', style: 'width:80px', 'aria-label': 'Maßstab 1 zu' });
    const p = el('input', { type: 'text', inputMode: 'decimal', value: short(b.mm ? +b.mm.toFixed(1) : b.w >= b.h ? 297 : 210), style: 'width:80px', 'aria-label': 'Blattbreite in Millimeter' }), c = moveChk();
    return [el('p', {}, 'Erst mit dem richtigen Maßstab stimmen Maße und Lichtkegel.'),
      el('fieldset', {}, el('legend', {}, 'Mit einem Referenzmaß'), el('p', {}, 'Du klickst zwei Punkte an und gibst den echten Abstand ein. Das ist am genauesten.'), btn('Strecke im Plan anklicken', () => { close(); setTool('ref'); }, 'primary')),
      el('fieldset', {}, el('legend', {}, 'Mit dem Planmaßstab'), el('p', {}, '1 : ', n, '  bei einer Blattbreite von ', p, ' mm'),
        el('p', { class: 'note' }, b.mm ? 'Die Blattbreite stammt aus der PDF.' : 'Breite des gesamten Bildes auf Papier, z. B. A4 quer 297 mm, A3 quer 420 mm.'), btn('Maßstab übernehmen', () => {
          const N = num(n.value), mm = num(p.value); if (!(N > 0 && mm > 0)) { toast('Bitte Maßstab und Blattbreite prüfen.'); return; }
          const w = !!c && c.firstChild.checked; close(); applyScale(mm / 1000 * N / b.w / b.mpp, [b.x, b.y], w);
        })), c, el('div', { class: 'row' }, btn('Später', () => close()))];
  });
}

/* ===== Plan einlesen ===== */
let pdfUrl;
async function openPlan(file) {
  if (!file) return; donePick();
  try {
    if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
      toast('PDF wird gelesen …');
      if (!pdfUrl) { pdfUrl = URL.createObjectURL(new Blob([$('#pdfworker').textContent], { type: 'text/javascript' })); pdfjsLib.GlobalWorkerOptions.workerSrc = pdfUrl; }
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
      let n = 1;
      if (pdf.numPages > 1) {
        n = await dialog('Welche Seite enthält den Grundriss?', close => { const i = el('input', { type: 'text', inputMode: 'numeric', value: '1', style: 'width:70px', autofocus: true, 'aria-label': 'Seite' }); return [el('p', {}, 'Seite ', i, ` von ${pdf.numPages}`), el('div', { class: 'row' }, btn('Abbrechen', () => close()), btn('Seite laden', () => { const v = num(i.value); if (v >= 1 && v <= pdf.numPages) close(Math.floor(v)); else toast(`Bitte eine Seite von 1 bis ${pdf.numPages} wählen.`); }, 'primary'))]; });
        if (!n) return;
      }
      const page = await pdf.getPage(n), v1 = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: 3400 / Math.max(v1.width, v1.height) });
      const c = el('canvas', { width: Math.round(v.width), height: Math.round(v.height) }); await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
      await setBg(c, v1.width * (page.userUnit || 1) / 72 * 25.4, 'image/png'); pdf.destroy();
    } else if (/^image\/(png|jpeg)$/.test(file.type) || /\.(png|jpe?g)$/i.test(file.name)) {
      const u = URL.createObjectURL(file), i = await loadImg(u), f = Math.min(1, 4000 / Math.max(i.naturalWidth, i.naturalHeight));
      const c = el('canvas', { width: Math.round(i.naturalWidth * f), height: Math.round(i.naturalHeight * f) }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      await setBg(c, null, file.type === 'image/png' ? 'image/png' : 'image/jpeg');
    } else toast('Dieses Format wird nicht unterstützt. Möglich sind PDF, JPG und PNG.');
  } catch (e) { console.error(e); toast(e && e.name === 'PasswordException' ? 'Die PDF ist passwortgeschützt und kann nicht geöffnet werden.' : 'Die Datei konnte nicht gelesen werden. Ist sie vielleicht beschädigt?'); }
}
async function storeImg(c, type) { const url = c.toDataURL(type, .9), id = uid(); imgs[id] = { url, img: await loadImg(url) }; return id; }
async function setBg(c, mm, type) {
  const id = await storeImg(c, type), mpp = 12 / Math.max(c.width, c.height);
  S.bg = { img: id, w: c.width, h: c.height, x: 0, y: 0, mpp, opacity: 1, cal: false, mm, type };
  started = true; setTool('sel'); commit(); fit(); scaleDialog();
}
async function rotateBg() {
  const b = S.bg, i = imgs[b.img].img, c = el('canvas', { width: b.h, height: b.w }), x = c.getContext('2d');
  x.translate(b.h, 0); x.rotate(Math.PI / 2); x.drawImage(i, 0, 0);
  const id = await storeImg(c, b.type || 'image/png'); S.bg = { ...b, img: id, w: b.h, h: b.w, mm: b.mm ? b.mm * b.h / b.w : null }; commit(); fit();
}

/* ===== Dateien ===== */
function download(blob, name) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const fname = ext => (S.name.replace(/[\\/:*?"<>|]+/g, '_') || 'Lichtplanung') + ext;
function saveFile() { download(new Blob([JSON.stringify({ app: 'Lichtplanung', version: VERSION, S, images: usedImgs() })], { type: 'application/json' }), fname('.licht.json')); toast('Projektdatei gespeichert.'); }
function pngCanvas() {
  if (is3()) return png3();
  recalc(true);
  const lux = shownMode(true) === 'lux', ev = shownMode(true) === 'eval', b = contentBounds(), f = shownMode(true) === 'plan' || ev ? b : R.far; for (const q of ['x0', 'y0']) b[q] = Math.min(b[q], f[q]); for (const q of ['x1', 'y1']) b[q] = Math.max(b[q], f[q]);
  const k = Math.min(3000 / Math.max(b.x1 - b.x0, b.y1 - b.y0), 400), z = clamp(k / 90, 1, 3.2), pad = 30 * z, foot = lux || ev ? 64 * z : 0;
  const c = el('canvas', { width: Math.round((b.x1 - b.x0) * k + 2 * pad), height: Math.round((b.y1 - b.y0) * k + 2 * pad + foot) }), x = c.getContext('2d');
  paint(x, c.width, c.height, { k, x: b.x0 - pad / k, y: b.y0 - pad / k }, z);
  if (ev) {
    x.fillStyle = '#fff'; x.fillRect(0, c.height - foot, c.width, foot); const own = S.rooms.length, g = baseGoal(), y = c.height - foot, w = 420 * z, gr = x.createLinearGradient(pad, 0, pad + w, 0), lx = p => own ? p + ' %' : Math.round(g * p / 100) + ' lx';
    EVAL.forEach(([t, q]) => gr.addColorStop((t + 2.4) / 4.8, `rgb(${q.map(Math.round)})`)); label(x, own ? 'Vergleich mit dem Richtwert je Raum' : `Vergleich mit dem Richtwert von ${g} Lux`, pad, y + 12 * z, { align: 'left', size: 12 * z, bold: true });
    x.fillStyle = gr; x.fillRect(pad, y + 24 * z, w, 12 * z); [[0, 'left', `zu dunkel, unter ${lx(S.set.lo)}`], [.5, 'center', 'passend'], [1, 'right', `zu hell, über ${lx(S.set.hi)}`]].forEach(([p, al, q]) => label(x, q, pad + p * w, y + 46 * z, { align: al, size: 11 * z }));
  }
  if (lux) { x.fillStyle = '#fff'; x.fillRect(0, c.height - foot, c.width, foot); label(x, 'Beleuchtungsstärke in Lux', pad, c.height - foot + 12 * z, { align: 'left', size: 12 * z, bold: true }); BANDS.forEach((q, i) => { x.fillStyle = q[1]; x.fillRect(pad + i * 38 * z, c.height - foot + 24 * z, 38 * z, 12 * z); label(x, q[0] === 1000 ? '1000+' : String(q[0]), pad + i * 38 * z, c.height - foot + 46 * z, { align: 'left', size: 11 * z }); }); }
  return c;
}
function csvText() {
  recalc(true);
  const q = v => { v = String(v); if (/^[=+@-]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, g = new Map();
  S.lights.forEach(l => { const ri = scene.roomNear(...lightPos(l)), room = ri < 0 ? 'ohne Raum' : S.rooms[ri].name, gn = l.grp ? byId('groups', l.grp).name : '', k = [room, gn, l.name, l.lm, l.w, l.ang, l.cct, l.kind === 'track' ? l.heads.length : 1].join('|'), e = g.get(k) || { room, gn, l, n: 0, len: 0, w: 0, f: 0 }; e.n++; if (isLine(l)) e.len += lineLen(l.pts); e.w += wattOf(l); e.f += fluxOf(l); g.set(k, e); });
  const rows = [['Raum', 'Gruppe', 'Leuchte', 'Anzahl', 'Länge gesamt (m)', 'Lichtstrom (lm, bei Streifen je m, bei Schienen je Strahler)', 'Abstrahlwinkel (°)', 'Farbtemperatur (K)', 'Leistung gesamt (W)', 'Lichtstrom gesamt (lm)']];
  for (const e of g.values()) rows.push([e.room, e.gn, e.l.name, e.n, e.len ? fmt(e.len) : '', e.l.lm, e.l.ang, e.l.cct, short(+e.w.toFixed(1)), Math.round(e.f)]);
  rows.push([], ['Raum', 'Fläche (m²)', 'Raumhöhe (m)', 'Mittel (lx)', 'Minimum (lx)', 'Maximum (lx)', 'Richtwert (lx)']);
  S.rooms.forEach((r, i) => { const s = R.stats[i]; rows.push([r.name, fmt(Math.abs(polyArea(r.pts))), short(r.h), Math.round(s.avg), Math.round(s.min), Math.round(s.max), goalOf(r)]); });
  if (S.switches.length) { rows.push([], ['Schalter', 'Art', 'Schaltet']); S.switches.forEach(q => rows.push([q.name, q.kind === 'dimmer' ? 'Dimmer' : 'Schalter', targetsOf(q).map(t => t.kind ? lampName(t) : t.name).join(', ')])); }
  return '\ufeff' + rows.map(r => r.map(q).join(';')).join('\r\n');
}
/* Beispielprojekt: kleine Wohnung, die möglichst alle Funktionen einmal zeigt */
function demo() {
  leave(); S = blank(); S.name = EXAMPLE;
  const room = (name, use, x0, y0, x1, y1, h, rho = .5) => S.rooms.push({ id: uid(), name, use, pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], h, rho });
  const door = (x, y, rot, w, o = {}) => S.doors.push({ id: uid(), x, y, rot, w, h: 2.1, ...o }), win = (x, y, rot, w, z) => door(x, y, rot, w, { win: true, z, h: 2.2 });
  const block = (lib, x, y, o = {}) => S.blocks.push({ ...BLOCKS[lib], id: uid(), x, y, rot: 0, ...o });
  const add = (lib, x, y, o = {}) => { const l = { ...makeLight(lib, x, y), ...o }; S.lights.push(l); return l; }, strip = (lib, pts, o) => { const l = add(lib, 0, 0, { pts, ...o }); delete l.x; delete l.y; return l; };
  const grp = (name, L, dim = 100) => { const g = { id: uid(), name, dim }; S.groups.push(g); L.forEach(l => { l.grp = g.id; }); return g.id; }, sw = (kind, name, x, y, ...targets) => S.switches.push({ id: uid(), kind, name, x, y, targets });

  room('Wohnzimmer', 'wohnen', 0, 0, 6, 5, 2.6); room('Küche', 'kueche', 6, 0, 10, 5, 2.5); room('Büro', 'buero', 0, 5, 3.6, 8.5, 2.5, .7); room('Flur', 'flur', 3.6, 5, 7, 8.5, 2.5); room('Bad', 'bad', 7, 5, 10, 8.5, 2.4, .7);
  S.walls.push({ id: uid(), a: [8.9, 8.5], b: [8.9, 7.4], t: .1 }); // Duschwand
  door(6, 2.5, 90, 1.6, { h: 2.2 }); door(4.2, 5, 0, .9); door(3.6, 6.2, 90, .9, { shut: true }); door(7, 7.9, 90, .8); door(4.4, 8.5, 0, 1, { shut: true });
  win(2.4, 0, 0, 2.8, 0); win(0, 3.2, 90, 1.4, .9); win(8, 0, 0, 1.6, 1.1); win(0, 6.8, 90, 1.6, .9); win(10, 6.4, 90, .8, 1.4);

  block('frei', 1.8, 1.9, { name: 'Sofa', w: 2.2, d: .9, h: .45 }); block('couch', 1.8, 3.2); block('tisch', 4.5, 3.4);
  block('insel', 7.8, 2.5, { rot: 90 }); block('frei', 9.7, 2.2, { name: 'Arbeitsplatte', w: 3.6, d: .6, h: .92, rot: 90, goal: 500 }); block('schrank', 9.7, 4.4, { name: 'Hochschrank', w: .7, h: 2.5, rot: 90 });
  block('tisch', .5, 6.8, { name: 'Schreibtisch', w: 1.6, d: .8, rot: 90, goal: 500 }); block('schrank', 2.4, 8.28, { name: 'Regal', w: 1.6, d: .4 });
  block('treppel', 5.9, 6.2, { w: 2.4, d: 2.2, h: 2.5, stg: 14, rot: 270 });

  const spots = [1, 2.6, 4.2, 5.4].map(x => add('spot36', x, .9)), table = add('pendel110', 4.5, 3.4), cove = strip('led', [[.3, 4.75], [3.4, 4.75]], { name: 'LED-Streifen, zur Wand', tilt: 90, side: 1, drop: .12, lm: 700 });
  add('steh', .4, 1.9); add('wandud', 5.92, 4.4, { rot: 180, lm: 400 });
  const isle = [1.9, 3.1].map(y => add('pendel60', 7.8, y)), kitchen = [.9, 2.5, 4.1].map(y => add('spot60', 8.8, y)), counter = strip('led', [[9.75, .5], [9.75, 3.9]], { name: 'LED-Streifen, Arbeitsplatte', drop: 1.1 });
  const panel = add('panel120', 1.1, 6.8, { rot: 90, lm: 4500 }), desk = add('tisch', .3, 6.2);
  const track = strip('schiene', [[4.2, 5.6], [4.2, 8]], { lm: 400, heads: [{ tilt: 0, rot: 0 }, { tilt: 30, rot: 180 }, { tilt: 0, rot: 0 }] });
  const bath = add('decke', 8.1, 6.8), mirror = add('roehre120', 8.4, 5.1, { name: 'Spiegelleuchte', drop: .4 }), shower = add('spot60', 9.45, 7.9);
  const outside = [.6, 4.2].map(x => add('wand', x, -.08, { name: 'Außenleuchte', rot: 270 }));

  const living = grp('Wohnzimmer Spots', spots, 70), island = grp('Kücheninsel', isle), work = grp('Küche', [...kitchen, counter]), bathG = grp('Bad', [bath, mirror, shower]), terrace = grp('Terrasse', outside);
  sw('dimmer', 'Wohnzimmer', 5.85, 1.4, living); sw('dimmer', 'Esstisch', 5.85, 3.5, table.id); sw('switch', 'Wandlicht', 3.5, 4.85, cove.id);
  sw('switch', 'Küche', 6.15, .6, work); sw('switch', 'Insel', 6.15, 4.3, island); sw('switch', 'Büro', 3.45, 7, panel.id, desk.id); sw('switch', 'Flur', 5.3, 8.35, track.id); sw('switch', 'Bad', 7.15, 7.2, bathG); sw('switch', 'Terrasse', 5.2, .15, terrace);
  started = true; setTool('sel'); resetHist(); cam.ready = false; refresh(); fit();
  toast('Klicke etwas an, um es zu ändern. Oben wechselst du zwischen den Ansichten.');
}

/* ===== Start ===== */
$('#ver').textContent = 'Lichtplanung ' + VERSION;
const toolBtn = ([t, n, d, k]) => { const b = el('button', { title: k ? `${n} (${k})` : n, 'data-t': t, onclick: () => startTool(t) }); b.innerHTML = `<svg viewBox="0 0 16 16"><path d="${d}"/></svg>`; b.append(n); return b; };
$('#tools').append(...TOOLS.map(toolBtn));
$('#extra').append(...EXTRA.map(([h, items]) => sect(h, el('div', { class: 'tools' }, items.map(toolBtn)))));
$('#lib').append(...LIB.flatMap(([t, items], i) => [el(i ? 'h3' : 'h2', {}, i ? t : 'Leuchten'), i ? null : el('h3', {}, t), ...items.map(it => {
  const c = el('canvas', { width: 56, height: 56 }), x = c.getContext('2d'); x.scale(2, 2); const l = makeLight(it.lib, 0, 0), k = l.tube ? 16 : l.kind === 'area' ? 34 / Math.max(l.sx, .9) : 20; if (isLine(l)) l.pts = [[-.5, 0], [.5, 0]];
  symbol(x, l, { x: -14 / k, y: -14 / k, k: isLine(l) ? 20 : k }); if (isLine(l)) { x.clearRect(0, 0, 28, 28); symbol(x, l, { x: -.7, y: -.7, k: 20 }); }
  return el('button', { class: 'item', 'data-lib': it.lib, onclick: () => placing === it.lib ? setTool('sel') : setTool('sel', it.lib) }, c, el('span', {}, it.name), el('small', {}, it.lm + (it.kind === 'line' ? ' lm/m' : ' lm')));
})]).filter(Boolean));
document.querySelectorAll('#modes button').forEach(b => { b.onclick = () => setMode(b.dataset.m); });
const on = (id, f) => $(id).addEventListener('click', f);
on('#bUpload', () => $('#fPlan').click()); on('#sUp', () => $('#fPlan').click()); on('#sDraw', () => { V = { x: -1, y: -1, k: 80 }; setTool('rect'); }); on('#sBack', welcome);
on('#bUndo', () => stepHist(-1)); on('#bRedo', () => stepHist(1)); on('#bSave', saveFile); on('#bOpen', () => $('#fProj').click());
on('#bNew', async () => { if (isEmpty() || await ask('Neues Projekt beginnen?', 'Der aktuelle Plan wird geschlossen. Speichere ihn vorher, wenn du ihn behalten möchtest.', 'Neu beginnen')) { leave(); S = blank(); started = false; setTool('sel'); resetHist(); refresh(); fit(); } });
on('#bPng', () => pngCanvas().toBlob(b => { download(b, fname('.png')); toast('Bild gespeichert.'); }));
on('#bCsv', () => { if (!S.lights.length) { toast('Es sind noch keine Leuchten platziert.'); return; } download(new Blob([csvText()], { type: 'text/csv;charset=utf-8' }), fname(' Stückliste.csv')); toast('Stückliste gespeichert.'); });
on('#zIn', () => zoomAt(css()[0] / 2, css()[1] / 2, 1.3)); on('#zOut', () => zoomAt(css()[0] / 2, css()[1] / 2, 1 / 1.3)); on('#zFit', fit);
$('#pname').addEventListener('change', e => { S.name = e.target.value.trim() || 'Mein Projekt'; commit(); });
$('#fPlan').addEventListener('change', e => { openPlan(e.target.files[0]); e.target.value = ''; });
function newer(v) { const p = s => String(s).split('.').map(Number), a = p(v || 0), b = p(VERSION); for (let i = 0; i < 3; i++) if ((a[i] || 0) !== b[i]) return (a[i] || 0) > b[i]; return false; }
async function openProjFile(f) { if (!f) return; try { const p = JSON.parse(await f.text()); await loadProject(p); setTool('sel'); donePick(); autosave(); refresh(); fit(); toast(newer(p.version) ? `Diese Datei stammt aus der neueren Version ${p.version}. Du verwendest ${VERSION}, manches könnte fehlen.` : p.version ? `Projekt geöffnet, gespeichert mit Version ${p.version}.` : 'Projekt geöffnet.'); } catch (x) { console.error(x); (picking && welcome.fail || toast)('Das ist keine gültige Lichtplanung-Projektdatei.'); } }
$('#fProj').addEventListener('change', e => { openProjFile(e.target.files[0]); e.target.value = ''; });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) /\.json$/i.test(f.name) ? openProjFile(f) : openPlan(f); });
new ResizeObserver(() => redraw()).observe($('#stage'));
/* Beim Start wird nichts geladen, sondern gefragt. Dasselbe Fenster erreicht man bei leerem Projekt über „Zurück zur Auswahl“ */
const when = t => { const d = new Date(t), day = q => new Date(q).toDateString(), h = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); return !t ? 'automatisch gesichert' : day(t) === day(Date.now()) ? 'heute, ' + h : d.toLocaleDateString('de-DE') + ', ' + h; };
async function welcome() {
  picking = true; refresh();
  const list = await Promise.race([recent().catch(() => []), new Promise(r => setTimeout(r, 3000, []))]);
  if (!picking) return; // inzwischen wurde schon eine Datei hineingezogen
  const err = el('p', { class: 'note bad', role: 'status', hidden: true }), card = (id, t, d, f) => el('button', { id, class: 'card', onclick: f }, el('strong', {}, t), el('span', {}, d));
  welcome.fail = t => { err.textContent = '▲ ' + t; err.hidden = false; };
  const resume = async r => { try { await loadProject(r.p); pid = r.id; setTool('sel'); donePick(); fit(); } catch (e) { console.warn(e); welcome.fail('Dieses Projekt lässt sich nicht mehr öffnen.'); } };
  await dialog('Womit möchtest du starten?', close => [
    card('wOpen', 'Bestehendes Projekt öffnen', 'Eine gespeicherte Projektdatei auswählen', () => $('#fProj').click()), err,
    list.length ? el('div', { class: 'recent' }, el('h3', {}, 'Oder hier weitermachen'), el('ul', {}, list.map(r => el('li', {}, el('button', { onclick: () => resume(r) }, el('strong', {}, r.p.S.name), el('small', {}, when(r.p.t))))))) : null,
    card('wNew', 'Neues Projekt starten', 'Grundriss hochladen oder selbst zeichnen', () => close()),
    card('wDemo', 'Beispielprojekt öffnen', 'Eine kleine Wohnung zum Ausprobieren', () => { donePick(); demo(); })]);
  if (picking) donePick();
}
function donePick() { if (!picking) return; picking = false; const d = $('#dlg'); if (d.open) d.close(); refresh(); }
resetHist(); setMode('kegel'); setTool('sel'); fit(); welcome();
