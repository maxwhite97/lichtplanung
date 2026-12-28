/* ===== 3D-Ansicht (WebGL2, ohne Bibliothek) =====
   Weltkoordinaten wie im Plan: x nach rechts, y nach unten, z nach oben. Für die Grafikkarte wird daraus (x, z, y).
   Boden und Blockoberseiten tragen die berechnete Lichtkarte, Wände und Blockseiten den Atlas aus walls.js, der Rest das Streulicht an seiner Stelle.
   Ohne Leuchten bleibt nur das einstellbare Umgebungslicht (Stadtlicht durch die Fenster). */
const cam = { az: -.42, el: .92, d: 12, x: 0, y: 0, z: 0, ready: false, inside: false };
const is3 = () => mode === '3d';
let FOCAL = 1 / Math.tan(.36);
let g3 = null;

const VS3 = `#version 300 es
in vec3 p; in vec3 c; in float m; in vec2 s; uniform mat4 M; out vec3 C; out vec2 W; flat out float K;
void main(){ C=c; W=s; K=m; gl_Position=M*vec4(p.x,p.z,p.y,1.); }`;
const FS3 = `#version 300 es
precision highp float; in vec3 C; in vec2 W; flat in float K; out vec4 o;
uniform sampler2D light, plan, amb, wall, ceil, hole; uniform vec4 lb, pb; uniform float lit, showPlan, alpha;
void main(){
  vec3 c=C;
  if(K>4.5){
    vec2 q=(W-lb.xy)/lb.zw; float n=K>1000.?K-1004.:K-4.; if(abs(texelFetch(ceil,ivec2(q*vec2(textureSize(ceil,0))),0).a*255.-n)>.5||texture(hole,q).r>.502) discard;
    if(K<1000.) c*=lit<.5?vec3(.82):texture(ceil,q).rgb;
  } else if(K>.5){
    if(K>1.5&&K<2.5&&showPlan>0.){ vec2 u=(W-pb.xy)/pb.zw; vec3 t=texture(plan,u).rgb; if(all(greaterThanEqual(u,vec2(0)))&&all(lessThanEqual(u,vec2(1)))) c=mix(c,c*t,showPlan); }
    vec2 q=(W-lb.xy)/lb.zw; c*=lit<.5?vec3(.82):K>3.5?texture(wall,W).rgb:K>2.5?texture(amb,q).rgb:texture(light,q).rgb;
  }
  o=vec4(c*alpha,alpha);
}`;
const VSG = `#version 300 es
in vec3 p; in vec3 c; in float m; uniform mat4 M; uniform float px; out vec3 C;
void main(){ C=c; gl_Position=M*vec4(p.x,p.z,p.y,1.); gl_PointSize=clamp(m*px/gl_Position.w,2.,240.); }`;
const FSG = `#version 300 es
precision highp float; in vec3 C; out vec4 o;
void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-r); o=vec4(C*a*a,0.); }`;

function init3() {
  const cv3 = $('#cv3'), gl = cv3.getContext('webgl2', { antialias: true, alpha: false }); if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
    ['p', 'c', 'm', 's'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p, u: n => gl.getUniformLocation(p, n) };
  };
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
  g3 = { gl, main: prog(VS3, FS3), glow: prog(VSG, FSG), light: tex(), plan: tex(), amb: tex(), wall: tex(), ceil: tex(), hole: tex(), planId: null, fresh: true, buf: gl.createBuffer() };
  if (!cv3.dataset.on) { cv3.dataset.on = 1; bind3(cv3); }
  return g3;
}

