// Goldene Stunde - Regelwerk. Kennt keine Grafik: Jede Aktion ändert den Zustand B und legt Ereignisse in B.ev ab,
// die battle.js der Reihe nach abspielt. Läuft deshalb auch ohne Browser (Balance-Tests).
(function () {
const GS = globalThis.GS = globalThis.GS || {};
const E = GS.E = {}, LV = GS.LV;
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], D8 = [...D4, [1, 1], [1, -1], [-1, 1], [-1, -1]];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
E.dist = dist;
const ev = (B, t, o) => { B.ev.push({ t, ...o }); };
const id = (B, x, z) => z * B.w + x, inb = (B, x, z) => x >= 0 && z >= 0 && x < B.w && z < B.h;
E.id = id;
// Sonderakten hängen ihre eigenen Regeln hier ein (js/cases.js)
const hook = (B, n, ...a) => { const q = GS.SP && GS.SP[B.ms.sp]; return q && q[n] ? q[n](B, ...a) : undefined; };
E.hook = hook; E.ev = ev;
// Was der Tarif hergibt. Ohne Vertrag fliegt nur das Nötigste mit
E.support = ms => ms.type === 'finale' ? { seats: 4, blood: 3, bord: true, abw: 1, puls: 2, frist: 0 } : GS.TAR[ms.tar === undefined ? 'standard' : ms.tar] || { seats: 4, blood: 1, bord: false, abw: 0, puls: 0, frist: 0 };

// ---------- Aufbau
E.create = function (ms, squad, opt) {
  const M = GS.genMap(ms.venue, ms.seed, ms.patients.length), R = GS.rng(ms.seed ^ 0x51ab), up = opt.up || {}, lvl = ms.lvl, T = E.support(ms);
  const B = { ms, M, w: M.w, h: M.h, fl: M.fl, ob: M.ob, wk: Uint8Array.from(M.wk), wat: M.wat, T, frist: T.frist, indoor: !!M.indoor, flag: {}, links: M.links, R, up, lvl, smoke: {}, shields: [], units: [], pats: [], turn: 0, side: 'team', puls: clamp((opt.puls || 0) + T.puls, 0, 10), blood: T.blood + (opt.blood || 0), ev: [], over: null, alarm: 0, waves: [], hold: false, stat: { hit: 0, shots: 0, out: 0, treat: 0, foeTreat: 0 }, uid: 1 };
  squad.forEach((s, i) => {
    const c = GS.CLS[s.cls], pk = s.perks || [], has = k => pk.includes(k), wpn = s.wpn && GS.WPN[s.wpn] && GS.WPN[s.wpn].cls === s.cls ? s.wpn : c.wpn, G = GS.GEAR[s.gear] ? s.gear : null;
    const mx = c.hp + (s.rank || 0) + (up.weste1 ? 2 : 0) + (has('hart') || has('seil') ? 2 : 0) + (has('breit') ? 3 : 0);
    B.units.push({ id: B.uid++, side: 'team', cls: s.cls, name: s.nick, sid: s.id, perks: pk, max: mx, hp: Math.max(1, mx - (s.wound || 0)), aim: c.aim + Math.min(3, s.rank || 0) * 3 + (up.optik ? 7 : 0) + (has('kalt') ? 10 : 0) + (G === 'linse' ? 8 : 0), mob: c.mob + (has('flink') ? 1 : 0) + (G === 'grapnel' ? 1 : 0), wpn, gear: G, gel: G === 'gel' ? 1 : 0, arm: (up.weste2 ? 1 : 0) + (has('fels') ? 1 : 0), def: has('hart') ? 10 : 0, ap: 3, shots: 0, cd: {}, use: { verband: (s.cls === 'doc' ? 3 + (has('feld') ? 2 : 0) + (G === 'kit' ? 2 : 0) : G === 'kit' ? 1 : 0), nebel: 2 + (has('rauch') ? 2 : 0), granate: 1, blitz: 1, stunde: 1, alle: 1, sturm: 1 }, x: -1, z: -1, ow: 0, xp: 0 });
  });
  const L = B.units.find(u => u.perks.includes('rep')), FS = B.units.some(u => u.perks.includes('fern')) ? 1 : 0;
  B.bird = { id: 'bird', side: 'team', name: 'Vogel', x: 0, z: 0, max: 10 + (up.rumpf ? 6 : 0) + (L ? 4 : 0), ap: 2 + FS, apm: 2 + FS, cd: {}, use: { abwurf: T.abw ? T.abw + (up.kiste ? 1 : 0) : 0 }, gone: 0, landed: false, r: up.licht ? 3.6 : 2.7, regen: !!L };
  B.bird.hp = B.bird.max;
  ms.patients.forEach((p, i) => { const q = M.pat[i]; E.addPat(B, p, q.x, q.z, !!opt.known); });
  // Gegner
  let bud = ms.foeBudget != null ? ms.foeBudget : (5.4 + lvl * 1.35 + Math.max(0, lvl - 6) * 1.3) * (ms.k || 1);
  const pool = lvl < 2 ? ['posten', 'posten', 'hornisse', 'brecher'] : lvl < 4 ? ['posten', 'brecher', 'hornisse', 'posten', 'stoerer'] : lvl < 5 ? ['posten', 'brecher', 'hornisse', 'stoerer', 'harpune', 'flicker'] : lvl < 6 ? ['posten', 'brecher', 'hornisse', 'stoerer', 'harpune', 'flicker', 'scharf'] : ['posten', 'brecher', 'hornisse', 'stoerer', 'harpune', 'koloss', 'flicker', 'scharf', 'geist', 'posten'];
  const list = []; if (ms.type === 'finale') { list.push('rott'); bud -= 6; }
  let guard = 0; while (bud >= 2 && guard++ < 60) { const k = pool[Math.floor(R() * pool.length)]; if (GS.FOE[k].cost > bud || list.filter(q => q === k).length > (k === 'posten' ? 4 : k === 'koloss' || k === 'flicker' ? 1 : k === 'scharf' ? lvl < 8 ? 1 : 2 : 2)) continue; list.push(k); bud -= GS.FOE[k].cost; }
  const anchors = []; B.pats.forEach(p => anchors.push({ x: p.x, z: p.z, r: 5 })); anchors.push({ x: 5 + R() * 10, z: 8 + R() * 4, r: 4 });
  list.forEach((k, i) => { const a = anchors[i % anchors.length]; let best = null, bs = -1e9;
    for (let t = 0; t < 30; t++) { const x = Math.round(a.x + (R() - .5) * 2 * a.r), z = Math.round(a.z + (R() - .5) * 2 * a.r); if (!inb(B, x, z) || !E.free(B, x, z)) continue; if (M.lz.some(l => Math.hypot(l.x - x, l.z - z) < 7)) continue; const s = R() * 3 + (B.fl[id(B, x, z)] ? 2 : 0) - (B.pats.some(p => Math.hypot(p.x - x, p.z - z) < 2) ? 4 : 0); if (s > bs) { bs = s; best = { x, z }; } }
    if (!best) { for (const s of M.spawn) if (E.free(B, s.x, s.z)) { best = s; break; } }
    if (best) E.addFoe(B, k, best.x, best.z, false); });
  hook(B, 'setup'); return B;
};
E.addPat = function (B, p, x, z, known) { // must = darum geht es im Einsatz, tar = wer zahlt (null = niemand)
  const ms = B.ms, i = B.pats.length, tar = p.tar === undefined ? (ms.tar === undefined ? 'standard' : ms.tar) : p.tar, q = { id: 'p' + i, i, name: p.name, age: p.age, kind: p.kind || 'pat', x, z, res: p.res, tar, must: tar != null || ms.tar == null, inj: p.inj.map(k => ({ k, known: !!known, fixed: false, left: GS.INJ[k].work || 0 })), st: 'ok', arrest: null, by: null, aboard: false, jam: 0, blood: 0 }; B.pats.push(q); return q;
};
// Aufwertung ab höherer Stufe: je Typ höchstens eine im Feld, insgesamt langsam mehr
function elite(B, k) { for (const t in GS.TRAIT) { const T = GS.TRAIT[t]; if (T.of !== k || B.lvl < T.min) continue; const E1 = B.units.filter(u => u.side === 'foe' && u.hp > 0 && u.tr); if (E1.some(u => u.tr === t) || E1.length >= 1 + Math.floor((B.lvl - 3) / 2)) return null; return B.R() < .45 + (B.lvl - T.min) * .15 ? t : null; } return null; }
const kann = E.kann = (u, t) => u.hp > 0 && u.tr === t && !(u.mute > 0), fx = E.fx = (u, k) => !!u.wpn && GS.WPN[u.wpn].fx === k;
// Rüstung und Schirm aus Sicht des Schützen
E.arm = function (B, t, from) { let a = t.arm || 0, n = ''; if (t.tr === 'front') { const on = kann(t, 'front') && !t.prone, k = Math.cos(Math.atan2(from.x - t.x, from.z - t.z) - t.dir); a = on && k > .25 ? 4 : 0; n = on ? k > .25 ? 'Frontplatte, 4 Rüstung' : 'Von der Seite, keine Rüstung' : ''; } return { a, n }; };
E.schirm = (B, t) => t.side === 'foe' && B.units.some(u => u !== t && kann(u, 'schirm') && dist(u, t) <= 4.3);
E.vorschau = function (ms, up) { const B = E.create({ ...ms }, [], { up: up || {} }), o = []; for (const f of B.units) { const k = f.cls + (f.tr || ''), q = o.find(q => q.k === k); if (q) q.n++; else o.push({ k, cls: f.cls, tr: f.tr, name: f.name, n: 1 }); } return o; };
E.addFoe = function (B, k, x, z, alert) {
  const f = GS.FOE[k], hpb = f.boss ? 0 : Math.floor((B.lvl - 1) / 3), tr = elite(B, k), u = { id: B.uid++, side: 'foe', cls: k, tr, cloak: !!f.cloak, dir: B.R() * 6.28, name: tr && !(GS.FAC[B.ms.fac] && GS.FAC[B.ms.fac].n[k]) ? GS.TRAIT[tr].name : ((GS.FAC[B.ms.fac] || GS.FAC.wacht).n[k] || f.name) + (tr ? ', ' + GS.TRAIT[tr].name : ''), max: f.hp + hpb, hp: f.hp + hpb, aim: f.aim + Math.min(9, B.lvl * .9), mob: f.mob, wpn: f.wpn, arm: f.arm || 0, def: f.def || 0, ap: 2, shots: 0, x, z, alert, ow: 0, fly: f.fly, mech: f.mech, boss: f.boss, big: f.big, role: f.role };
  B.units.push(u); return u;
};
E.lzTiles = l => { const o = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) o.push([l.x + i, l.z + j]); return o; };
E.ropeOk = function (B, x, z) { // Abseilen geht überall unter freiem Himmel mit Platz und Abstand
  if (!E.free(B, x, z) || E.foes(B).some(f => Math.hypot(f.x - x, f.z - z) < 6.5)) return false; let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (E.free(B, x + i, z + j) && B.fl[id(B, x + i, z + j)] === B.fl[id(B, x, z)]) n++; return n >= 5;
};
E.drop = function (B, lz, mode) { // mode: 'land' = aussteigen, 'rope' = abseilen
  const team = B.units.filter(u => u.side === 'team'), land = mode === 'land'; B.lz0 = lz; B.turn = 1; B.bird.x = lz.x; B.bird.z = lz.z; B.bird.landed = land; const S = land ? [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0]] : [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], fl = B.fl[id(B, lz.x, lz.z)]; let i = 0;
  for (const u of team) { let s = null; while (i < S.length && !s) { const [a, b] = S[i++]; if (E.free(B, lz.x + a, lz.z + b) && B.fl[id(B, lz.x + a, lz.z + b)] === fl) s = { x: lz.x + a, z: lz.z + b }; } s = s || near(B, lz.x, lz.z) || lz; u.x = s.x; u.z = s.z; if (!land) u.ap = 2; }
  ev(B, 'insert', { lz: { x: lz.x, z: lz.z }, mode: land ? 'land' : 'rope', ids: team.map(u => u.id) }); if (land) for (const f of E.foes(B)) if (dist(f, lz) < 11) wake(B, f, false); E.sight(B);
};

