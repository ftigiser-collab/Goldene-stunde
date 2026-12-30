// Goldene Stunde - Kartengenerator. Reine Daten, keine Grafik.
(function () {
const GS = globalThis.GS = globalThis.GS || {};
GS.LV = 2.4; // Höhe einer Ebene in Metern
GS.rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ob = Höhe des Hindernisses (1 = halbe Deckung, ab 2 = volle), top = oben begehbar, wat = Wasserfläche
const K = GS.KIND = {
  container: { w: 4, d: 2, ob: 2.4 }, contop: { w: 4, d: 2, top: 1 }, stack: { w: 4, d: 2, ob: 4.8 },
  crate: { w: 1, d: 1, ob: 1 }, crates: { w: 2, d: 1, ob: 1 }, pallet: { w: 2, d: 2, ob: 1 }, barrel: { w: 1, d: 1, ob: 1 },
  forklift: { w: 2, d: 1, ob: 1 }, bollard: { w: 1, d: 1, ob: 1 }, barrier: { w: 3, d: 1, ob: 1 }, mast: { w: 1, d: 1, ob: 1 },
  planter: { w: 3, d: 1, ob: 1 }, ac: { w: 2, d: 2, ob: 1 }, glass: { w: 4, d: 3, ob: 2.8 }, wtank: { w: 2, d: 2, ob: 3.4 },
  deck: { w: 4, d: 3, top: 1 }, solar: { w: 3, d: 1, ob: 1 }, lift: { w: 3, d: 3, ob: 3 }, bench: { w: 2, d: 1, ob: 1 }, tree: { w: 1, d: 1, ob: 1 },
  stall: { w: 3, d: 1, ob: 1 }, kiosk: { w: 2, d: 2, ob: 2.8 }, trike: { w: 2, d: 1, ob: 1 }, pillar: { w: 1, d: 1, ob: 4 }, house: { w: 4, d: 3, top: 1 },
  tank: { w: 3, d: 3, ob: 4 }, pipe: { w: 4, d: 1, ob: 1 }, pump: { w: 1, d: 1, ob: 1 }, gang: { w: 4, d: 3, top: 1 }, wall: { w: 3, d: 1, ob: 3 },
  rack: { w: 4, d: 1, ob: 2.6 }, desk: { w: 2, d: 1, ob: 1 },
  basin: { w: 3, d: 3, wat: 1 }, valve: { w: 1, d: 1, ob: 1 }, pumpe2: { w: 2, d: 2, ob: 2.6 }
};
// Vorlagen auf 5x5 Feldern: [Art, x, z, gedreht]
const P = {
  kai: [
    [['contop', 0, 1], ['crate', 4, 4], ['barrel', 1, 4]], [['container', 1, 0, 1], ['crates', 3, 4], ['bollard', 4, 1]], [['forklift', 1, 1], ['crates', 0, 3], ['crate', 4, 2], ['barrel', 3, 4]],
    [['stack', 0, 2], ['barrel', 4, 0], ['crate', 1, 4]], [['barrier', 0, 1], ['pallet', 3, 3], ['bollard', 0, 4]], [['pallet', 0, 0], ['mast', 4, 0], ['crates', 2, 3], ['crate', 0, 4]],
    [['contop', 1, 0, 1], ['pallet', 3, 3], ['barrel', 0, 4]], [['container', 0, 0], ['crates', 0, 3], ['forklift', 3, 4]], [['crate', 1, 1], ['crate', 3, 1], ['barrier', 1, 3]]
  ],
  dach: [
    [['planter', 0, 0], ['planter', 2, 3], ['bench', 1, 2]], [['ac', 0, 0], ['ac', 3, 2], ['planter', 0, 4]], [['glass', 0, 1], ['planter', 1, 0]], [['wtank', 1, 1], ['planter', 2, 4], ['crate', 4, 1]],
    [['deck', 0, 1], ['crate', 4, 4]], [['solar', 0, 0], ['solar', 2, 2], ['solar', 0, 4]], [['lift', 1, 0], ['ac', 0, 3], ['bench', 3, 4]], [['tree', 1, 1], ['planter', 2, 1], ['planter', 0, 3], ['tree', 4, 3]],
    [['deck', 1, 0, 1], ['planter', 0, 4, 0]]
  ],
  markt: [
    [['stall', 0, 1], ['stall', 2, 3], ['crate', 4, 1]], [['kiosk', 1, 1], ['crates', 3, 4], ['trike', 0, 4]], [['house', 0, 1], ['crate', 4, 4]], [['stall', 0, 0], ['pillar', 4, 0], ['stall', 1, 4], ['pillar', 0, 3]],
    [['trike', 0, 1], ['stall', 2, 3], ['pillar', 4, 1]], [['bench', 0, 0], ['tree', 3, 1], ['stall', 0, 3], ['crate', 4, 4]], [['stall', 1, 0, 1], ['stall', 3, 1, 1], ['crate', 0, 4]], [['house', 1, 0, 1], ['crates', 0, 4], ['barrel', 4, 3]],
    [['kiosk', 0, 0], ['stall', 2, 3], ['crate', 4, 1]]
  ],
  werk: [
    [['tank', 0, 0], ['pipe', 1, 4], ['valve', 4, 1]], [['gang', 0, 1], ['barrel', 4, 4]], [['basin', 1, 0], ['pipe', 0, 4], ['pump', 0, 1]], [['pumpe2', 0, 0], ['pipe', 4, 0, 1], ['crates', 0, 4]],
    [['wall', 0, 1], ['crates', 0, 3], ['valve', 4, 3]], [['pipe', 0, 1], ['pipe', 1, 3], ['pump', 4, 4]], [['tank', 1, 1], ['pump', 0, 0], ['barrel', 4, 4]], [['gang', 1, 0, 1], ['pipe', 0, 4], ['valve', 0, 1]],
    [['pumpe2', 2, 1], ['wall', 0, 4], ['pump', 0, 1]]
  ]
};
// Güterzug: vier Wagen auf 8 Feldern Breite, dazwischen Übergangsbleche
const WAG = [
  [['contop', 0, 0, 1], ['container', 6, 2, 1], ['crate', 3, 2], ['barrel', 4, 5], ['crates', 0, 6]], [['container', 0, 2, 1], ['contop', 6, 0, 1], ['pallet', 3, 3], ['crate', 6, 6]],
  [['tank', 0, 2], ['crates', 5, 1], ['pipe', 4, 5], ['barrel', 3, 0]], [['forklift', 1, 1], ['contop', 5, 2, 1], ['crates', 0, 5], ['crate', 3, 5]], [['tank', 5, 1], ['contop', 0, 1, 1], ['crate', 3, 5], ['barrel', 3, 1]]
];
const PLACE = {
  zug(M, put, R, ri) {
    const id = (x, z) => z * M.w + x; M.vd = new Uint8Array(M.w * M.h).fill(1); M.wk.fill(0); for (let z = 0; z < M.h; z++) { const gap = z === 7 || z === 15 || z === 23; for (let x = gap ? 8 : 6; x <= (gap ? 11 : 13); x++) { M.vd[id(x, z)] = 0; M.wk[id(x, z)] = 1; } }
    M.lz.push({ x: 9 + ri(2), z: 27, near: true }); const px = 9 + ri(2); M.pat.push({ x: px, z: 2 }); put('barrier', px - 1, 0, 0); put('crate', px - 2, 2, 0); put('crate', px + 2, 2 + ri(2), 0); put('crate', px + (ri(2) ? 1 : -1), 4, 0); put('barrel', 6, 5, 0); put('crates', 12, 5, 0);
    let last = -1; for (const z0 of [8, 16]) { let k; do k = ri(WAG.length); while (k === last); last = k; const mir = R() < .5; for (const [n, x, z, rot] of WAG[k]) { const q = K[n], fw = rot ? q.d : q.w; put(n, 6 + (mir ? 8 - x - fw : x), z0 + z, rot); } }
    put('crates', 6, 24, 0); put('crate', 13, 24, 0); put('barrel', 13, 29, 0);
  },
  halle(M, put, R, ri) {
    M.indoor = true; M.lz.push({ x: 9 + ri(2), z: 27, near: true }); const px = 9 + ri(2); M.pat.push({ x: px, z: 2 }); put('desk', px - 1, 0, 0); put('crate', px + (ri(2) ? 2 : -2), 3, 0); put('crate', px - 1, 4, 0); put('desk', px + 1, 5, 0);
    for (const x of [0, 3, 14, 17]) put('wall', x, 23, 0); for (const x of [2, 5, 14, 17]) for (const z of [4, 10, 16]) { const v = R(); if (v < .82) put('rack', x, z + ri(2), 1); else put(v < .92 ? 'ac' : 'crates', x, z + 1, 0); }
    put('rack', 8, 8 + ri(2), 0); put('rack', 8, 14 + ri(2), 0); for (const [x, z] of [[8, 11], [11, 12], [8, 18], [11, 19], [10, 21]]) if (R() < .8) put(['desk', 'crates', 'barrel', 'crate'][ri(4)], x, z, 0); put('ac', 0, 13, 0); put('ac', 18, 8, 0);
    put('pallet', 1, 25, 0); put('forklift', 15, 25, 0); put('crates', 3, 28, 0); put('crate', 17, 28, 0); put('barrel', 13, 24, 0);
  }
};
GS.genMap = function (venue, seed, nPat) {
  for (let tr = 0; tr < 80; tr++) { const m = build(venue, seed + tr * 7919, nPat); if (m) return m; }
  throw new Error('Karte nicht baubar');
};
function build(venue, seed, nPat) {
  const R = GS.rng(seed), w = 20, h = 30, n = w * h, ri = k => Math.floor(R() * k);
  const M = { venue, seed, w, h, fl: new Int8Array(n), ob: new Float32Array(n), wk: new Uint8Array(n).fill(1), wat: new Uint8Array(n), links: {}, objs: [], lz: [], pat: [], spawn: [], cells: [], lamps: [] };
  const id = (x, z) => z * w + x;
  const put = (k, x, z, rot) => {
    const q = K[k], fw = rot ? q.d : q.w, fd = rot ? q.w : q.d;
    if (x < 0 || z < 0 || x + fw > w || z + fd > h) return null;
    for (let j = 0; j < fd; j++) for (let i = 0; i < fw; i++) { const t = id(x + i, z + j); if (M.ob[t] || M.fl[t] || M.wat[t] || !M.wk[t]) return null; }
    const o = { k, x, z, w: fw, d: fd, rot: rot ? 1 : 0, v: R() };
    for (let j = 0; j < fd; j++) for (let i = 0; i < fw; i++) {
      const t = id(x + i, z + j);
      if (q.top) M.fl[t] = q.top; else if (q.wat) { M.wat[t] = 1; M.wk[t] = 0; } else { M.ob[t] = q.ob; M.wk[t] = 0; }
    }
    if (q.top) { // Leitern an zwei Seiten
      o.lad = [];
      const sides = rot ? [[0, 1], [0, -1], [1, 0]] : [[1, 0], [-1, 0], [0, 1]];
      for (const [dx, dz] of sides) {
        const a = [dx > 0 ? x + fw - 1 : dx < 0 ? x : x + (fw >> 1), dz > 0 ? z + fd - 1 : dz < 0 ? z : z + (fd >> 1)];
        o.lad.push({ a, b: [a[0] + dx, a[1] + dz], dx, dz });
      }
    }
    M.objs.push(o); return o;
  };
  if (venue === 'kai') for (let z = 0; z < h; z++) for (let x = 0; x < 2; x++) { M.wat[id(x, z)] = 1; M.wk[id(x, z)] = 0; }
  if (PLACE[venue]) PLACE[venue](M, put, R, ri); else {
  // Zellen 4 x 6
  const pc = 1 + ri(2), near = { cx: R() < .5 ? 0 : 3, cz: 2 + ri(2) }, far = { cx: 1 + ri(2), cz: 5 };
  if (venue === 'kai' && near.cx === 0) near.cx = 3;
  const pCells = [[pc, 0]], pool = [];
  for (let cz = 0; cz < 3; cz++) for (let cx = venue === 'kai' ? 1 : 0; cx < 4; cx++) if (!(cx === near.cx && cz === near.cz)) pool.push([cx, cz]);
  while (pCells.length < nPat) { const c = pool[ri(pool.length)]; if (pCells.every(q => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) >= 2)) pCells.push(c); else if (R() < .02) return null; }
  let last = -1;
  for (let cz = 0; cz < 6; cz++) for (let cx = 0; cx < 4; cx++) {
    const x0 = cx * 5, z0 = cz * 5;
    if ((cx === near.cx && cz === near.cz) || (cx === far.cx && cz === far.cz)) { const nr = cz !== 5; M.lz.push({ x: x0 + 2, z: z0 + 2, near: nr }); continue; }
    const pi = pCells.findIndex(c => c[0] === cx && c[1] === cz);
    if (pi >= 0) {
      const px = x0 + 2, pz = z0 + 2; M.pat[pi] = { x: px, z: pz }; const hk = { kai: 'crate', dach: 'crate', markt: 'crate', werk: 'pump' }[venue], lk = { kai: 'barrier', dach: 'planter', markt: 'stall', werk: 'pipe' }[venue];
      put(lk, x0 + (lk === 'pipe' ? 0 : 1), z0, 0); put(hk, x0, z0 + 2, 0); put(hk, x0 + 4, z0 + 2 + ri(2), 0); put(hk, x0 + 1 + ri(3), z0 + 4, 0); continue;
    }
    let k; do k = ri(P[venue].length); while (k === last); last = k;
    const mir = R() < .5, sh = venue === 'kai' && cx === 0;
    for (const [kn, x, z, rot] of P[venue][k]) {
      const q = K[kn], fw = rot ? q.d : q.w; let xx = mir ? 5 - x - fw : x; if (sh) { if (fw > 2) continue; xx = Math.max(2, xx); }
      put(kn, x0 + xx, z0 + z, rot);
    }
  }
  }
  M.lz.sort((a, b) => (b.near ? 1 : 0) - (a.near ? 1 : 0));
  // Patienten- und Landefelder freihalten
  if (!M.lz.length || M.pat.length < nPat || M.pat.includes(undefined)) return null;
  for (const p of M.pat) if (!M.wk[id(p.x, p.z)]) return null;
  // Leitern nur dort, wo unten Platz ist
  for (const o of M.objs) if (o.lad) {
    o.lad = o.lad.filter(l => { const [bx, bz] = l.b; return bx >= 0 && bz >= 0 && bx < w && bz < h && M.wk[id(bx, bz)] && !M.fl[id(bx, bz)]; }).slice(0, 2);
    for (const l of o.lad) { const a = id(...l.a), b = id(...l.b); (M.links[a] = M.links[a] || []).push(b); (M.links[b] = M.links[b] || []).push(a); }
  }
  // Erreichbarkeit
  const seen = new Uint8Array(n), q = [id(M.lz[M.lz.length - 1].x, M.lz[M.lz.length - 1].z)]; seen[q[0]] = 1;
  while (q.length) { const c = q.pop(), x = c % w, z = c / w | 0; const go = t => { if (!seen[t] && M.wk[t]) { seen[t] = 1; q.push(t); } };
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz; if (X >= 0 && Z >= 0 && X < w && Z < h && M.fl[id(X, Z)] === M.fl[c]) go(id(X, Z)); } (M.links[c] || []).forEach(go); }
  for (const p of [...M.pat, ...M.lz]) if (!seen[id(p.x, p.z)]) return null;
  let blocked = 0; for (let i = 0; i < n; i++) if (M.wk[i] && !seen[i]) { M.wk[i] = 0; blocked++; } if (blocked > 14) return null;
  // Eingänge der Pegelwacht am Kartenrand
  const cand = []; for (let i = 0; i < n; i++) { const x = i % w, z = i / w | 0; if (seen[i] && !M.fl[i] && (venue === 'zug' ? (z < 2 || x === 6 || x === 13) && z < 21 : z < 1 || ((x > w - 2 || x < (venue === 'kai' ? 3 : 1)) && z < 20))) cand.push({ x, z }); }
  for (let k = 0; k < 5 && cand.length; k++) { cand.sort((a, b) => dmin(b) - dmin(a)); const c = cand[ri(Math.min(5, cand.length))]; M.spawn.push(c); }
  function dmin(c) { let d = 99; for (const s of [...M.spawn, ...M.lz]) d = Math.min(d, Math.hypot(s.x - c.x, s.z - c.z)); return d; }
  // Lampen
  const lc = { kai: [1, .62, .28], dach: [1, .78, .5], markt: [1, .5, .22], werk: [.62, 1, .72], zug: [1, .6, .3], halle: [.4, .85, 1] }[venue];
  for (const o of M.objs) {
    const cx = o.x + o.w / 2 - .5, cz = o.z + o.d / 2 - .5, L = (dx, y, dz, c, i, r) => M.lamps.push({ x: cx + dx, y, z: cz + dz, c, i, r });
    if (o.k === 'mast') L(0, 5.6, 0, o.v < .5 ? [1, .35, .62] : [.35, .88, 1], 1.5, 8); else if (o.k === 'stall') L(0, 1.9, 0, o.v < .35 ? [1, .3, .25] : o.v < .6 ? [1, .72, .3] : [.35, .85, .8], 1.1, 4.4);
    else if (o.k === 'kiosk') L(0, 2.5, 1.4, [.4, .9, .95], 1.1, 5); else if (o.k === 'pillar') L(0, 3, 0, [1, .55, .22], .9, 5); else if (o.k === 'glass') L(0, 1.6, 0, [1, .55, .8], 1.3, 5.5);
    else if (o.k === 'lift') L(0, 2.5, 2, lc, 1, 5); else if (o.k === 'pumpe2') L(0, 3, 0, [1, .35, .2], .9, 5); else if (o.k === 'wall') L(0, 2.8, .7, lc, 1.1, 6); else if (o.k === 'gang' || o.k === 'deck') L(0, .8, 0, lc, .7, 4.5);
    else if (o.k === 'contop' && o.v < .5) L(0, 3.4, 0, lc, .8, 6); else if (o.k === 'bench') L(0, 1.2, 0, lc, .6, 3.5); else if (o.k === 'tank' && o.v < .6) L(1.8, 3.2, 0, lc, 1, 6); else if (o.k === 'rack') L(0, 1.6, 0, o.v < .3 ? [1, .25, .45] : [.25, .8, 1], .95, 4.6); else if (o.k === 'desk') L(0, 1.4, 0, lc, .7, 3.4); else if (o.k === 'basin') L(0, .3, 0, [.2, .8, .7], .6, 4);
  }
  if (venue === 'zug') for (const z of [7, 15, 23]) L0(6.4, 1.4, z); if (venue === 'halle') for (const z of [23, 12, 1]) for (const x of [0, 19]) M.lamps.push({ x, y: 2.8, z, c: [1, .16, .2], i: 1, r: 6 }); function L0(x, y, z) { for (const q of [x, 19 - x]) M.lamps.push({ x: q, y, z, c: [1, .16, .25], i: 1.1, r: 5 }); }
  for (const p of M.pat) M.lamps.push({ x: p.x, y: 1.5, z: p.z, c: [1, .85, .6], i: .7, r: 3.6 });
  return M;
}
})();