/* ----- Kamera ----- */
function basis() {
  const sa = Math.sin(cam.az), ca = Math.cos(cam.az), se = Math.sin(cam.el), ce = Math.cos(cam.el), b = [ce * sa, se, ce * ca];
  return { r: [ca, 0, -sa], u: [-se * sa, ce, -se * ca], b, e: [cam.x + b[0] * cam.d, cam.z + b[1] * cam.d, cam.y + b[2] * cam.d] };
}
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function matrix(asp) {
  const { r, u, b, e } = basis(), n = Math.max(.05, cam.d * .02), f = cam.d * 4 + 120, A = -(f + n) / (f - n), B = -2 * f * n / (f - n), X = FOCAL / asp;
  const R = [[...r.map(v => v * X), -dot3(r, e) * X], [...u.map(v => v * FOCAL), -dot3(u, e) * FOCAL], [...b.map(v => v * A), -dot3(b, e) * A + B], [...b.map(v => -v), dot3(b, e)]];
  return new Float32Array([0, 1, 2, 3].flatMap(c => R.map(q => q[c])));
}
/* Planpunkt [x, y, z] -> Bildschirm in CSS-Pixeln und Entfernung */
function project3(p, W, H, k = basis()) {
  const q = [p[0] - k.e[0], p[2] - k.e[1], p[1] - k.e[2]], w = -dot3(k.b, q);
  return [W / 2 + dot3(k.r, q) * FOCAL / w * H / 2, H / 2 - dot3(k.u, q) * FOCAL / w * H / 2, w];
}
function solidBounds() {
  const p = [...S.rooms.flatMap(r => r.pts), ...S.walls.flatMap(w => [w.a, w.b])]; if (p.length) return bbox(p);
  S.blocks.forEach(b => p.push(...blockPoly(b))); S.lights.forEach(l => (isLine(l) ? l.pts : [[l.x, l.y]]).forEach(q => p.push([q[0] - 1.5, q[1] - 1.5], [q[0] + 1.5, q[1] + 1.5])));
  return p.length ? bbox(p) : contentBounds();
}
const roomTop = () => Math.max(...S.rooms.map(r => r.h), S.rooms.length ? 0 : S.set.h);
function fit3() {
  leaveInside();
  const b = solidBounds(), H = roomTop(), [W, h] = css(); cam.x = (b.x0 + b.x1) / 2; cam.y = (b.y0 + b.y1) / 2; cam.z = H * .3; cam.ready = true;
  const P = [b.x0, b.x1].flatMap(x => [b.y0, b.y1].flatMap(y => [0, H].map(z => [x, y, z])));
  for (cam.d = 1; cam.d < 400; cam.d *= 1.04) if (P.every(p => { const [x, y, w] = project3(p, W, h); return w > .1 && x > 24 && x < W - 24 && y > 24 && y < h - 24; })) break;
  redraw();
}
const zoom3 = f => { if (cam.inside) { walk(0, Math.log(f) * 2.2); return; } cam.d = clamp(cam.d / f, .8, 400); redraw(); };

/* ----- Modell ----- */
/* m: 0 leuchtet selbst, 1 Lichtkarte, 2 Boden mit Plan, 3 Streulicht, 4 Wandlicht (Atlas), ab 5 Decke. s: Versatz zu der Stelle, an der das Licht abgelesen wird */
const vtx = (o, p, c, m, s = [0, 0]) => o.push(p[0], p[1], p[2], c[0], c[1], c[2], m, p[0] + s[0], p[1] + s[1]);
function quad3(o, a, b, c, d, col, m = 3, s) { [a, b, c, a, c, d].forEach(p => vtx(o, p, col, m, s)); }
/* Säule über einer konvexen Grundfläche. Seiten je nach Richtung leicht verschieden hell, damit Kanten erkennbar bleiben */
function prism(o, poly, z0, z1, col, top = col, m = 3, so = [0, 0], glow = false, faces = null) {
  if (z1 - z0 < 1e-4) return; const sg = Math.sign(polyArea(poly)) || 1, lit = S.lights.length > 0;
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L * sg, ny = -(b[0] - a[0]) / L * sg, f = lit && faces && faces[i], s = f ? .94 + .04 * nx + .02 * ny : .78 + .14 * nx + .08 * ny;
    if (f) { const c = col.map(v => v * s), A = [...a, z0], B = [...b, z0], C = [...b, z1], D = [...a, z1]; [A, B, C, A, C, D].forEach(p => { const u = faceUv(f, p); vtx(o, p, c, 4, [u[0] - p[0], u[1] - p[1]]); }); return; }
    const k = faces ? -.2 : .1; // in einer anderen Wand verborgene Stirnseite: Licht von der Raumseite ablesen
    quad3(o, [...a, z0], [...b, z0], [...b, z1], [...a, z1], col.map(v => v * s), glow ? 0 : 3, [nx * k, ny * k]);
  });
  for (let i = 1; i < poly.length - 1; i++) [poly[0], poly[i], poly[i + 1]].forEach(p => vtx(o, [...p, z1], top, glow ? 0 : m, so));
  for (let i = 1; i < poly.length - 1; i++) [poly[0], poly[i], poly[i + 1]].forEach(p => vtx(o, [...p, z0], col.map(v => v * (glow ? 1 : .6)), glow ? 0 : 3));
}
const strip3 = (a, b, t) => wallRect({ a, b, t });
const disc3 = (x, y, r, n = 18) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
const rect3 = (x, y, w, d, rot = 0) => blockPoly({ x, y, w, d, rot });
const DOOR3 = [.74, .58, .42], STAIR3 = [.9, .84, .76], WALL3 = [.86, .86, .85], WALLTOP = [1.15, 1.15, 1.13], LAMP3 = [.4, .43, .46];

/* ----- Licht für das Auge ----- */
/* Helligkeitsempfinden nach Naka und Rushton für ein Auge, das an Wohnraumlicht gewöhnt ist:
   1 lx ist gerade noch zu erahnen, 10 lx dämmrig, 100 lx wohnlich, ab 500 lx hell. Ergebnis 0..1 */
const tone3 = e => { e *= S.set.bright; return e > 0 ? Math.pow(e / (e + 120), .62) : 0; };
/* Streulicht: Vom Boden und den Wänden zurückgeworfenes Licht wandert in mehreren Schritten weiter, Wände halten es auf.
   Die Gesamtmenge entspricht der Ulbricht-Kugel, sie verteilt sich aber dorthin, wo wirklich Licht ist, auch durch offene Türen.
   Gilt für alle Ansichten. rough: gröberes Raster, solange Wände oder Räume gezogen werden */