// ---------- Raster, Sicht, Deckung
E.at = (B, x, z) => B.units.find(u => u.x === x && u.z === z && u.st !== 'gone' && u.hp > 0) || B.pats.find(p => p.x === x && p.z === z && !p.by && !p.aboard);
E.free = (B, x, z) => inb(B, x, z) && B.wk[id(B, x, z)] && !E.hull(B, x, z) && !E.at(B, x, z) && !B.shields.some(s => s.x === x && s.z === z) && !B.units.some(u => u.hp <= 0 && u.st !== 'gone' && u.x === x && u.z === z);
E.hull = (B, x, z) => B.wrack && x === B.wrack.x && Math.abs(z - B.wrack.z) <= 1 || B.bird && B.bird.landed && !B.bird.gone && x === B.bird.x && Math.abs(z - B.bird.z) <= 1;
const obst = (B, x, z) => { const i = id(B, x, z); let o = B.ob[i]; if (E.hull(B, x, z)) o = 2.4; if (B.shields.length) for (const s of B.shields) if (s.x === x && s.z === z) o = Math.max(o, 2.2); return o; };
E.floorY = (B, x, z) => inb(B, x, z) ? B.fl[id(B, x, z)] * LV : 0;
const top = (B, x, z) => B.fl[id(B, x, z)] * LV + obst(B, x, z);
// Strahl durch das Raster, Felder als leicht geschrumpfte Quader. Gibt den Anteil bis zum ersten Treffer zurück (1 = frei).
// skip(x,z) nimmt Felder aus. Koordinaten in Feldern, Höhe in Metern.
const INS = .44;
E.trace = function (B, ax, ay, az, bx, by, bz, skip) {
  const dx = bx - ax, dz = bz - az, dy = by - ay; let x = Math.round(ax), z = Math.round(az); const ex = Math.round(bx), ez = Math.round(bz), sx = Math.sign(dx), sz = Math.sign(dz); let tx = dx ? ((x + sx * .5) - ax) / dx : 9, tz = dz ? ((z + sz * .5) - az) / dz : 9; const ux = dx ? Math.abs(1 / dx) : 9, uz = dz ? Math.abs(1 / dz) : 9;
  for (let g = 0; g < 90; g++) {
    if (inb(B, x, z) && !(skip && skip(x, z))) { const h = top(B, x, z); let t0 = 0, t1 = 1; for (const [o, d, c] of [[ax, dx, x], [az, dz, z]]) { if (!d) { if (Math.abs(o - c) > INS) { t0 = 2; } continue; } let u = (c - INS - o) / d, v = (c + INS - o) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } if (t0 < t1) { const y0 = ay + dy * t0, y1 = ay + dy * t1; if (Math.min(y0, y1) < h - .02) return y0 < h ? t0 : t0 + (t1 - t0) * (y0 - h) / (y0 - y1); } }
    if (x === ex && z === ez || Math.min(tx, tz) > 1) break; if (tx < tz) { x += sx; tx += ux; } else { z += sz; tz += uz; }
  }
  return 1;
};
// Standpunkt plus Ausweichpunkte neben voller Deckung (dorthin lehnt sich die Figur wirklich)
const LEAN = .66;
function peek(B, u, tx, tz) {
  const x = u.x, z = u.z, o = [[x, z]]; if (u.fly) return o; const f = E.floorY(B, x, z), l = Math.hypot(tx - x, tz - z) || 1;
  for (const [dx, dz] of D4) { if (!inb(B, x + dx, z + dz) || top(B, x + dx, z + dz) - f < 1.8 || ((tx - x) * dx + (tz - z) * dz) / l < .15) continue; for (const s of [1, -1]) { const X = x + dz * s, Z = z + dx * s; if (inb(B, X, Z) && B.wk[id(B, X, Z)] && Math.abs(top(B, X, Z) - f) < .1) o.push([x + dz * s * LEAN, z + dx * s * LEAN]); } }
  return o;
}
E.los = function (B, a, b) { // freie Schusslinie? liefert p (Schütze), q (Ziel)
  const ya = E.floorY(B, a.x, a.z) + (a.fly ? 1.9 : 1.45), yb = E.floorY(B, b.x, b.z) + (b.fly ? 1.9 : b.hp <= 0 ? .5 : 1.3), own = (x, z) => x === a.x && z === a.z || x === b.x && z === b.z;
  const pa = peek(B, a, b.x, b.z), pb = peek(B, b, a.x, a.z); let best = null, bs = 9;
  for (let i = 0; i < pa.length; i++) for (let j = 0; j < pb.length; j++) { const s = (i ? 1 : 0) + (j ? 1.1 : 0); if (s >= bs) continue; if (E.trace(B, pa[i][0], ya, pa[i][1], pb[j][0], yb, pb[j][1], own) >= 1) { best = { p: pa[i], q: pb[j], ya, yb }; bs = s; } }
  return best;
};
E.clear = function (B, a, b, L) { // sichtbarer Anteil des Ziels, eigene Deckung und Deckung des Ziels zählen hier nicht (die steht extra)
  L = L || E.los(B, a, b); if (!L) return 0; const f = E.floorY(B, b.x, b.z), dx = L.q[0] - L.p[0], dz = L.q[1] - L.p[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * .26, nz = dx / l * .26, by = b.fly ? 1.5 : 0;
  const skip = (x, z) => Math.abs(x - a.x) + Math.abs(z - a.z) <= 1 || Math.abs(x - b.x) + Math.abs(z - b.z) <= 1 && E.floorY(B, x, z) <= f + .1 || x === b.x && z === b.z; let n = 0;
  for (const [s, y] of [[0, 1.55], [0, 1.05], [1, 1.2], [-1, 1.2], [0, .4]]) if (E.trace(B, L.p[0], L.ya, L.p[1], L.q[0] + nx * s, f + by + y * (b.fly ? .4 : 1), L.q[1] + nz * s, skip) >= 1) n++;
  return n / 5;
};
E.cover = function (B, u, fx, fz, fromY) {
  if (u.fly || u.prone) return 0; const dx = fx - u.x, dz = fz - u.z, l = Math.hypot(dx, dz) || 1, f = E.floorY(B, u.x, u.z); let c = 0;
  if (l < 1.6) return 0;
  for (const [a, b] of D4) { if ((a * dx + b * dz) / l < .4 || !inb(B, u.x + a, u.z + b)) continue; const t = top(B, u.x + a, u.z + b) - f; c = Math.max(c, t >= 1.8 ? 2 : t >= .8 ? 1 : 0); }
  if (fromY != null && f > fromY + 1) c = Math.max(c, 1);
  return c;
};
E.sides = (B, x, z) => { const f = E.floorY(B, x, z); return D4.map(([a, b]) => { if (!inb(B, x + a, z + b)) return 0; const t = top(B, x + a, z + b) - f; return t >= 1.8 ? 2 : t >= .8 ? 1 : 0; }); };
const smokeAt = (B, x, z) => (B.smoke[id(B, x, z)] || 0) > 0;
E.lit = (B, u) => !B.bird.gone && !B.bird.landed && !B.indoor && Math.hypot(B.bird.x - u.x, B.bird.z - u.z) <= B.bird.r;
E.team = B => B.units.filter(u => u.side === 'team' && u.hp > 0 && !u.koeder); E.koeder = B => B.units.filter(u => u.koeder && u.hp > 0); E.foes = B => B.units.filter(u => u.side === 'foe' && u.hp > 0);
E.has = (u, k) => !!u.perks && u.perks.includes(k);

E.chance = function (B, a, t, o) { // Trefferchance samt Aufschlüsselung
  o = o || {}; const from = o.from || a, d = dist(from, t), W = GS.WPN[a.wpn], P = []; let h = a.aim; P.push(['Zielen', Math.round(a.aim)]);
  const add = (n, v) => { v = Math.round(v); if (v) { P.push([n, v]); h += v; } }, fy = E.floorY(B, from.x, from.z);
  let c = E.cover(B, t, from.x, from.z, fy); if ((o.praez || fx(a, 'nadel')) && c === 1 || o.praez && E.has(a, 'geist')) c = 0;
  add('Entfernung', W.range(d)); add(c === 2 ? 'Volle Deckung' : 'Halbe Deckung', c === 2 ? -45 : c === 1 ? -25 : 0);
  if (fy > E.floorY(B, t.x, t.z) + 1) add('Höhe', 12);
  if (smokeAt(B, t.x, t.z) || smokeAt(B, from.x, from.z)) add('Nebel', -30); { const v = E.clear(B, from === a ? a : { x: from.x, z: from.z, fly: a.fly }, t); if (v < .95) add('Hindernis im Weg', -Math.round((1 - v) * 40)); }
  if (a.side === 'team' && E.lit(B, t)) add('Scheinwerfer', B.up.licht ? 25 : 15);
  if (a.supp) add('Niedergehalten', -35); if (a.blend) add('Geblendet', -35); if (a.focus) add('Durchgeatmet', 25); if (o.fess) add('Fußschuss', 10); if (o.salve) add('Salve', -10); if (o.lock) add('Angelegt', 25); const tk = fx(a, 'takt') && a.tk && a.tk[0] === t.id ? a.tk[1] : 0; if (tk) add('Takt', 10 * tk); if (t.marke && a.side === 'team') add('Markiert', 20); if (t.guard) add('Bastion', -20); if (t.provo && a.side === 'foe') add('Provokation', -20); if (a.side === 'foe' && B.units.some(q => q !== a && kann(q, 'befehl') && dist(q, a) <= 6.3)) add('Kommando', 10); if (o.praez) add('Ruhiger Schuss', 20);
  if (o.react && !E.has(a, 'geduld')) add('Reaktion', -15); add(t.fly ? 'Klein und schnell' : 'Schwer zu treffen', -(t.def || 0));
  if (t.side === 'team' && B.units.some(q => q.side === 'team' && q.hp > 0 && q !== t && E.has(q, 'bollwerk') && dist(q, t) < 1.6)) add('Bollwerk', -15);
  const flank = c === 0 && !t.fly && !t.mech && d >= 1.6;
  const hit = clamp(Math.round(h), 5, 97), crit = clamp(W.crit + (a.gear === 'linse' ? 10 : 0) + (flank && !o.praez ? 35 : flank ? 25 : 0) + (t.mech ? -15 : 0), 0, 80);
  const bonus = (a.side === 'team' && B.up.munition ? 1 : 0) + (o.praez ? 2 : 0) + (E.has(a, 'durch') ? 1 : 0) + (E.has(a, 'wucht') && d <= 4 ? 2 : 0) + (tk ? 1 : 0) + (t.marke && a.side === 'team' ? 1 : 0) + (a.wut ? 1 : 0), ma = fx(a, 'mech') && (t.mech || t.role === 'jam'), AR = E.arm(B, t, from), sc = !fx(a, 'schwer') && E.schirm(B, t), arm = (E.has(a, 'durch') || fx(a, 'schwer') || ma ? 0 : AR.a) + (sc ? 2 : 0) - (ma ? 4 : 0), note = []; if (AR.n) note.push([AR.n, AR.a ? 'x' : 'g']); if (sc) note.push(['Schirm, −2 Schaden', 'x']);
  if (o.fess) return { hit, crit: 0, parts: P, cover: c, flank, note, dmg: [Math.max(1, 2 - (sc ? 1 : 0)), Math.max(1, 2 - (sc ? 1 : 0))], ok: d <= W.max };
  return { note, hit, crit, parts: P, cover: c, flank, dmg: [Math.max(1, W.dmg[0] + bonus - arm), Math.max(1, W.dmg[1] + bonus - arm)], ok: d <= W.max };
};
E.weit = B => B.dark ? 6.5 : 99; // Stromsperre: so weit sieht man im Dunkeln
E.sees = (B, a, t) => { const d = dist(a, t); return d <= GS.WPN[a.wpn].max && (d <= E.weit(B) || E.lit(B, t)) && !!E.los(B, a, t); };
E.targets = (B, a) => B.units.filter(t => t.side !== a.side && t.hp > 0 && (t.side === 'team' || E.known(B, t)) && E.sees(B, a, t));
E.tarn = (B, f) => f.cloak && !(f.mute > 0) && !f.auf && !E.lit(B, f) && !E.team(B).some(u => dist(u, f) <= 4.2);
E.known = (B, f) => E.tarn(B, f) ? false : !B.bird.gone && !B.indoor && !B.dark || f.seen || B.dark && E.lit(B, f); // Wärmebild des Vogels zeigt alle; ohne ihn nur, wen jemand sieht
E.sight = function (B) { const T = E.team(B); for (const f of E.foes(B)) f.seen = T.some(u => dist(u, f) < Math.min(20, E.weit(B)) && E.los(B, u, f)); };

// ---------- Bewegung
E.reach = function (B, u, apMax) {
  const mob = u.fess ? .001 : u.carry ? (u.side === 'foe' ? 3 : u.cls === 'wall' ? u.mob : Math.max(2, u.mob - 1)) : u.mob, max = (apMax == null ? u.ap : apMax) * mob + .01, n = B.w * B.h, cost = new Float64Array(n).fill(1e9), prev = new Int32Array(n).fill(-1), s = id(B, u.x, u.z), Q = [[0, s]]; cost[s] = 0;
  const occ = new Uint8Array(n); for (const q of B.units) if (q !== u && q.st !== 'gone') occ[id(B, q.x, q.z)] = q.hp <= 0 ? 1 : q.side === u.side ? 1 : 2; for (const p of B.pats) if (!p.by && !p.aboard) occ[id(B, p.x, p.z)] = 1; for (const q of B.shields) occ[id(B, q.x, q.z)] = 2; if (B.bird.landed) for (let k = -1; k < 2; k++) if (inb(B, B.bird.x, B.bird.z + k)) occ[id(B, B.bird.x, B.bird.z + k)] = 2;
  while (Q.length) {
    let bi = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[bi][0]) bi = i; const [c, t] = Q[bi]; Q[bi] = Q[Q.length - 1]; Q.pop(); if (c > cost[t]) continue; const x = t % B.w, z = t / B.w | 0;
    const go = (k, w) => { const nc = c + w; if (nc <= max && nc < cost[k] && occ[k] < 2) { cost[k] = nc; prev[k] = t; Q.push([nc, k]); } };
    for (const [dx, dz] of D8) { const X = x + dx, Z = z + dz; if (!inb(B, X, Z)) continue; const k = id(B, X, Z);
      if (u.fly) { if (B.ob[k] < 2.2 && B.fl[k] < 1 || !B.ob[k]) go(k, dx && dz ? 1.45 : 1); continue; }
      if (!B.wk[k] || B.fl[k] !== B.fl[t]) continue; if (dx && dz) { const a = id(B, X, z), b = id(B, x, Z); if (!B.wk[a] || !B.wk[b] || B.fl[a] !== B.fl[t] || B.fl[b] !== B.fl[t]) continue; go(k, 1.45); } else go(k, 1); }
    if (!u.fly) for (const k of B.links[t] || []) go(k, E.has(u, 'seil') || u.gear === 'grapnel' ? 1 : 2.5);
  }
  return { cost, prev, occ, mob, ap: k => cost[k] > 1e8 ? 99 : Math.max(cost[k] > .01 ? 1 : 0, Math.ceil(cost[k] / mob - .01)), ok: k => cost[k] < 1e8 && !occ[k] && k !== s && (B.wk[k] || u.fly && !B.ob[k]) };
};
E.pathTo = (B, r, k) => { const p = []; let c = k; while (c >= 0) { p.unshift([c % B.w, c / B.w | 0]); c = r.prev[c]; } return p; };
E.move = function (B, u, k, r, apFix) {
  r = r || E.reach(B, u); if (!r.ok(k)) return false; const path = E.pathTo(B, r, k); u.ap -= apFix != null ? apFix : r.ap(k); walk(B, u, path); return true;
};
function walk(B, u, path) {
  let seg = [path[0]]; const flush = () => { if (seg.length > 1) ev(B, 'move', { id: u.id, path: seg, carry: u.carry || null }); seg = [[u.x, u.z]]; };
  if (u.pin && u.side === 'foe') { const s = B.units.find(q => q.id === u.pin); u.pin = null; if (s && s.hp > 0 && E.sees(B, s, u)) { fire(B, s, u, { react: true }); if (u.hp <= 0) return; } }
  for (let i = 1; i < path.length; i++) {
    u.x = path[i][0]; u.z = path[i][1]; seg.push(path[i]); if (u.carry) { const p = B.pats.find(p => p.id === u.carry); p.x = u.x; p.z = u.z; }
    if (u.side === 'team') for (const f of E.foes(B)) if (!f.alert && dist(f, u) < Math.min(11, E.weit(B)) && E.los(B, f, u)) { flush(); wake(B, f, true); }
    for (const o of B.units) if (o.side !== u.side && o.hp > 0 && o.ow > 0 && dist(o, u) <= Math.min(12, GS.WPN[o.wpn].max) && (dist(o, u) <= E.weit(B) || E.lit(B, u)) && E.los(B, o, u) && (o.side === 'foe' || E.known(B, u))) { flush(); o.ow--; fire(B, o, u, { react: true }); if (u.hp <= 0) { E.sight(B); return; } }
  }
  flush(); E.sight(B);
}
function wake(B, f, near) { if (f.alert) return; f.alert = true; ev(B, 'alert', { id: f.id }); if (!B.alarm) { B.alarm = 1; } if (near) for (const q of E.foes(B)) if (!q.alert && dist(q, f) < 6) wake(B, q, false); }
E.wake = wake;

// ---------- Schaden
const fxt = (B, u, m, c) => ev(B, 'fxt', { id: u.id, m, c });
function knall(B, x, z, r, d, skip, src) { for (const u of [...B.units]) if (u !== skip && u.hp > 0 && u.st !== 'gone' && u.x >= 0 && Math.hypot(u.x - x, u.z - z) <= r) hurt(B, u, d, src, 'boom'); }
function hurt(B, t, d, src, how) {
  if (t.koeder) { t.hp = 0; t.st = 'gone'; ev(B, 'koederaus', { id: t.id }); return; }
  if (t.gel && d > 1) { d = 1; t.gel = 0; fxt(B, t, 'Stoßgel', '#7dffb0'); }
  if (t.side === 'team' && t.hp - d <= 0 && E.has(t, 'letzt') && !t.letzt) { t.letzt = 1; d = t.hp - 1; fxt(B, t, 'Letzter Mann', '#ffd23a'); }
  t.hp = Math.max(0, t.hp - d); ev(B, 'dmg', { id: t.id, d, hp: t.hp, how });
  if (t.hp > 0) { if (t.lock) { t.lock = null; ev(B, 'lock', { a: t.id }); fxt(B, t, 'Ziel verloren', '#7dffb0'); } if (kann(t, 'wut') && !t.wut) { t.wut = 1; t.apNext = (t.apNext || 0) + 1; fxt(B, t, 'Raserei', '#ff3b2a'); } if (t.cloak) t.auf = 1; return; }
  if (t.lock) { t.lock = null; ev(B, 'lock', { a: t.id }); }
  if (t.carry) { const p = B.pats.find(p => p.id === t.carry); t.carry = null; p.by = null; const s = near(B, t.x, t.z); if (s) { p.x = s.x; p.z = s.z; } ev(B, 'putdown', { p: p.id, x: p.x, z: p.z }); }
  if (t.side === 'team') { t.bleed = 3; t.stable = false; t.ow = 0; t.supp = 0; ev(B, 'down', { id: t.id }); }
  else { const zu = t.tr === 'zunder' && !(t.mute > 0); t.bleed = 3; t.auf = 1; B.stat.out++; ev(B, 'out', { id: t.id }); if (zu) { ev(B, 'boomt', { x: t.x, z: t.z }); knall(B, t.x, t.z, 1.7, 3, t, src); } if (src && src.side === 'team') { src.xp += t.boss ? 40 : 10; if (E.has(src, 'serie') && !src.serie) { src.serie = true; src.ap++; } } hook(B, 'out', t); }
}
E.hurt = hurt; E.knall = knall; E.fxt = fxt;
function near(B, x, z) { for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (E.free(B, x + i, z + j) && B.fl[id(B, x + i, z + j)] === B.fl[id(B, x, z)]) return { x: x + i, z: z + j }; return null; }
E.near = near;
function puls(B, n) { if (n > 0 && B.puls >= 10) return; B.puls = clamp(B.puls + n, 0, 10); }
function fire(B, a, t, o) {
  o = o || {}; const L = E.los(B, a, t) || { p: [a.x, a.z], q: [t.x, t.z] }, c = E.chance(B, a, t, { ...o }), hit = B.R() * 100 < c.hit, crit = hit && B.R() * 100 < c.crit; a.focus = false;
  let d = hit ? c.dmg[0] + Math.floor(B.R() * (c.dmg[1] - c.dmg[0] + 1)) + (crit ? 2 : 0) : 0;
  if (a.side === 'team') { B.stat.shots++; if (hit) { B.stat.hit++; puls(B, 1); } for (const f of E.foes(B)) if (!f.alert && (f === t || dist(f, a) < 9)) wake(B, f, false); }
  ev(B, 'shot', { tk: o.lock ? 1 : 0, a: a.id, b: t.id, hit, crit, d, w: a.wpn, from: L.p, to: L.q, react: !!o.react, ch: c.hit, kill: hit && !t.koeder && t.hp - d <= 0 && !(E.has(t, 'letzt') && !t.letzt && t.side === 'team') && !(t.gel && t.hp > 1) });
  if (a.cloak) a.auf = 1; if (fx(a, 'takt')) a.tk = a.tk && a.tk[0] === t.id ? [t.id, a.tk[1] + 1] : [t.id, 1]; if (fx(a, 'schutz') && !a.guard) { a.guard = 1; fxt(B, a, 'Schildfeld', '#7ff4ff'); }
  if (hit) { const hp = t.hp; hurt(B, t, d, a, crit ? 'crit' : 'hit'); if (o.fess && t.hp > 0) { t.fess = 1; fxt(B, t, 'Festgenagelt', '#ffd23a'); }
    if (fx(a, 'streu')) for (const f of E.foes(B)) if (f !== t && dist(f, t) <= 1.6) hurt(B, f, Math.max(1, d >> 1), a, 'hit');
    if (fx(a, 'puls')) puls(B, 1); if (fx(a, 'lauf') && !a.lauf) { a.lauf = 1; a.ap++; fxt(B, a, '+1 AP', '#ffb45a'); }
    if (t.hp > 0 && t.side === 'foe') { if (fx(a, 'betaeubt') && !t.boss && !(t.apNext < 0)) { t.apNext = (t.apNext || 0) - 1; fxt(B, t, 'Betäubt', '#c9a2ff'); } if (fx(a, 'wirft') && !t.big && !t.fly) { t.prone = 1; t.apNext = Math.min(t.apNext || 0, -1); ev(B, 'umwurf', { id: t.id }); } if (fx(a, 'haelt')) { t.supp = 1; fxt(B, t, 'Niedergehalten', '#ffd23a'); } if (fx(a, 'stumm') && (t.tr || ['jam', 'medic', 'ghost', 'snipe'].includes(t.role))) { t.mute = 2; t.lock = null; fxt(B, t, 'Fähigkeit aus', '#7ff4ff'); } } }
  return hit;
}
E.shotCost = u => fx(u, 'schwer') || u.shots && !fx(u, 'takt') ? 2 : 1;
E.shoot = function (B, u, t) { const c = E.shotCost(u); if (u.ap < c || u.carry || !E.sees(B, u, t)) return false; u.ap -= c; u.shots++; fire(B, u, t); E.check(B); return true; };