function bounceGrid(rough) {
  const { nx, ny, c } = G, area = G.zones.reduce((a, z) => a + z.area, 0), k = Math.max(1, Math.round(Math.max(.4, Math.sqrt(area / (rough ? 150 : 600))) / c)), cx = Math.ceil(nx / k), cy = Math.ceil(ny / k), id = new Int32Array(cx * cy).fill(-1), P = [];
  for (let J = 0; J < cy; J++) for (let I = 0; I < cx; I++) {
    let n = 0, x = 0, y = 0, z = -1; const seen = {};
    for (let j = J * k; j < Math.min(ny, J * k + k); j++) for (let i = I * k; i < Math.min(nx, I * k + k); i++) { const q = j * nx + i, t = G.zone[q]; if (t < 0 || tallAt(q)) continue; seen[t] = (seen[t] || 0) + 1; if (z < 0 || seen[t] > seen[z]) z = t; }
    if (z < 0 || seen[z] < k * k * .15) continue;
    for (let j = J * k; j < Math.min(ny, J * k + k); j++) for (let i = I * k; i < Math.min(nx, I * k + k); i++) { const q = j * nx + i; if (G.zone[q] !== z || tallAt(q)) continue; n++; x += G.x0 + (i + .5) * c; y += G.y0 + (j + .5) * c; }
    id[J * cx + I] = P.length; P.push({ x: x / n, y: y / n, z, a: n * c * c });
  }
  const n = P.length, T = new Float32Array(n * n); // T[i, j]: Anteil des Lichts von j, der auf i fällt
  for (let j = 0; j < n; j++) {
    const h = S.rooms.length ? S.rooms[P[j].z].h : S.set.h, view = scene.view(P[j].x, P[j].y, false); let sum = 0;
    for (let i = 0; i < n; i++) { if (i !== j && scene.blocked(P[j].x, P[j].y, 1.2, P[i].x, P[i].y, 1.2, false, view)) continue; const w = P[i].a / ((P[i].x - P[j].x) ** 2 + (P[i].y - P[j].y) ** 2 + h * h); T[i * n + j] = w; sum += w; }
    for (let i = 0; i < n; i++) T[i * n + j] /= sum;
  }
  // Je Rasterfeld bis zu vier grobe Felder mit Gewicht: weicher Übergang, aber nie aus einem anderen Raum
  const mixI = new Int32Array(nx * ny * 4), mixW = new Float32Array(nx * ny * 4);
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) {
    const z = G.zone[q]; if (z < 0) continue; const fx = (i + .5) / k - .5, fy = (j + .5) / k - .5, I = Math.floor(fx), J = Math.floor(fy), hit = []; let W = 0;
    const add = (a, b, w) => { if (a < 0 || b < 0 || a >= cx || b >= cy || w <= 0) return; const g = id[b * cx + a]; if (g < 0 || P[g].z !== z) return; W += w; hit.push([g, w]); };
    for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) add(I + a, J + b, Math.abs(1 - a - (fx - I)) * Math.abs(1 - b - (fy - J)));
    if (W < 1e-6) for (let b = -1; b < 3 && hit.length < 4; b++) for (let a = -1; a < 3 && hit.length < 4; a++) add(I + a, J + b, 1);
    hit.slice(0, 4).forEach(([g, w], m) => { mixI[q * 4 + m] = g; mixW[q * 4 + m] = w / W; });
  }
  return { k, cx, cy, id, P, T, mixI, mixW };
}
/* ch: Beleuchtungsstärke und Farbanteile (nur direktes Licht), W: direktes Licht auf den Wänden, rest: Licht je Leuchte, das weder Boden noch Wand trifft */
function bounce3(ch, rest, W, rough) {
  const N = G.nx * G.ny, out = ch.map(() => new Float32Array(N)), { nx, ny, c } = G;
  for (let q = 0; q < N; q++) if (G.zone[q] < 0) for (let t = 0; t < 4; t++) out[t][q] = ch[t][q] * .1;
  if (!G.zones.length) return out;
  const { k, cx, id, P, T, mixI, mixW } = G.b3 || (G.b3 = bounceGrid(rough)), n = P.length; if (!n) return out;
  const gs = glassShare(), rho = P.map(p => { const r = S.rooms.length ? S.rooms[p.z].rho : .5; return r + (Math.min(r, .1) - r) * gs[p.z]; }), src = ch.map(() => new Float64Array(n));
  for (let q = 0; q < N; q++) { if (G.zone[q] < 0) continue; const i = q % nx, g = id[Math.floor((q - i) / nx / k) * cx + Math.floor(i / k)]; if (g >= 0) for (let t = 0; t < 4; t++) src[t][g] += ch[t][q] * c * c; }
  if (W) wallSources(W, src, G.b3);
  for (const r of rest) { let b = 0, bd = Infinity; P.forEach((p, i) => { const d = Math.hypot(p.x - r.p[0], p.y - r.p[1]) + (p.z === r.z ? 0 : 1e3); if (d < bd) { bd = d; b = i; } }); r.v.forEach((v, t) => { src[t][b] += v; }); }
  const amb = src.map(F => {
    let f = F.map((v, i) => v * rho[i]); const tot = new Float64Array(n);
    const all = f.reduce((s, x) => s + x, 0);
    for (let s = 0; s < 30 && f.reduce((s, x) => s + x, 0) > all * .01; s++) { const g = new Float64Array(n); for (let i = 0; i < n; i++) { let v = 0; for (let j = 0, o = i * n; j < n; j++) v += T[o + j] * f[j]; g[i] = v; tot[i] += v; } f = g.map((v, i) => v * rho[i]); }
    return tot.map((v, i) => { const z = G.zones[P[i].z], h = S.rooms.length ? S.rooms[P[i].z].h : S.set.h; return v / P[i].a * z.area / (2 * z.area + z.perim * h); });
  });
  for (let q = 0, o = 0; q < N; q++, o += 4) for (let m = 0; m < 4; m++) { const w = mixW[o + m], g = mixI[o + m]; if (w) for (let t = 0; t < 4; t++) out[t][q] += amb[t][g] * w; }
  return out;
}
const ambCv = document.createElement('canvas');
function paint3(d) { // d: Pixel der Lichtkarte, daneben entsteht die Karte des Streulichts
  const { E, cr, cg, cb, amb: A } = R; ambCv.width = G.nx; ambCv.height = G.ny; const c = ambCv.getContext('2d'), im = c.createImageData(G.nx, G.ny), a = im.data;
  // Umgebungslicht: der eingestellte Prozentwert ist die Helligkeit im Bild, 5 % entsprechen etwa 1 lx
  const s = Math.pow(S.set.amb3, 1 / .62), e0 = 120 * s / (1 - s) / S.set.bright, inside = G.zones.length > 0; paintWalls(e0); paintCeil(e0);
  for (let q = 0, o = 0; q < E.length; q++, o += 4) {
    const n = inside && G.zone[q] < 0 ? 0 : e0, fd = edgeFade(q), e = E[q] * fd + n, v = e > 0 ? 255 * tone3(e) / e : 0, w = A[0][q] + e0, u = w > 0 ? 255 * tone3(w) / w : 0, min = n || !inside ? [0, 0, 0] : OUT3;
    [cr, cg, cb].forEach((x, t) => { d[o + t] = Math.max(min[t], (x[q] * fd + n * NIGHT3[t]) * v); a[o + t] = (A[t + 1][q] + e0 * NIGHT3[t]) * u; }); d[o + 3] = a[o + 3] = 255;
  }
  c.putImageData(im, 0, 0);
}
const OUT3 = [3, 3, 5], NIGHT3 = [.92, .97, 1.1]; // Stadtlicht minimal kühler als Weiß

/* Fensterrahmen mit Flügelteilung und Scheibe. so: Versatz zur Raumseite, dort wird das Licht abgelesen */
function window3(o, pane, at, { a, b, z0, z1 }, top, so) {
  const t = .06, H = Math.min(z1, top), n = Math.max(1, Math.round((b - a) / 1.1)), from = o.length, bar = (u, v, q, r) => prism(o, wallRect({ a: at(u), b: at(v), t }), q, Math.min(r, top), [1.25, 1.25, 1.24]); if (H <= z0) return;
  bar(a, b, z0, z0 + t); bar(a, b, z1 - t, z1); for (let i = 0; i <= n; i++) { const c = a + t / 2 + (b - a - t) * i / n; bar(c - t / 2, c + t / 2, z0 + t, z1 - t); }
  for (let i = from; i < o.length; i += 9) { o[i + 7] = o[i] + so[0]; o[i + 8] = o[i + 1] + so[1]; }
  quad3(pane, [...at(a), z0], [...at(b), z0], [...at(b), H], [...at(a), H], [.3, .4, .6], 0);
}
function walls3(solid, ghost, pane) {
  const drawn = new Set(); // Fenster in der gemeinsamen Wand zweier Räume nur einmal
  const cut = cam.inside ? 1 : S.set.cut3 / 100, { e } = basis(), zone = (x, y) => { const q = cellAt(x, y); return q < 0 ? -1 : G.zone[q]; };
  for (const w of wallModel().walls) {
    const { ux, uy, L } = w, at = s => [w.a[0] + ux * s, w.a[1] + uy * s], top = w.h * cut;
    // Außenwand auf der Kameraseite: durchsichtig, damit man in die Wohnung sieht
    const side = (e[0] - w.a[0]) * -uy + (e[2] - w.a[1]) * ux > 0 ? 1 : -1, off = w.t / 2 + .15, probe = [.2, .5, .8].map(k => { const p = at(L * k), x = -uy * side * off, y = ux * side * off; return [zone(p[0] + x, p[1] + y), zone(p[0] - x, p[1] - y)]; });
    const front = !cam.inside && cam.el < 1.5 && probe.every(q => q[0] < 0) && probe.some(q => q[1] >= 0), inner = probe.filter(q => q[0] >= 0).length >= 2 ? side : -side;
    const so = [-uy * inner * (w.t + .1), ux * inner * (w.t + .1)]; // Oberkante so hell wie der Raum dahinter
    for (const q of w.wins) if (!drawn.has(q.id)) { drawn.add(q.id); window3(front ? ghost : solid, pane, at, q, top, so); }
    for (const { poly, z0, z1, f, leaf } of w.parts) {
      const z = Math.min(z1, top); if (z <= z0) continue;
      if (leaf) { // geschlossene Tür mit Klinke auf beiden Seiten
        prism(front ? ghost : solid, poly, z0, z, DOOR3, DOOR3, 3, so, false, f); const c = Math.cos(leaf.rot * RAD), s = Math.sin(leaf.rot * RAD), u = leaf.w / 2 - .13;
        if (z > 1.05) for (const k of [1, -1]) { const o = k * (w.t / 2 + .03); prism(front ? ghost : solid, rect3(leaf.x + c * u - s * o, leaf.y + s * u + c * o, .13, .025, leaf.rot), 1.02, 1.045, LAMP3); } continue;
      }
      if (front) { prism(ghost, poly, z0, z, WALL3, WALL3, 3, undefined, false, f); if (!z0) prism(solid, poly, 0, Math.min(.05, z), WALL3, WALLTOP, 3, so, false, f); } else prism(solid, poly, z0, z, WALL3, WALLTOP, 3, so, false, f);
    }
  }
}
function lamps3(solid, glow) {
  const picks = [];
  for (const l of S.lights) {
    const lv = level(l, S), z = scene.z(l), rgb = cctRgb(l.cct), on = lv > 0, col = on ? rgb.map(v => v * (.72 + .28 * lv)) : LAMP3, em = on ? [col, col, 0, undefined, true] : [col], pos = lightPos(l), ceil = scene.ceiling(...pos);
    const mark = isSel(l) ? [.25, .5, 1] : hot && hot.includes(l.id) ? [1, .62, .05] : null;
    const shine = (x, y, zz, r) => { if (cam.inside) r *= .45; if (on) vtx(glow, [x, y, zz], rgb.map(v => v * .5 * Math.sqrt(lv)), r); if (mark) { vtx(glow, [x, y, zz], mark, r * 1.5); vtx(glow, [x, y, zz], mark, r * .9); } picks.push({ l, p: [x, y, zz] }); };
    const cord = (x, y) => { if (l.mount === 'ceil' && l.drop > .1) prism(solid, rect3(x, y, .012, .012), z, ceil, LAMP3); };
    if (isLine(l)) {
      l.pts.slice(1).forEach((b, i) => prism(solid, strip3(l.pts[i], b, l.kind === 'line' ? .035 : .04), z, z + .025, ...(l.kind === 'line' ? em : [LAMP3])));
      const n = l.kind === 'line' ? Math.max(2, Math.ceil(lineLen(l.pts) / .25)) : l.heads.length;
      pointsAlong(l.pts, n).forEach(p => { if (l.kind === 'track') prism(solid, disc3(...p, .045), z - .1, z, ...em); shine(p[0], p[1], z - (l.kind === 'track' ? .1 : 0), l.kind === 'line' ? .32 : .42); });
      [l.pts[0], l.pts[l.pts.length - 1]].forEach(p => cord(...p));
    } else if (l.kind === 'area') { prism(solid, rect3(l.x, l.y, l.sx, l.sy, l.rot), z, z + .03, ...em);
      if (l.tube) { // Leiste über den Röhren, Lichtschein über die ganze Länge
        prism(solid, rect3(l.x, l.y, l.sx, l.sy + .02, l.rot), z + .03, l.mount === 'ceil' && l.drop <= .1 ? Math.max(z + .035, ceil) : z + .06, LAMP3); const E = tubeEnds(l);
        E.forEach(p => cord(...p)); pointsAlong(E, Math.max(2, Math.ceil(l.sx / .05))).forEach(p => shine(...p, z + .015, .2));
      } else { cord(l.x, l.y); shine(l.x, l.y, z, .7); }
    }
    else if (l.kind === 'round') { prism(solid, disc3(l.x, l.y, l.sx / 2, 28), z, z + .07, ...em); cord(l.x, l.y); shine(l.x, l.y, z, .8); }
    else if (l.kind === 'stand') { prism(solid, disc3(l.x, l.y, .13), 0, .02, LAMP3); prism(solid, rect3(l.x, l.y, .025, .025), 0, z, LAMP3); prism(solid, disc3(l.x, l.y, .17, 24), z - .02, z + .22, ...em); shine(l.x, l.y, z + .1, .9); }
    else if (l.kind === 'wall') { prism(solid, rect3(l.x, l.y, .1, .14, l.rot), z - .07, z + .07, ...em); shine(l.x, l.y, z, .6); }
    else { prism(solid, l.box ? rect3(l.x, l.y, .1, .1) : disc3(l.x, l.y, .05), z - (l.box ? .1 : .02), z + .01, ...em); cord(l.x, l.y); shine(l.x, l.y, z - (l.box ? .1 : .02), .42); }
  }
  S.switches.forEach(q => {
    const T = targetsOf(q), on = T.some(isOn), n = nearWall([q.x, q.y], .5), a = n ? Math.atan2(q.y - n.y, q.x - n.x) : 0, x = n ? n.x + Math.cos(a) * (n.t / 2 + .045) : q.x, y = n ? n.y + Math.sin(a) * (n.t / 2 + .045) : q.y;
    prism(solid, rect3(x, y, .025, .09, a / RAD), 1.01, 1.1, isSel(q) ? [.3, .55, 1] : on ? [1.1, .85, .3] : [1.1, 1.1, 1.08]); if (isSel(q)) vtx(glow, [x, y, 1.05], [.25, .5, 1], .5); picks.push({ q, p: [x, y, 1.05] });
  });
  return picks;
}