// ---------- Fähigkeiten
E.abis = function (B, u) { // Liste für die Aktionsleiste
  if (u === B.bird) { const L = B.indoor ? ['abwurf'] : B.bird.landed ? ['start', 'abwurf'] : ['schweb', 'bord', 'abwind', 'abwurf', 'landen', ...(B.up.winde ? ['winde'] : [])]; return L.filter(k => k === 'bord' ? B.T.bord : k === 'abwurf' ? B.T.abw : true); }
  if (u.carry) return []; const L = [...GS.CLS[u.cls].ab, ...u.perks.filter(k => GS.ABI[k])], g = u.gear && GS.GEAR[u.gear].ab; if (g && !L.includes(g)) L.push(g); return [...L, 'sichern'];
};
E.abAp = (B, u, k) => k === 'nieder' && E.has(u, 'dauer') ? 1 : k === 'helfen' && u.cls !== 'doc' ? 1 : GS.ABI[k].ap;
E.abOk = function (B, u, k) {
  const A = GS.ABI[k]; if (u.hp <= 0 || u.ap < E.abAp(B, u, k)) return 'AP'; if (u.cd[k] > 0) return u.cd[k] + ' R'; if (A.use && !(u.use[k] > 0)) return 'leer';
  if (u === B.bird) { if (u.gone) return 'weg'; if (!E.abis(B, u).includes(k)) return u.landed ? 'steht' : 'weg'; if (k === 'landen' && u.landed) return 'steht'; if (['abwind', 'winde'].includes(k) && u.landed) return 'steht'; if (k === 'winde' && !E.winchPat(B)) return 'kein Ziel'; }
  if (u.carry) return 'trägt'; return '';
};
E.abTargets = function (B, u, k) {
  const A = GS.ABI[k], r = A.rng || 99;
  if (k === 'bord') return E.foes(B).filter(f => E.known(B, f) && E.bordCh(B, f));
  if (k === 'hack') return E.foes(B).filter(f => f.mech && !f.hack && E.known(B, f) && dist(u, f) <= r && !!E.los(B, u, f));
  if (k === 'heran') return E.foes(B).filter(f => !f.big && E.known(B, f) && dist(u, f) <= r && dist(u, f) > 1.6 && !!E.los(B, u, f) && !!neben(B, u, f));
  if (A.tgt === 'pat') return B.pats.filter(p => !p.aboard && p.st === 'ok' && p.kind === 'pat' && dist(u, p) <= r && !!E.los(B, u, { x: p.x, z: p.z, hp: 0 }));
  if (A.tgt === 'foe') return E.foes(B).filter(f => E.known(B, f) && (k === 'ramme' ? !!ramSpot(B, u, f) : dist(u, f) <= r && (k === 'last' ? !!E.los(B, u, f) : E.sees(B, u, f))));
  if (A.tgt === 'mate') return E.team(B).filter(m => dist(u, m) <= r && (k === 'verband' || k === 'inj' ? m.hp < m.max && (k === 'verband' || m === u || !!E.los(B, u, m)) : m !== u && !!E.los(B, u, m)));
  if (A.tgt === 'down') return B.units.filter(m => m.side === 'team' && m.hp <= 0 && m.st !== 'dead' && m.st !== 'gone' && (u.cls === 'doc' || !m.stable) && dist(u, m) <= r);
  if (A.tgt === 'foedown') return B.units.filter(m => m.side === 'foe' && m.hp <= 0 && !m.mech && !m.treated && m.bleed > 0 && dist(u, m) <= r);
  return [];
};
E.bordCh = function (B, f) { // Bordschütze aus der Luft: steiler Winkel, nur echte Hindernisse zählen
  const b = B.bird, d = Math.hypot(b.x - f.x, b.z - f.z); if (b.gone || b.landed || d > 9) return null; const y = E.floorY(B, f.x, f.z), sk = (x, z) => x === f.x && z === f.z, v = [1.5, 1, .4].filter(h => E.trace(B, b.x, 8, b.z, f.x, y + (f.fly ? 1.8 : h), f.z, sk) >= 1).length; if (!v) return null;
  const P = [['Bordschütze', 72]]; let h = 72; const add = (n, q) => { if (q) { P.push([n, q]); h += q; } }; add('Entfernung', d > 5 ? -Math.round((d - 5) * 5) : 0); add('Hindernis im Weg', v < 3 ? -(3 - v) * 14 : 0); if (E.lit(B, f)) add('Scheinwerfer', B.up.licht ? 25 : 15); if (smokeAt(B, f.x, f.z)) add('Nebel', -30); add('Schwer zu treffen', -(f.def || 0)); return { hit: clamp(h, 5, 95), parts: P, dmg: [Math.max(1, 3 - (f.arm || 0)), Math.max(1, 4 - (f.arm || 0))] };
};
E.tileOk = (B, u, k, x, z) => { const A = GS.ABI[k]; if (!inb(B, x, z)) return false; const d = Math.hypot(u.x - x, u.z - z); if (k === 'schild') return d <= 1.6 && E.free(B, x, z) && B.fl[id(B, x, z)] === B.fl[id(B, u.x, u.z)]; if (k === 'koeder') return d <= A.rng && E.free(B, x, z); if (A.rng) return d <= A.rng; return true; };
function neben(B, u, f) { let b = null, s = 1e9; for (const [a, c] of D8) { const x = u.x + a, z = u.z + c; if (!E.free(B, x, z) || B.fl[id(B, x, z)] !== B.fl[id(B, u.x, u.z)]) continue; const d = Math.hypot(f.x - x, f.z - z); if (d < s) { s = d; b = { x, z }; } } return b; }
function ramSpot(B, u, f) { if (dist(u, f) > 6.5) return null; const r = E.reach(B, u, 1.25); let b = null, bc = 1e9; for (const [dx, dz] of D8) { const x = f.x + dx, z = f.z + dz; if (!inb(B, x, z)) continue; const k = id(B, x, z), here = x === u.x && z === u.z; if (B.fl[k] !== B.fl[id(B, f.x, f.z)] && !f.fly) continue; if (here) return { k, r, here }; if (r.ok(k) && r.cost[k] < bc) { bc = r.cost[k]; b = { k, r }; } } return b; }
E.winchPat = B => B.pats.find(p => !p.aboard && !p.by && p.st !== 'dead' && E.ready(p) && Math.hypot(p.x - B.bird.x, p.z - B.bird.z) <= 2);
E.use = function (B, u, k, t) {
  const A = GS.ABI[k]; if (E.abOk(B, u, k)) return false; const pay = () => { u.ap -= E.abAp(B, u, k); if (A.cd) u.cd[k] = A.cd - (k === 'schild' && E.has(u, 'doppel') ? 2 : 0) - (k === 'last' && E.has(u, 'boost') ? 1 : 0); if (A.use) u.use[k]--; };
  if (k === 'sichern') { u.ow = Math.min(2, u.ap) + (E.has(u, 'geduld') ? 1 : 0); u.ap = 0; ev(B, 'ow', { id: u.id }); }
  else if (k === 'verband') { pay(); const h = Math.min(t.max - t.hp, E.has(u, 'feld') ? 6 : 4); t.hp += h; u.xp += 6; ev(B, 'heal', { a: u.id, id: t.id, h, hp: t.hp }); }
  else if (k === 'stim') { pay(); t.ap += E.has(u, 'lead') ? 2 : 1; t.supp = 0; ev(B, 'stim', { a: u.id, id: t.id }); }
  else if (k === 'schild') { pay(); B.shields.push({ x: t.x, z: t.z, left: 3, by: u.id }); ev(B, 'shield', { a: u.id, x: t.x, z: t.z }); }
  else if (k === 'ramme') { const s = ramSpot(B, u, t); if (!s) return false; pay(); if (!s.here) walk(B, u, E.pathTo(B, s.r, s.k)); if (u.hp <= 0) return true; const d = Math.max(1, 3 + Math.floor(B.R() * 3) + (E.has(u, 'vorw') ? 2 : 0) - E.arm(B, t, u).a); ev(B, 'ram', { a: u.id, b: t.id }); t.prone = 1; t.apNext = -1; wake(B, t, true); puls(B, 1); hurt(B, t, d, u, 'ram'); if (t.hp <= 0 && E.has(u, 'vorw')) u.ap++; }
  else if (k === 'praez') { pay(); u.shots++; fire(B, u, t, { praez: true }); }
  else if (k === 'nieder') { pay(); u.shots++; t.supp = 1; t.pin = u.id; wake(B, t, false); ev(B, 'supp', { a: u.id, b: t.id }); }
  else if (k === 'nebel') { pay(); const T = []; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= A.area * A.area && inb(B, t.x + i, t.z + j)) { B.smoke[id(B, t.x + i, t.z + j)] = 2; T.push([t.x + i, t.z + j]); } ev(B, 'smoke', { a: u.id, x: t.x, z: t.z, T }); }
  else if (k === 'inj') { pay(); const h = Math.min(t.max - t.hp, 4); t.hp += h; u.xp += 6; ev(B, 'inj', { a: u.id, id: t.id, h, hp: t.hp }); }
  else if (k === 'stuetz') { pay(); t.res = Math.min(100, t.res + 12); t.halt = 2; u.xp += 8; ev(B, 'stuetz', { a: u.id, p: t.id, res: t.res }); }
  else if (k === 'provo') { pay(); u.provo = 1; for (const f of E.foes(B)) if (dist(f, u) <= 9.3) { f.prv = u.id; wake(B, f, false); } ev(B, 'provo', { a: u.id }); }
  else if (k === 'heran') { const s = neben(B, u, t); if (!s) return false; pay(); t.x = s.x; t.z = s.z; ev(B, 'heran', { a: u.id, b: t.id, x: s.x, z: s.z }); t.prone = 1; t.apNext = Math.min(t.apNext || 0, -1); wake(B, t, true); puls(B, 1); hurt(B, t, Math.max(1, 2 - E.arm(B, t, u).a), u, 'ram'); }
  else if (k === 'marke') { pay(); t.marke = 2; wake(B, t, false); ev(B, 'marke', { a: u.id, b: t.id }); }
  else if (k === 'fess') { pay(); u.shots++; fire(B, u, t, { fess: true }); }
  else if (k === 'koeder') { pay(); const q = { id: B.uid++, side: 'team', cls: 'koeder', koeder: 1, von: u.id, sid: u.sid, name: 'Köder', hp: 1, max: 1, x: t.x, z: t.z, ap: 0, shots: 0, ow: 0, cd: {}, perks: [], left: 2, wpn: u.wpn, aim: 0, mob: 0 }; B.units.push(q); ev(B, 'koeder', { a: u.id, id: q.id }); }
  else if (k === 'hack') { pay(); t.hack = 1; wake(B, t, false); puls(B, 1); ev(B, 'hack', { a: u.id, b: t.id }); }
  else if (k === 'stunde') { pay(); for (const p of B.pats) if (!p.aboard && p.st === 'ok') { p.res = Math.min(100, p.res + 25); p.halt = 2; } ev(B, 'stunde', { a: u.id, r: B.pats.map(p => [p.id, p.res]) }); }
  else if (k === 'alle') { pay(); const L = []; for (const m of B.units) if (m.side === 'team' && !m.koeder && m.st !== 'dead' && dist(m, u) <= 8.3) { const auf = m.hp <= 0; if (auf) { m.hp = 3; m.bleed = 0; m.ap = 0; m.st = ''; m.stable = false; } else m.hp = Math.min(m.max, m.hp + 4); L.push([m.id, m.hp, auf]); } u.xp += 12; ev(B, 'alle', { a: u.id, L }); }
  else if (k === 'beben') { pay(); const L = E.foes(B).filter(f => dist(f, u) <= 3.2 && !f.fly && B.fl[id(B, f.x, f.z)] === B.fl[id(B, u.x, u.z)]); ev(B, 'beben', { a: u.id, L: L.map(f => f.id) }); for (const f of L) { if (!f.big) f.prone = 1; f.apNext = Math.min(f.apNext || 0, -1); wake(B, f, true); hurt(B, f, Math.max(1, 3 - (f.arm || 0)), u, 'ram'); } puls(B, 1); }
  else if (k === 'salve') { const L = E.targets(B, u).map(f => [E.chance(B, u, f).hit, f]).sort((a, b) => b[0] - a[0]).slice(0, 4); if (!L.length) return false; pay(); u.shots++; for (const [, f] of L) if (f.hp > 0 && u.hp > 0) fire(B, u, f, { salve: true }); }
  else if (k === 'sturm') { pay(); const L = E.foes(B).filter(f => dist(f, u) <= 9.3); ev(B, 'sturm', { a: u.id, L: L.map(f => f.id) }); for (const f of L) { f.apNext = Math.min(f.apNext || 0, -1); f.mute = 2; if (f.lock) { f.lock = null; ev(B, 'lock', { a: f.id }); } wake(B, f, false); if (f.mech) hurt(B, f, 4, u, 'zap'); } }
  else if (k === 'granate') { pay(); ev(B, 'granate', { a: u.id, x: t.x, z: t.z }); for (const f of E.foes(B)) if (dist(f, t) <= 5) wake(B, f, false); knall(B, t.x, t.z, A.area, 3, null, u); }
  else if (k === 'blitz') { pay(); const L = E.foes(B).filter(f => dist(f, t) <= A.area); ev(B, 'blitz', { a: u.id, x: t.x, z: t.z, L: L.map(f => f.id) }); for (const f of L) { f.apNext = Math.min(f.apNext || 0, -1); f.blend = 1; if (f.lock) { f.lock = null; ev(B, 'lock', { a: f.id }); } wake(B, f, false); } }
  else if (k === 'last') { pay(); const L = E.has(u, 'kette') ? E.foes(B).filter(f => dist(f, t) <= 2.3) : [t], b = E.has(u, 'boost') ? 2 : 0; ev(B, 'zap', { a: u.id, b: L.map(f => f.id) }); for (const f of L) { const sp = f.mech || f.role === 'jam'; f.apNext = sp ? -2 : -1; if (f.role === 'jam' || f.tr) f.mute = 2; wake(B, f, true); hurt(B, f, (sp ? 6 : 2) + b, u, 'zap'); } puls(B, 1); }
  else if (k === 'helfen') { pay(); if (u.cls === 'doc') { t.hp = Math.ceil(t.max * .5); t.bleed = 0; t.ap = 0; t.st = ''; ev(B, 'revive', { a: u.id, id: t.id, hp: t.hp }); } else { t.stable = true; ev(B, 'stable', { a: u.id, id: t.id }); } u.xp += 15; puls(B, 1); }
  else if (k === 'gegner') { pay(); t.treated = true; B.stat.foeTreat++; u.xp += 8; puls(B, 2); ev(B, 'foecare', { a: u.id, id: t.id }); }
  else if (k === 'start') { pay(); u.landed = false; ev(B, 'takeoff', { x: u.x, z: u.z }); }
  else if (k === 'bord') { const c = E.bordCh(B, t); if (!c) return false; pay(); const hit = B.R() * 100 < c.hit, d = hit ? c.dmg[0] + Math.floor(B.R() * (c.dmg[1] - c.dmg[0] + 1)) : 0; wake(B, t, true); ev(B, 'bord', { b: t.id, hit, d }); if (hit) { puls(B, 1); hurt(B, t, d, null, 'hit'); } }
  else if (k === 'schweb') { pay(); if (u.landed) u.landed = false; u.x = t.x; u.z = t.z; ev(B, 'fly', { x: t.x, z: t.z }); }
  else if (k === 'abwind') { pay(); const L = E.foes(B).filter(f => Math.hypot(f.x - u.x, f.z - u.z) <= u.r + .3); for (const s in B.smoke) { const x = s % B.w, z = s / B.w | 0; if (Math.hypot(x - u.x, z - u.z) < 4) delete B.smoke[s]; } ev(B, 'wash', { x: u.x, z: u.z, ids: L.map(f => f.id) }); for (const f of L) { f.apNext = -1; wake(B, f, true); if (f.fly) hurt(B, f, 3, null, 'wash'); else if (!f.big) f.prone = 1; } }
  else if (k === 'abwurf' && hook(B, 'abwurf', u, pay)) { }
  else if (k === 'abwurf') { pay(); B.blood += 2; for (const q of B.units) if (q.use) { if (q.cls === 'doc') q.use.verband = Math.max(q.use.verband, 3); if (q.cls === 'lotse') q.use.nebel = Math.max(q.use.nebel, 2); } ev(B, 'crate', { x: u.x, z: u.z }); }
  else if (k === 'landen') { pay(); u.x = t.x; u.z = t.z; u.landed = true; for (const [x, z] of E.lzTiles(t)) { const q = x === t.x ? B.units.find(q => q.x === x && q.z === z && q.st !== 'gone') : null; if (q) { const s = near(B, t.x + 2, z) || near(B, x, z); if (s) { q.x = s.x; q.z = s.z; ev(B, 'move', { id: q.id, path: [[x, z], [s.x, s.z]] }); } } } ev(B, 'land', { x: t.x, z: t.z }); }
  else if (k === 'winde') { const p = E.winchPat(B); if (!p) return false; pay(); p.aboard = true; p.at = B.turn; ev(B, 'winch', { p: p.id }); puls(B, 2); hook(B, 'load', p); }
  E.sight(B); E.check(B); return true;
};
E.power = function (B, k, u) { const P = GS.PULS[k]; if (B.puls < P.cost) return false; if (k !== 'halten' && (!u || u === B.bird || u.hp <= 0)) return false; if (k === 'halten' && B.hold) return false; B.puls -= P.cost; if (k === 'antrieb') u.ap++; else if (k === 'ziel') u.focus = true; else B.hold = true; ev(B, 'power', { k, id: u && u.id }); return true; };