/* ----- Bild ----- */
function draw3(w, h, r) {
  if (!g3 && !init3()) return false;
  if (!cam.ready) fit3();
  const { gl, main, glow } = g3, cv3 = $('#cv3'), W = Math.max(1, Math.round(w * r)), H = Math.max(1, Math.round(h * r)); if (cv3.width !== W || cv3.height !== H) { cv3.width = W; cv3.height = H; }
  const lit = S.lights.length > 0, solid = [], ghost = [], glass = [], pane = [], pts = [], M = matrix(W / H), gw = G.nx * G.c, gh = G.ny * G.c;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g3.light); if (g3.fresh) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lightCv); }
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, g3.amb); if (g3.fresh) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ambCv); }
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, g3.wall); if (g3.fresh && wallPix) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, wallPix.W, wallPix.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, wallPix.d);
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, g3.ceil); if (g3.fresh && ceilPix) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ceilPix.W, ceilPix.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, ceilPix.d);
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, g3.hole); if (g3.fresh && ceilPix) { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, ceilPix.W, ceilPix.H, 0, gl.RED, gl.UNSIGNED_BYTE, ceilPix.hole); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); } g3.fresh = false;
  const bg = S.set.plan3 && S.bg && imgs[S.bg.img] ? S.bg : null; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g3.plan);
  if (bg && g3.planId !== bg.img) { // sehr große Pläne auf die Grenze der Grafikkarte verkleinern
    let c = inkImg(imgs[bg.img]); const k = Math.min(1, Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)) / Math.max(c.width, c.height));
    if (k < 1) { const s = el('canvas', { width: Math.round(c.width * k), height: Math.round(c.height * k) }); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); c = s; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); g3.planId = bg.img;
  }
  quad3(solid, [G.x0, G.y0, 0], [G.x0 + gw, G.y0, 0], [G.x0 + gw, G.y0 + gh, 0], [G.x0, G.y0 + gh, 0], bg ? [1, 1, 1] : [.95, .92, .87], 2);
  scene.blocks.forEach((k, i) => prism(solid, k.p, 0, k.h, k.stair ? STAIR3 : [.66, .58, .5], ...(k.stair ? [STAIR3, 1] : G.solTall[i] ? [[.85, .78, .7], 3] : [[.97, .94, .9], 1]), undefined, false, wallModel().blocks[i]));
  S.blocks.forEach(b => { if (b.stair === 'wendel') prism(solid, disc3(b.x, b.y, .06), 0, b.h, LAMP3); });
  const edges = []; scene.blocks.forEach(k => { // Auswahl als Kanten, damit das Licht auf den Flächen sichtbar bleibt
    if (!isSel(S.blocks[k.i])) return; const n = k.p.length, cx = k.p.reduce((s, p) => s + p[0], 0) / n, cy = k.p.reduce((s, p) => s + p[1], 0) / n, P = k.p.map(p => { const L = Math.hypot(p[0] - cx, p[1] - cy) || 1; return [p[0] + (p[0] - cx) / L * .006, p[1] + (p[1] - cy) / L * .006]; });
    P.forEach((a, i) => { const b = P[(i + 1) % n], line = (u, v) => { vtx(edges, u, [.35, .6, 1], 0); vtx(edges, v, [.35, .6, 1], 0); }; line([...a, k.h + .006], [...b, k.h + .006]); if (n < 9) line([...a, k.stair ? k.h - S.blocks[k.i].h / S.blocks[k.i].stg : .006], [...a, k.h + .006]); });
  });
  S.doors.forEach(d => { if (isSel(d)) doorQuad(d).forEach((p, i, q) => { vtx(edges, p, [.35, .6, 1], 0); vtx(edges, q[(i + 1) % 4], [.35, .6, 1], 0); }); });
  walls3(solid, ghost, pane); ceil3(solid, glass); g3.picks = lamps3(solid, pts);
  const base = lit ? OUT3.map(v => v / 255) : [.6, .62, .64];
  gl.viewport(0, 0, W, H); gl.clearColor(...base, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
  const send = (a, type) => { if (!a.length) return; gl.bindBuffer(gl.ARRAY_BUFFER, g3.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STREAM_DRAW); [[0, 3, 0], [1, 3, 12], [2, 1, 24], [3, 2, 28]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); }); gl.drawArrays(type, 0, a.length / 9); };
  gl.useProgram(main.p); gl.uniformMatrix4fv(main.u('M'), false, M); gl.uniform1i(main.u('light'), 0); gl.uniform1i(main.u('plan'), 1); gl.uniform1i(main.u('amb'), 2); gl.uniform1i(main.u('wall'), 3); gl.uniform1i(main.u('ceil'), 4); gl.uniform1i(main.u('hole'), 5); gl.uniform4f(main.u('lb'), G.x0, G.y0, gw, gh);
  if (bg) gl.uniform4f(main.u('pb'), bg.x, bg.y, bg.w * bg.mpp, bg.h * bg.mpp); gl.uniform1f(main.u('showPlan'), bg ? bg.opacity : 0); gl.uniform1f(main.u('lit'), lit ? 1 : 0); gl.uniform1f(main.u('alpha'), 1);
  gl.disable(gl.BLEND); send(solid, gl.TRIANGLES); send(edges, gl.LINES);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.uniform1f(main.u('alpha'), .1); send(ghost, gl.TRIANGLES); gl.uniform1f(main.u('alpha'), .2); send(glass, gl.TRIANGLES); gl.uniform1f(main.u('alpha'), .18); send(pane, gl.TRIANGLES);
  gl.useProgram(glow.p); gl.uniformMatrix4fv(glow.u('M'), false, M); gl.uniform1f(glow.u('px'), FOCAL * H / 2); send(pts, gl.POINTS);
  if (hoverAt) setPeek(lampAt(hoverAt)); // nach einer Kamerabewegung kann eine andere Leuchte unter dem Zeiger liegen
  return true;
}
function png3() { // schärferes Bild als am Bildschirm
  peek = null; recalc(true); const [w, h] = css(), r = clamp(3000 / Math.max(w, h), 1, 4); draw3(w, h, r);
  const s = $('#cv3'), c = el('canvas', { width: s.width, height: s.height }); c.getContext('2d').drawImage(s, 0, 0); redraw(); return c;
}