// ---------- Patient
const open = p => p.inj.filter(i => !i.fixed);
E.open = open;
E.ready = p => p.kind === 'box' || p.st === 'ok' && !open(p).some(i => GS.INJ[i.k].decay >= 4 || GS.INJ[i.k].hold);
E.canLift = p => p.st !== 'dead' && !p.by && !p.aboard && p.st !== 'arrest' && !open(p).some(i => GS.INJ[i.k].hold);
E.decay = (B, p) => { if (p.fake || p.rec) return 0; if (p.kind === 'box') return 4; let d = 0; for (const i of open(p)) { const J = GS.INJ[i.k]; d += J.decay * (J.bleed && B.up.txa ? .5 : 1); } return Math.round(d + (p.by ? (d > 3 ? d * .3 + 1 : 1) : 0)); };
E.vit = function (p) { // Monitorwerte aus Verletzungen und Reserve
  if (p.kind === 'box') return { temp: Math.round((4 + (100 - p.res) * .12) * 10) / 10 };
  if (p.st === 'dead') return { hr: 0, sys: 0, dia: 0, spo2: 0, rr: 0, gcs: 3 };
  if (p.st === 'arrest') return { hr: 0, sys: p.arrest.cpr ? 65 : 0, dia: p.arrest.cpr ? 20 : 0, spo2: p.arrest.cpr ? 71 : 0, rr: 0, gcs: 3, rhythm: p.arrest.vf ? 'VF' : 'PEA' };
  const f = 1 - p.res / 100, v = { hr: 88 + f * 34, sys: 124 - f * 40, spo2: 97 - f * 7, rr: 16 + f * 8, gcs: 15 - f * 4 };
  for (const i of open(p)) { const q = GS.INJ[i.k].vit; for (const k in q) v[k] += q[k] * (.65 + f * .5); }
  v.hr = clamp(v.hr, 28, 196); v.sys = clamp(v.sys, 48, 170); v.spo2 = clamp(v.spo2, 58, 99); v.rr = clamp(v.rr, 3, 42); v.gcs = clamp(v.gcs, 3, 15); v.dia = v.sys * .6; for (const k in v) v[k] = Math.round(v[k]); return v;
};
E.treatList = function (B, p) { if (p.kind === 'box') return []; if (p.st === 'arrest') return ['hdm', ...(p.arrest.vf ? ['schock'] : []), 'adrenalin', ...open(p).filter(i => i.known).map(i => GS.INJ[i.k].fix)].filter((v, i, a) => a.indexOf(v) === i); const l = ['tq', 'schlinge', 'punktion', 'atemweg', 'naloxon', 'kardio', 'pacing', 'waerme']; if (p.inj.some(i => i.k === 'crush')) l.push('calcium'); if (open(p).some(i => i.k === 'klemm')) l.unshift('befreien'); if (open(p).some(i => i.k === 'geburt')) l.unshift('geburt'); for (const i of p.inj) if (['rauch', 'brand', 'spur', 'ueber'].includes(i.k) && !i.fixed) l.unshift(GS.INJ[i.k].fix); l.push('blut'); return l; };
E.trAp = (B, u, k) => k === 'atemweg' && (B.up.video || E.has(u, 'ruhig')) ? 1 : k === 'exam' ? (E.has(u, 'blick') ? 0 : 1) : GS.TRT[k].ap;
E.trOk = function (B, u, p, k) {
  if (!u || u === B.bird || u.hp <= 0) return 'Einheit wählen'; if (u.carry) return 'trägt'; if (dist(u, p) > 1.6 || E.floorY(B, u.x, u.z) !== E.floorY(B, p.x, p.z)) return 'zu weit weg'; if (p.by) return 'wird getragen'; if (p.st === 'dead' || p.aboard) return 'nicht möglich';
  if (k !== 'exam' && !GS.TRT[k].any && u.cls !== 'doc') return 'nur Notarzt'; if (k === 'exam' && u.cls !== 'doc') return 'nur Notarzt'; if (u.ap < E.trAp(B, u, k)) return 'zu wenig AP'; if (k === 'blut' && !B.blood) return 'keine Konserven';
  if (k === 'exam' && !open(p).some(i => !i.known)) return 'alles bekannt'; if (k === 'hdm' && p.arrest && p.arrest.cpr) return 'läuft'; if (k === 'schock' && p.st === 'arrest' && p.arrest.shocked) return 'schon erfolgt'; if (k === 'adrenalin' && p.arrest && p.arrest.adr) return 'schon gegeben'; return '';
};
E.treat = function (B, u, p, k) {
  if (E.trOk(B, u, p, k)) return false; u.ap -= E.trAp(B, u, k); if (p.fake) { hook(B, 'falle', p, u); E.check(B); return true; } const O = open(p); let ok = false, msg = '';
  if (k === 'exam') { const all = B.up.sono || E.has(u, 'blick'), L = O.filter(i => !i.known); (all ? L : L.sort((a, b) => GS.INJ[b.k].decay - GS.INJ[a.k].decay).slice(0, 1)).forEach(i => { i.known = true; }); u.xp += 4; ev(B, 'exam', { a: u.id, p: p.id, k: (all ? L : L.slice(0, 1)).map(i => i.k) }); hook(B, 'exam', p, u); return true; }
  if (k === 'hdm') { p.arrest.cpr = true; if (B.up.mrh) p.arrest.auto = true; ok = true; msg = 'Kompression läuft'; }
  else if (k === 'schock' && p.st === 'arrest') { p.arrest.shocked = true; ok = true; msg = 'Schock abgegeben'; }
  else if (k === 'adrenalin') { p.arrest.adr = true; ok = true; msg = 'Adrenalin läuft'; }
  else {
    const i = O.find(i => GS.INJ[i.k].fix === k);
    if (k === 'blut') { B.blood--; const bl = O.find(i => GS.INJ[i.k].bleed); if (bl) { p.res = Math.min(100, p.res + 6); msg = 'Läuft wieder heraus. Erst die Blutung stoppen'; } else { ok = true; const n = B.up.voll ? 38 : 25; p.res = Math.min(100, p.res + n); msg = '+' + n + ' Reserve'; const s = O.find(i => i.k === 'schock'); if (s) s.fixed = true; } }
    else if (i) { ok = true; const J = GS.INJ[i.k]; i.known = true;
      if (J.work) { const w = k === 'befreien' ? (u.cls === 'lotse' ? 2 : 1) : (u.cls === 'doc' ? 2 : 1); i.left = Math.max(0, i.left - w); if (i.left <= 0) { i.fixed = true; msg = k === 'geburt' ? 'Das Kind schreit' : 'Frei'; if (k === 'geburt') p.res = Math.min(100, p.res + 15); if (k === 'befreien') { const c = O.find(q => q.k === 'crush'); if (c) { p.res = Math.max(4, p.res - 34); c.fixed = true; msg = 'Frei, aber Kalium flutet ein. Reserve bricht ein'; } } } else msg = 'Noch ' + i.left; }
      else { i.fixed = true; p.res = Math.min(100, p.res + 5 + (E.has(u, 'rosc') ? 4 : 0)); msg = GS.INJ[i.k].name + ' versorgt'; if (k === 'tq' && p.res < 45 && !p.inj.some(q => q.k === 'schock')) { p.inj.push({ k: 'schock', known: true, fixed: false, left: 0 }); } } }
    else { p.res = Math.max(1, p.res - 3); msg = 'Hilft hier nicht'; }
  }
  if (ok) { puls(B, i2(k) ? 1 : 2); u.xp += i2(k) ? 5 : 12; B.stat.treat++; } ev(B, 'treat', { a: u.id, p: p.id, k, ok, msg, res: p.res }); E.check(B); return true;
};
const i2 = k => ['hdm', 'adrenalin', 'schock', 'befreien', 'geburt'].includes(k);
E.lift = function (B, u, p) { if (u.ap < 1 || u.carry || !E.canLift(p) || dist(u, p) > 1.6 || u.hp <= 0) return false; u.ap--; if (p.fake) { hook(B, 'falle', p, u); E.check(B); return true; } u.carry = p.id; p.by = u.id; p.x = u.x; p.z = u.z; ev(B, 'lift', { a: u.id, p: p.id }); return true; };
E.lay = function (B, u) { const p = B.pats.find(q => q.id === u.carry); if (!p) return false; const s = near(B, u.x, u.z); if (!s) return false; u.carry = null; p.by = null; p.x = s.x; p.z = s.z; ev(B, 'putdown', { p: p.id, x: s.x, z: s.z, a: u.id }); return true; };
E.canLoad = (B, u) => u.carry && B.bird.landed && !B.bird.gone && u.ap >= 1 && Math.hypot(u.x - B.bird.x, u.z - B.bird.z) <= 2.9;
E.load = function (B, u) { if (!E.canLoad(B, u)) return false; const p = B.pats.find(q => q.id === u.carry); u.ap--; u.carry = null; p.by = null; p.aboard = true; p.at = B.turn; u.xp += 15; ev(B, 'load', { a: u.id, p: p.id }); hook(B, 'load', p); E.check(B); return true; };
E.canGo = B => { const b = B.bird; if (b.gone) return null; const free = B.pats.filter(p => !p.aboard && p.st !== 'dead' && !p.must && !p.fake), left = B.pats.filter(p => !p.aboard && p.st !== 'dead' && p.must).length, ab = B.pats.filter(p => p.aboard).length; if (!ab) return null; const win = E.team(B).filter(u => b.landed ? dist(u, b) <= 4 : true); return { left, free, miss: E.team(B).filter(u => !win.includes(u)), landed: b.landed }; };
E.depart = function (B) { const g = E.canGo(B); if (!g) return false; g.miss.forEach(u => { u.st = 'missing'; }); B.over = 'win'; ev(B, 'end', { r: 'win' }); return true; };
E.quit = function (B, why) { B.over = 'quit'; B.why = why; ev(B, 'end', { r: 'quit' }); }; // Einsatz auf Anweisung beendet
E.answer = function (B, k) { const a = B.asks && B.asks.shift(); if (!a) return; a.f(k); E.sight(B); E.check(B); };
E.ask = function (B, q, f) { (B.asks = B.asks || []).push({ f }); ev(B, 'ask', q); };
E.abort = function (B) { B.over = 'lose'; B.aborted = true; ev(B, 'end', { r: 'lose' }); };
E.check = function (B) {
  if (B.over) return; if (!E.team(B).length) { B.over = 'lose'; ev(B, 'end', { r: 'lose' }); return; }
  if (B.pats.every(p => p.st === 'dead')) { B.over = 'lose'; ev(B, 'end', { r: 'lose' }); }
};

// ---------- Rundenwechsel
E.endTurn = function (B) {
  if (B.over) return; B.side = 'foe'; ev(B, 'phase', { s: 'foe' });
  for (const p of B.pats) tick(B, p); E.check(B); if (B.over) return;
  for (const f of E.foes(B)) { f.ap = Math.max(0, 2 + (f.apNext || 0)); f.apNext = 0; f.ow = 0; f.shots = 0; }
  for (const f of [...E.foes(B)]) { if (B.over) return; if (f.hp <= 0) continue; act(B, f); if (f.hp > 0) dreh(B, f); f.supp = 0; f.pin = null; f.prone = 0; f.fess = f.blend = f.wut = f.hack = 0; f.prv = null; if (f.mute > 0) f.mute--; }
  hook(B, 'round'); E.check(B); if (B.over) return;
  // Verstärkung
  for (const w of B.waves.filter(w => w.at === B.turn)) { let n = 0; for (const k of w.k) { const s = E.free(B, w.x, w.z) ? w : near(B, w.x, w.z); if (s && E.foes(B).length < 12) { const f = E.addFoe(B, k, s.x, s.z, true); ev(B, 'spawn', { id: f.id }); n++; } } }
  if (B.alarm && !B.nowave) { const per = B.lvl < 3 ? 6 : B.lvl < 7 ? 5 : 4; if (B.alarm % per === per - 1 && B.waves.length < 6) { const S = B.M.spawn.filter(s => !E.team(B).some(u => dist(u, s) < 4)); const s = S[Math.floor(B.R() * S.length)] || B.M.spawn[0], k = ['posten', B.lvl > 1 && B.R() < .5 ? 'brecher' : 'hornisse']; if (B.lvl >= 5 && B.R() < .6) k.push(B.R() < .4 ? 'harpune' : 'posten'); if (B.lvl >= 6 && B.waves.length % 2 === 1) k[1] = ['flicker', 'scharf', 'geist'][Math.floor(B.R() * 3)]; if (B.lvl >= 8 && B.waves.length === 1) k[0] = 'koloss'; B.waves.push({ at: B.turn + 1, x: s.x, z: s.z, k }); ev(B, 'warn', { x: s.x, z: s.z, n: k.length }); } B.alarm++; }
  E.check(B); if (B.over) return;
  // Neue Runde für das Team
  for (const s in B.smoke) if (--B.smoke[s] <= 0) delete B.smoke[s]; ev(B, 'smokeoff', {});
  for (const s of B.shields) s.left--; B.shields = B.shields.filter(s => s.left > 0);
  for (const u of B.units) { if (u.koeder) { if (u.hp > 0 && --u.left <= 0) { u.hp = 0; u.st = 'gone'; ev(B, 'koederaus', { id: u.id }); } continue; } if (u.marke > 0) u.marke--; if (u.side === 'team') { if (u.hp <= 0) { if (!u.stable && u.st !== 'dead' && --u.bleed <= 0) { u.st = 'dead'; ev(B, 'dead', { id: u.id }); } continue; } u.ap = 3; u.shots = 0; u.ow = 0; u.serie = false; u.lauf = u.guard = u.provo = 0; u.tk = null; u.supp = u.supp ? u.supp - 1 : 0; for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--; if (E.has(u, 'funk')) puls(B, 1); } else if (u.hp <= 0 && u.bleed > 0 && !u.treated) u.bleed--; }
  const b = B.bird; if (b.gone) { if (--b.gone <= 0) { b.gone = 0; b.hp = Math.max(b.hp, Math.ceil(b.max * .5)); const l = B.M.lz[1] || B.M.lz[0]; b.x = l.x; b.z = l.z; ev(B, 'birdback', { x: l.x, z: l.z, hp: b.hp }); } } else if (b.regen && b.hp < b.max) { b.hp++; ev(B, 'birdhp', { hp: b.hp }); }
  b.ap = b.apm || 2; for (const k in b.cd) if (b.cd[k] > 0) b.cd[k]--;
  B.hold = false; B.turn++; B.side = 'team'; E.sight(B); ev(B, 'phase', { s: 'team', turn: B.turn }); hook(B, 'turn');
};
function tick(B, p) {
  if (p.aboard || p.st === 'dead') return; if (p.jam > 0) p.jam--;
  if (p.st === 'arrest') {
    const a = p.arrest; if (a.auto) a.cpr = true; const base = open(p).some(i => GS.INJ[i.k].decay >= 4), bonus = B.units.some(u => u.hp > 0 && E.has(u, 'rosc')) ? .25 : 0;
    const c = !a.cpr ? 0 : base ? .04 : a.vf ? (a.shocked ? .7 : .08) + (a.adr ? .1 : 0) : .4 + (a.adr ? .25 : 0);
    if (B.R() < c + (c > .3 ? bonus : 0)) { p.st = 'ok'; p.res = 26; p.arrest = null; puls(B, 3); ev(B, 'rosc', { p: p.id, res: p.res }); }
    else { if (!a.cpr) a.t++; if (a.t >= 3) { p.st = 'dead'; p.res = 0; ev(B, 'pdead', { p: p.id }); return; } ev(B, 'tick', { p: p.id, res: 0, d: 0, left: 3 - a.t, cpr: a.cpr }); a.cpr = !!a.auto; a.shocked = false; a.adr = false; }
    return;
  }
  p.res0 = p.res; const d = B.hold || p.halt > 0 ? 0 : E.decay(B, p); if (p.halt > 0) p.halt--; p.res = Math.max(0, p.res - d);
  if (p.res <= 0) { if (p.kind === 'box') { p.st = 'dead'; ev(B, 'pdead', { p: p.id }); return; } p.st = 'arrest'; p.arrest = { t: 0, cpr: false, vf: open(p).some(i => GS.INJ[i.k].vf) }; if (p.by) { const u = B.units.find(q => q.id === p.by), s = near(B, u.x, u.z); u.carry = null; p.by = null; if (s) { p.x = s.x; p.z = s.z; } ev(B, 'putdown', { p: p.id, x: p.x, z: p.z }); } ev(B, 'arrest', { p: p.id, vf: p.arrest.vf }); }
  else ev(B, 'tick', { p: p.id, res: p.res, d, still: p.unklar ? 1 : 0 });
}