/* ----- Bedienung ----- */
/* Schalter und Leuchten: nächster Punkt am Mauszeiger */
function pick3(s) {
  const [W, H] = css(), k = basis(); let best = null, bd = 16;
  (g3 && g3.picks || []).forEach(o => { const p = project3(o.p, W, H, k), a = Math.hypot(p[0] - s[0], p[1] - s[1]) - (o.q ? 4 : 0); if (p[2] > 0 && a < bd) { bd = a; best = o; } }); return best;
}
/* Umriss einer Tür auf der Seite, von der man schaut */
function doorQuad(d) {
  const { e } = basis(), n = nearWall([d.x, d.y], .1), c = Math.cos(d.rot * RAD), s = Math.sin(d.rot * RAD), k = (e[0] - d.x) * -s + (e[2] - d.y) * c > 0 ? 1 : -1, o = k * ((n && n.t || .07) / 2 + .01), w = d.w / 2;
  return [[-w, .01], [w, .01], [w, d.h], [-w, d.h]].map(([u, z]) => [d.x + c * u - s * o, d.y + s * u + c * o, z]);
}
/* Tür unter dem Mauszeiger, die nächste zuerst. Von innen nicht durch Wände */
function doorAt(s) {
  const [W, H] = css(), k = basis(); let best = null, bd = Infinity;
  S.doors.forEach(d => {
    if (d.win) return; const Q = doorQuad(d), P = Q.map(p => project3(p, W, H, k)); if (!P.every(p => p[2] > 0) || !inPoly(s[0], s[1], P)) return;
    const z = P.reduce((a, p) => a + p[2], 0); if (z < bd && !(cam.inside && scene.blocked(cam.x, cam.y, 1, (Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2, 1))) { bd = z; best = d; }
  });
  return best;
}
/* Leuchte unter dem Zeiger geht an, solange er dort bleibt. Kurze Wartezeit, damit beim Vorbeifahren nichts flackert */
let hoverAt = null, peekT = 0, peekNext = null;
function lampAt(s) {
  const o = pick3(s); if (!o || !o.l) return null;
  return cam.inside && scene.blocked(cam.x, cam.y, cam.z, ...o.p) ? null : o.l.id; // von innen nicht durch Wände
}
function setPeek(id) {
  if (id === peekNext) return; peekNext = id; clearTimeout(peekT);
  peekT = setTimeout(() => { if (peek !== peekNext) { peek = peekNext; redraw(true); } }, id ? 70 : 0);
}
function endHover() { hoverAt = null; setPeek(null); }
function bind3(cv3) {
  let d = null;
  const pos = e => { const r = cv3.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv3.addEventListener('pointerdown', e => { try { cv3.setPointerCapture(e.pointerId); } catch { /* Zeiger bereits losgelassen */ } d = { s: pos(e), at: pos(e), pan: e.button > 0 || e.shiftKey, on: false }; });
  cv3.addEventListener('pointermove', e => {
    const s = pos(e); if (!d) { cv3.style.cursor = pick3(s) || doorAt(s) ? 'pointer' : 'grab'; if (e.pointerType !== 'touch') { hoverAt = s; setPeek(lampAt(s)); } return; }
    if (!d.on && Math.hypot(s[0] - d.s[0], s[1] - d.s[1]) < 4) return; d.on = true; endHover(); cv3.style.cursor = 'grabbing';
    const dx = s[0] - d.at[0], dy = s[1] - d.at[1]; d.at = s;
    if (cam.inside) { const k = 2 * Math.atan(1 / FOCAL) / css()[1]; if (d.pan) walk(-dx * .01, dy * .01); else { cam.az += dx * k; cam.el = clamp(cam.el - dy * k, -1.4, 1.4); } }
    else if (d.pan) { const k = cam.d * 2 / FOCAL / css()[1], sa = Math.sin(cam.az), ca = Math.cos(cam.az), f = dy * k / Math.max(.35, Math.sin(cam.el)); cam.x += -ca * dx * k - sa * f; cam.y += sa * dx * k - ca * f; }
    else { cam.az -= dx * .008; cam.el = clamp(cam.el + dy * .008, .1, Math.PI / 2); }
    redraw();
  });
  cv3.addEventListener('pointerup', e => {
    const q = d; d = null; if (!q || q.on || q.pan) return; const o = pick3(pos(e));
    if (o && o.q) { if (targetsOf(o.q).length) { toggleSw(o.q); commit(); } else { sel = [{ kind: 'switches', id: o.q.id }]; toggleSw(o.q); refresh(); } return; }
    const door = o ? null : doorAt(pos(e)), t = o ? { kind: 'lights', id: o.l.id } : door && { kind: 'doors', id: door.id }, more = e.ctrlKey || e.metaKey;
    sel = !t ? more ? sel : [] : !more ? [t] : sel.some(k => k.id === t.id) ? sel.filter(k => k.id !== t.id) : [...sel, t]; refresh();
  });
  cv3.addEventListener('pointercancel', () => { d = null; endHover(); }); cv3.addEventListener('pointerleave', endHover);
  cv3.addEventListener('contextmenu', e => e.preventDefault());
  cv3.addEventListener('wheel', e => { e.preventDefault(); zoom3(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * .0012)); }, { passive: false });
  cv3.addEventListener('keydown', e => {
    const k = { ArrowLeft: [.1, 0], ArrowRight: [-.1, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k && !cam.inside) { e.preventDefault(); cam.az += k[0]; cam.el = clamp(cam.el + k[1], .1, Math.PI / 2); redraw(); }
    if (e.key === '+' || e.key === '-') zoom3(e.key === '+' ? 1.2 : 1 / 1.2);
  });
  cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); g3 = null; });
  cv3.addEventListener('webglcontextrestored', () => redraw(true));
}
function panel3() {
  const s = S.set, view = (az, e) => () => { leaveInside(); cam.az = az; cam.el = e; fit3(); refresh(); };
  return sect('3D-Ansicht', el('div', { class: 'row', style: 'margin-top:0' }, btn('Schräg', view(-.42, .92)), btn('Von oben', view(0, Math.PI / 2)), btn('Flach', view(-.42, .45)), btn('Innen', goInside, cam.inside ? 'primary' : '')),
    cam.inside || !G.zones.length ? null : el('h3', {}, 'Decke von oben gesehen'),
    cam.inside || !G.zones.length ? null : el('div', { class: 'seg' }, [['glass', 'Durchsichtig'], ['closed', 'Geschlossen'], ['open', 'Aus']].map(([v, t]) => el('button', { class: s.ceil3 === v ? 'on' : '', 'aria-pressed': s.ceil3 === v, onclick: () => { s.ceil3 = v; if (v !== 'open') s.cut3 = 100; commit(); } }, t))),
    cam.inside ? null : field('Wände zeigen bis', () => s.cut3, v => { s.cut3 = v; }, { unit: '%', min: 5, max: 100, step: 5, d: 0 }),
    S.bg ? check('Plan auf dem Boden zeigen', () => s.plan3, v => { s.plan3 = v; }) : null,
    el('p', { class: 'note' }, 'So hell, wie man es im Raum wahrnehmen würde: Wo kein Licht hinkommt, bleibt nur das Umgebungslicht, etwa von der Stadt durchs Fenster. Lichtkegel und Schatten werden auch auf Wänden und Möbelseiten berechnet. ' + (cam.inside ? 'Du gehst mit 1,80 m Kopfhöhe durch die Wohnung: W, A, S, D zum Gehen, mit Umschalt schneller, Ziehen zum Umsehen.' : 'Vordere Außenwände sind durchsichtig. „Innen“ stellt dich in den Raum, dort ist die Decke geschlossen. Mit W, A, S, D gehst du direkt los.')));
}