// ---------- Gegner
const dreh = (B, f) => { if (f.tr !== 'front') return; const T = E.team(B), t = T.find(t => t.id === f.dt) || T.sort((a, b) => dist(a, f) - dist(b, f))[0]; f.dt = null; if (t) f.dir = Math.atan2(t.x - f.x, t.z - f.z); };
function act(B, f) {
  const T = [...E.team(B), ...E.koeder(B)]; if (f.cloak) f.auf = 0; if (!E.team(B).length || f.ap <= 0) { if (f.ap <= 0) ev(B, 'stun', { id: f.id }); return; }
  if (!f.alert) { // Streife
    for (const u of T) if (dist(u, f) < Math.min(9, E.weit(B)) && E.los(B, f, u)) { wake(B, f, true); break; }
    if (!f.alert) { if (B.R() < .4) { const r = E.reach(B, f, .5), c = []; for (let k = 0; k < B.w * B.h; k++) if (r.ok(k)) c.push(k); if (c.length) E.move(B, f, c[Math.floor(B.R() * c.length)], r, 1); } return; }
  }
  if (f.hack) { const O = E.foes(B).filter(q => q !== f && E.sees(B, f, q)).sort((a, b) => dist(a, f) - dist(b, f)); fxt(B, f, 'Übernommen', '#7ff4ff'); if (O[0]) fire(B, f, O[0]); f.ap = 0; return; }
  if (f.role === 'medic' && !(f.mute > 0) && flick(B, f)) return;
  if (f.role === 'snipe' && !(f.mute > 0) && lauer(B, f, T)) return;
  if (kann(f, 'haken') && f.ap > 1 && B.R() < .7 && enter(B, f)) { if (B.over) return; }
  if (f.role === 'jam' && !(f.mute > 0) && f.ap > 0) { const p = B.pats.filter(p => !p.aboard && p.st === 'ok' && p.kind === 'pat' && dist(p, f) <= 11).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (p && (f.jc || 0) <= 0) { f.jc = 4; f.ap--; p.jam = 2; let add = false; if (!open(p).some(i => i.k === 'stoer') && !p.jammed) { p.jammed = true; add = true; p.inj.push({ k: 'stoer', known: false, fixed: false, left: 0 }); } ev(B, 'jam', { a: f.id, p: p.id, add }); } }
  if (f.jc > 0) f.jc--; if (f.role === 'thief' && f.ap > 0 && thief(B, f)) return;
  if (f.ap <= 0) return;
  if (f.role === 'aa' && !B.bird.gone && Math.hypot(B.bird.x - f.x, B.bird.z - f.z) < 20 && B.R() < .75) {
    if (f.ap > 1) hide(B, f, T); if (f.hp <= 0) return; const ch = B.bird.landed ? 80 : 62, hit = B.R() * 100 < ch, d = hit ? 3 + Math.floor(B.R() * 2) : 0; B.bird.hp = Math.max(0, B.bird.hp - d); ev(B, 'harpoon', { a: f.id, hit, d, hp: B.bird.hp });
    if (B.bird.hp <= 0) { B.bird.gone = 3; B.bird.landed = false; ev(B, 'birdgone', {}); E.sight(B); } return;
  }
  const W = GS.WPN[f.wpn], r = E.reach(B, f, f.ap > 1 ? 1 : 0), cand = [id(B, f.x, f.z)]; if (f.ap > 1) for (let k = 0; k < B.w * B.h; k++) if (r.ok(k)) cand.push(k);
  let best = null, bs = -1e9; const nearT = T.slice().sort((a, b) => dist(a, f) - dist(b, f))[0];
  for (const k of cand) {
    const pos = { x: k % B.w, z: k / B.w | 0, fly: f.fly }; let sh = 0, tg = null;
    for (const t of T) { if (dist(pos, t) > W.max || !E.los(B, pos, t)) continue; const c = E.chance(B, f, t, { from: pos }); let v = c.hit / 100 * (c.dmg[0] + c.dmg[1]) / 2 * (1 + c.crit / 200) + (c.hit / 100) * (t.hp <= c.dmg[1] ? 1.6 : 0) + (t.cls === 'doc' ? .25 : 0) + (t.carry ? .4 : 0); if (t.koeder) v = v * 1.6 + .6; if (f.prv && f.prv !== t.id) v *= .12; if (v > sh) { sh = v; tg = t; } }
    let exp = 0; if (!f.fly) for (const t of T) { if (t.koeder || !E.los(B, t, pos)) continue; const cv = E.cover(B, { x: pos.x, z: pos.z }, t.x, t.z, E.floorY(B, t.x, t.z)); exp += (cv === 2 ? .25 : cv === 1 ? .5 : .95) * (dist(t, pos) < 12 ? 1 : .6); }
    const dn = dist(pos, nearT); let s = sh * 2.1 - exp * (f.role === 'rush' || f.role === 'ghost' ? .45 : f.role === 'heavy' ? .25 : .95) - r.cost[k] * .03;
    if (f.role === 'rush' || f.role === 'ghost') s -= dn * .16; else if (f.role === 'fly') s -= dn * .3; else if (f.role === 'jam' || f.role === 'aa' || f.role === 'medic') s += Math.min(dn, 9) * .09; else s -= Math.abs(dn - 6) * .08;
    if (B.fl[k] && !f.fly) s += .5; if (smokeAt(B, pos.x, pos.z)) s -= .3; if (!sh) s -= 1.2; s += B.R() * .25;
    if (f.supp && k !== cand[0]) s -= 1.6; if (s > bs) { bs = s; best = { k, tg }; }
  }
  if (!best.tg && f.ap > 1 && !f.supp) { // niemand in Reichweite: vorrücken
    const r2 = E.reach(B, f, 2), goal = B.R() < .5 ? nearT : B.pats.find(p => !p.aboard && p.st !== 'dead') || nearT; let b2 = -1, s2 = 1e9; for (let k = 0; k < B.w * B.h; k++) if (r2.ok(k)) { const p = { x: k % B.w, z: k / B.w | 0 }, cv = E.cover(B, p, nearT.x, nearT.z), s = Math.hypot(p.x - goal.x, p.z - goal.z) - cv * 1.1 + B.R() * .4; if (s < s2) { s2 = s; b2 = k; } }
    if (b2 >= 0) { const c = r2.ap(b2); E.move(B, f, b2, r2, c); if (f.hp > 0 && f.ap > 0) { const t = T.filter(t => t.hp > 0 && E.sees(B, f, t))[0]; if (t) { f.ap = 0; fire(B, f, t); } else if (f.role === 'line' || f.role === 'heavy') { f.ow = 1; ev(B, 'ow', { id: f.id }); } } } return;
  }
  if (best.k !== cand[0]) { E.move(B, f, best.k, r, 1); if (f.hp <= 0) return; }
  if (kann(f, 'zunder') && E.team(B).some(t => dist(t, f) <= 1.6)) { fxt(B, f, 'Zündet!', '#ff7a24'); hurt(B, f, f.hp, null, 'boom'); return; }
  const L = T.filter(t => t.hp > 0 && E.sees(B, f, t)); if (!L.length) return; let t = best.tg && best.tg.hp > 0 && L.includes(best.tg) ? best.tg : L[0]; f.dt = t.id;
  fire(B, f, t); if (f.boss && t.hp > 0) fire(B, f, t); else if (f.role === 'heavy' && f.cls === 'koloss' && t.hp > 0) { t.supp = 1; ev(B, 'supp', { a: f.id, b: t.id }); }
  if (B.over) return; E.check(B);
}
// Patcher: holt Ausgeschaltete zurück, solange sie niemand versorgt hat; sonst heilt er
function flick(B, f) {
  const da = B.units.filter(u => u.side === 'foe' && u.hp <= 0 && u.st !== 'gone' && u.bleed > 0 && !u.treated && !u.mech && !u.klient && !B.units.some(q => q !== u && q.hp > 0 && q.st !== 'gone' && q.x === u.x && q.z === u.z)), hin = (g, ap) => { const r = E.reach(B, f, ap); let b = -1, s = 1e9; for (const [a, c] of D8) { const x = g.x + a, z = g.z + c; if (!inb(B, x, z) || B.fl[id(B, x, z)] !== B.fl[id(B, g.x, g.z)]) continue; const k = id(B, x, z); if (r.ok(k) && r.cost[k] < s) { s = r.cost[k]; b = k; } } if (b < 0) return false; E.move(B, f, b, r, 1); return f.hp > 0; };
  for (const g of da.sort((a, b) => dist(a, f) - dist(b, f))) if (dist(g, f) <= 1.6 || f.ap > 1 && hin(g, 1)) { if (f.hp <= 0) return true; if (dist(g, f) > 1.6) continue; f.ap = 0; g.hp = Math.ceil(g.max / 2); g.bleed = 0; g.alert = true; g.prone = 0; g.apNext = 0; g.wut = 0; g.ap = 0; ev(B, 'patch', { a: f.id, id: g.id, hp: g.hp }); return true; }
  if (f.hp <= 0) return true; const w = E.foes(B).filter(u => u !== f && !u.mech && u.hp < u.max - 1).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (w && (dist(w, f) <= 1.6 || f.ap > 1 && dist(w, f) < 8 && hin(w, 1)) && f.hp > 0 && dist(w, f) <= 1.6) { f.ap = 0; const h = Math.min(3, w.max - w.hp); w.hp += h; ev(B, 'heal', { a: f.id, id: w.id, h, hp: w.hp }); return true; } return f.hp <= 0;
}
// Longshot: eine Runde anlegen, in der nächsten schießen
function lauer(B, f, T) {
  if (f.lock) { const t = T.find(t => t.id === f.lock); f.lock = null; ev(B, 'lock', { a: f.id }); if (t && t.hp > 0 && E.sees(B, f, t)) { f.ap = 0; fire(B, f, t, { lock: true }); return true; } fxt(B, f, 'Ziel verloren', '#7dffb0'); }
  const zi = () => { const L = T.filter(t => t.hp > 0 && E.sees(B, f, t)); return L.sort((a, b) => E.chance(B, f, b).hit + (b.koeder ? 40 : 0) - E.chance(B, f, a).hit - (a.koeder ? 40 : 0))[0]; }; let t = zi();
  if (!t && f.ap > 1) { const r = E.reach(B, f, 1); let b = -1, s = 0; for (let k = 0; k < B.w * B.h; k++) if (r.ok(k)) { const p = { x: k % B.w, z: k / B.w | 0, wpn: f.wpn }; let v = 0; for (const q of T) if (E.sees(B, p, q)) v = Math.max(v, 1 + dist(p, q) * .05 + E.cover(B, p, q.x, q.z) * .4 + (B.fl[k] ? .5 : 0)); if (v > s) { s = v; b = k; } } if (b >= 0) { E.move(B, f, b, r, 1); if (f.hp <= 0) return true; t = zi(); } }
  if (!t) return false; f.ap = 0; f.lock = t.id; ev(B, 'lock', { a: f.id, b: t.id }); return true;
}
// Grappler: zieht jemanden aus der Deckung
function enter(B, f) {
  const c = E.team(B).filter(t => !t.carry && dist(t, f) <= 10 && dist(t, f) > 3 && E.los(B, f, t)).map(t => { const c0 = E.cover(B, t, f.x, f.z); let b = null, s = c0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = t.x + i, z = t.z + j; if (Math.hypot(i, j) > 3.2 || !E.free(B, x, z) || B.fl[id(B, x, z)] !== B.fl[id(B, t.x, t.z)] || Math.hypot(f.x - x, f.z - z) >= dist(t, f) - 1) continue; const v = E.cover(B, { x, z }, f.x, f.z) - Math.hypot(i, j) * .05; if (v < s - .2) { s = v; b = { x, z }; } } return b && c0 ? { t, b, v: c0 - s } : null; }).filter(Boolean).sort((a, b) => b.v - a.v)[0];
  if (!c) return false; f.ap--; c.t.x = c.b.x; c.t.z = c.b.z; c.t.ow = 0; ev(B, 'enter', { a: f.id, b: c.t.id, x: c.b.x, z: c.b.z }); E.sight(B); return true;
}
// Bergungsleute der Konkurrenz: Patient greifen, zum eigenen Ausgang tragen
function thief(B, f) {
  const field = g => E.reach(B, { x: g.x, z: g.z, mob: 4, side: 'foe', fly: false }, 40).cost, step = (g, stop) => { const F = field(g), r = E.reach(B, f, f.ap); let b = -1, s = F[id(B, f.x, f.z)]; for (let k = 0; k < B.w * B.h; k++) if (r.ok(k) && F[k] < s - .2) { s = F[k]; b = k; } if (b >= 0) E.move(B, f, b, r); return f.hp > 0 && dist(f, g) <= stop; };
  if (f.carry) { const x = B.exit; if (step(x, 1.6)) { const p = B.pats.find(p => p.id === f.carry); f.carry = null; p.by = null; p.st = 'dead'; p.stolen = true; f.st = 'gone'; f.hp = 0; ev(B, 'stolen', { p: p.id, id: f.id }); } return true; }
  const p = B.pats.filter(p => !p.by && !p.aboard && p.st === 'ok' && !open(p).some(i => GS.INJ[i.k].hold)).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (!p) return false;
  if (dist(p, f) > 1.6 && !step(p, 1.6)) { const t = E.team(B).filter(t => f.hp > 0 && f.ap > 0 && E.sees(B, f, t))[0]; if (t) { f.ap = 0; fire(B, f, t); } return true; }
  if (f.ap > 0) { f.ap = 0; f.carry = p.id; p.by = f.id; p.x = f.x; p.z = f.z; ev(B, 'lift', { a: f.id, p: p.id }); } return true;
}
function hide(B, f, T) { const r = E.reach(B, f, 1); let b = -1, s = 1e9; for (let k = 0; k < B.w * B.h; k++) if (r.ok(k)) { const p = { x: k % B.w, z: k / B.w | 0 }; let e = 0; for (const t of T) if (E.los(B, t, p)) e += 1 - E.cover(B, p, t.x, t.z) * .3; e += r.cost[k] * .04; if (e < s) { s = e; b = k; } } let c = 0; for (const t of T) if (E.los(B, t, f)) c += 1 - E.cover(B, f, t.x, t.z) * .3; if (b >= 0 && s < c - .3) E.move(B, f, b, r, 1); }

// ---------- Abrechnung
E.result = function (B) {
  const P = B.pats, saved = P.filter(p => p.aboard && p.st !== 'dead'), win = B.over === 'win' && saved.length > 0; hook(B, 'result');
  const Q = B.pats.filter(p => !p.fake); if (Q.length < P.length) return Object.assign(E.result({ ...B, pats: Q, ms: { ...B.ms, sp: null } }), { flag: B.flag });
  return { win, quit: B.over === 'quit', why: B.why, frist: B.frist, flag: B.flag, pats: P.map(p => ({ name: p.name, tar: p.tar, must: p.must, kind: p.kind, aboard: p.aboard, dead: p.st === 'dead', stolen: !!p.stolen, res: p.res, at: p.at || 0, bon: p.bon || 0 })), saved: saved.length, total: P.length, best: saved.map(p => p.res), turns: B.turn, stat: B.stat, units: B.units.filter(u => u.side === 'team' && !u.koeder).map(u => ({ sid: u.sid, hp: u.hp, max: u.max, xp: u.xp, dead: u.st === 'dead' || (B.over === 'lose' && u.hp <= 0 && !u.stable && B.R() < .5) || u.st === 'missing', miss: u.st === 'missing', down: u.hp <= 0 })), birdLost: B.bird.gone > 0 };
};
// ---------- Einsatz als reine Daten: sichern und wiederherstellen (gleicher Stand, gleiche Würfel)
const FIX = ['ms', 'M', 'R', 'ev', 'fl', 'ob', 'wk', 'wat', 'links'];
E.pack = B => { const o = {}; for (const k in B) if (!FIX.includes(k)) o[k] = B[k]; return JSON.parse(JSON.stringify({ ms: B.ms, o, wk: Array.from(B.wk).join(''), exit: B.M.exit || null, deko: B.M.deko || null })); };
E.unpack = P => { const M = GS.genMap(P.ms.venue, P.ms.seed, P.ms.patients.length); if (P.exit) M.exit = P.exit; if (P.deko) M.deko = P.deko; let h = 7; for (const c of JSON.stringify(P.o)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return Object.assign({}, JSON.parse(JSON.stringify(P.o)), { ms: P.ms, M, fl: M.fl, ob: M.ob, wat: M.wat, links: M.links, wk: Uint8Array.from(P.wk, Number), R: GS.rng(h), ev: [] }); };
})();
