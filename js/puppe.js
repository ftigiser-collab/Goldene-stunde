// Goldene Stunde - Sturzphysik: Wer ausgeschaltet wird, fällt nicht in eine Pose, sondern nach Masse, Schwung und Umgebung.
// 15 Massepunkte an den Gelenken, starre Abstände für Knochen, Grenzen für Knie, Ellbogen und Hals.
// Feste Rechenschritte, dazwischen weich überblendet: In Zeitlupe läuft genau derselbe Sturz ab.
(function () {
const T3 = THREE, GS = globalThis.GS, X = GS.X, F = GS.F, B = F.B, V3 = T3.Vector3, TS = X.TS;
const PL = 0, PR = 1, W = 2, SL = 3, SR = 4, N = 5, H = 6, EL = 7, ER = 8, HL = 9, HR = 10, KL = 11, KR = 12, FL = 13, FR = 14, NP = 15;
const RAD = [.13, .13, .14, .12, .12, .09, .11, .06, .06, .05, .05, .07, .07, .06, .06], MASS = [1, 1, .8, 1, 1, .7, .55, 1.5, 1.5, 1.9, 1.9, 1.2, 1.2, 1.7, 1.7]; // MASS: Kehrwert, große Zahl = leicht
const q = new T3.Quaternion(), m4 = new T3.Matrix4(), a1 = new V3(), a2 = new V3(), a3 = new V3(), b1 = new V3(), b2 = new V3(), bx = new V3(), by = new V3(), bz = new V3(), hz = new V3(), cz = new V3();
class Puppe {
  // u: { boden(x,z) -> Höhe, fest(x,z) -> Oberkante des Felds, rand(x,z) -> true, wenn dort nichts mehr ist, auf(p, v, i) -> Aufprall }
  constructor(f, u) {
    this.f = f; this.u = u; this.t = 0; this.ruhe = 0; this.wach = true; this.sc = f.sc; f.g.updateWorldMatrix(true, true); const b = f.bones, P = this.P = Array.from({ length: NP }, () => new V3()), wp = (i, o) => o.setFromMatrixPosition(b[i].matrixWorld);
    wp(B.thL, P[PL]); wp(B.thR, P[PR]); wp(B.chest, P[W]); wp(B.uaL, P[SL]); wp(B.uaR, P[SR]); wp(B.head, P[N]); P[H].set(0, .22, 0).applyMatrix4(b[B.head].matrixWorld); wp(B.faL, P[EL]); wp(B.faR, P[ER]); const fa = f.big ? .35 : .28; P[HL].set(0, -fa, 0).applyMatrix4(b[B.faL].matrixWorld); P[HR].set(0, -fa, 0).applyMatrix4(b[B.faR].matrixWorld); wp(B.shL, P[KL]); wp(B.shR, P[KR]); wp(B.ftL, P[FL]); wp(B.ftR, P[FR]);
    this.V = P.map(() => new V3()); this.O = P.map(() => new V3()); this.A = P.map(p => p.clone()); this.Q = P.map(p => p.clone()); this.acc = 0; this.x0 = P[PL].x; this.z0 = P[PL].z; this.R = RAD.map(r => r * this.sc * (f.big ? 1.25 : 1)); this.hit = P.map(() => -1); this.R0 = P.map((p, i) => Math.max(.02, Math.min(this.R[i], p.y - u.boden(Math.round(p.x / TS), Math.round(p.z / TS)) - .002))); this.RZ = this.R.slice(); this.f0 = u.boden(Math.round(P[PL].x / TS), Math.round(P[PL].z / TS)); /* Boden, auf dem die Figur stand */ const s = this.sc, C = this.C = [], fix = (i, j, k) => C.push([i, j, P[i].distanceTo(P[j]), P[i].distanceTo(P[j]), k || 1]), gr = (i, j, lo, hi, k) => { const d = P[i].distanceTo(P[j]); C.push([i, j, Math.min(lo * s, d), Math.max(hi * s, d), k || .7]); }; // Grenzen beginnen bei der jetzigen Haltung, sonst schnellt die Figur in Zeitlupe los
    for (const [i, j] of [[PL, PR], [PL, W], [PR, W], [SL, SR], [SL, W], [SR, W], [SL, N], [SR, N], [N, W], [N, H], [SL, EL], [SR, ER], [EL, HL], [ER, HR], [PL, KL], [PR, KR], [KL, FL], [KR, FR]]) fix(i, j);
    // Grenzen: Rumpf knickt und dreht nur begrenzt, Kopf bleibt oben, Beine falten sich nicht durch den Körper
    const br = f.big ? 1.5 : 1; gr(PL, SL, .4, .62 * br); gr(PR, SR, .4, .62 * br); gr(PL, SR, .44, .72 * br); gr(PR, SL, .44, .72 * br); gr(H, W, .56, .9); gr(H, SL, .26, .6 * br); gr(H, SR, .26, .6 * br); gr(PL, FL, .4, .95); gr(PR, FR, .4, .95); gr(KL, W, .3, 9); gr(KR, W, .3, 9); gr(KL, SL, .34, 9); gr(KR, SR, .34, 9); gr(KL, KR, .13, .75); gr(FL, FR, .12, 1.15); gr(HL, W, .2, 9); gr(HR, W, .2, 9); gr(HL, HR, .1, 9); gr(SL, HL, .2, .6 * br); gr(SR, HR, .2, .6 * br); gr(EL, W, .22, 9); gr(ER, W, .22, 9); gr(HL, H, .16, 9); gr(HR, H, .16, 9);
    // Restspannung: Glieder halten einen Augenblick lang ihre Stellung, erst dann wird der Körper schlaff
    this.T = [[PL, FL], [PR, FR], [SL, HL], [SR, HR], [PL, SL], [PR, SR], [KL, KR], [H, SL], [H, SR]].map(([i, j]) => [i, j, P[i].distanceTo(P[j])]); this.ton = f.big ? .5 : .3; f.gunVis = false; this.geh();
  }
  // Stoß: Richtung d, Stärke in m/s, Trefferpunkt p; hoch hebt an
  stoss(d, k, p, hoch, dreh) {
    let i0 = SL, bd = 1e9; for (let i = 0; i < NP; i++) { const e = this.P[i].distanceTo(p); if (e < bd) { bd = e; i0 = i; } } const top = Math.max(...this.P.map(q => q.y)), bot = Math.min(...this.P.map(q => q.y)), L = Math.max(.3, top - bot);
    for (let i = 0; i < NP; i++) { const P = this.P[i], w = Math.exp(-Math.pow(P.distanceTo(p) / .34, 2)), h = (P.y - bot) / L, g = k * (.24 + .5 * h + .55 * w) * (.92 + Math.random() * .16); this.V[i].addScaledVector(d, g); this.V[i].y += (hoch || 0) * (.35 + .65 * h); if (dreh) { a1.subVectors(P, p); this.V[i].x += -a1.z * dreh; this.V[i].z += a1.x * dreh; } } this.wach = true; this.ruhe = 0; return i0;
  }
  schwung(v) { for (const q of this.V) q.add(v); }
  step(dt) {
    if (!this.wach || dt <= 0) return; const h = 1 / 120; this.acc = Math.min(this.acc + dt, h * 30); while (this.acc >= h) { this.acc -= h; for (let i = 0; i < NP; i++) this.A[i].copy(this.P[i]); this.teil(h); } const k = this.acc / h; for (let i = 0; i < NP; i++) this.Q[i].lerpVectors(this.A[i], this.P[i], k);
  }
  teil(dt) {
    this.t += dt; const { P, V, O, C, R, u } = this, da = Math.exp(-.35 * dt), zug = Math.hypot(P[PL].x - this.x0, P[PL].z - this.z0) > 1.7 ? Math.exp(-7 * dt) : 1; let mv = 0; // zug: niemand rutscht weiter als gut ein Feld
    for (let i = 0; i < NP; i++) { const v = V[i]; v.y -= 9.8 * dt; v.multiplyScalar(da); v.x *= zug; v.z *= zug; const s = v.length(); if (s > 11) v.multiplyScalar(11 / s); O[i].copy(P[i]); P[i].addScaledVector(v, dt); }
    { const k = Math.min(1, this.t / .35); for (let i = 0; i < NP; i++) this.R[i] = this.R0[i] + (this.RZ[i] - this.R0[i]) * k; }
    const it = 10, kt = Math.exp(-this.t / this.ton) * .5; this.achsen(P); this.am.fill(0);
    for (let r = 0; r < it; r++) {
      if (kt > .02) for (const [i, j, d] of this.T) this.halt(i, j, d, d, kt * .5);
      for (const [i, j, lo, hi, k] of C) this.halt(i, j, lo, hi, k);
      this.beuge(PL, KL, FL, hz, .5); this.beuge(PR, KR, FR, hz, .5); this.beuge(SL, EL, HL, cz, -.3); this.beuge(SR, ER, HR, cz, -.3);
      if (r > 1) for (let i = 0; i < NP; i++) this.stoesse(i, u);
    }
    for (let i = 0; i < NP; i++) { const v = V[i]; const vy = v.y; a1.copy(v); v.subVectors(P[i], O[i]).multiplyScalar(1 / dt); a2.subVectors(v, a1); const dv = a2.length(); if (dv > 8) v.copy(a1).addScaledVector(a2, 8 / dv); if (this.am[i]) { const fr = Math.exp(-(i < 5 ? 11 : 7) * dt); v.x *= fr; v.z *= fr; if (vy < -1.1 && this.t - this.hit[i] > .22) { u.auf && u.auf(P[i], -vy, i, this.am[i]); this.hit[i] = this.t; } if (v.y > 0) v.y *= .12; } mv = Math.max(mv, v.length()); }
    if (this.t > .5 && mv < .16) { this.ruhe += dt; if (this.ruhe > .3) this.wach = false; } else this.ruhe = 0; if (this.t > 5) this.wach = false;
  }
  halt(i, j, lo, hi, k) { const p = this.P[i], r = this.P[j]; a1.subVectors(r, p); const d = a1.length() || 1e-4, z = d < lo ? lo : d > hi ? hi : d; if (z === d) return; const w1 = MASS[i], w2 = MASS[j], g = (d - z) / d * k / (w1 + w2); p.addScaledVector(a1, g * w1); r.addScaledVector(a1, -g * w2); }
  beuge(i, j, k, f, s) { const p = this.P[i], r = this.P[j], t = this.P[k]; a1.subVectors(t, p); const L = a1.lengthSq() || 1, e = Math.max(0, Math.min(1, a2.subVectors(r, p).dot(a1) / L)); a2.copy(p).addScaledVector(a1, e).sub(r).negate(); const x = a2.dot(f) * Math.sign(s); if (x < 0) { const g = -x * Math.abs(s) * Math.sign(s); r.addScaledVector(f, g); p.addScaledVector(f, -g * .4); t.addScaledVector(f, -g * .4); } }
  stoesse(i, u) { // Boden, Kisten, Wände
    const p = this.P[i], r = this.R[i], o = this.O[i]; let gx = Math.round(p.x / TS), gz = Math.round(p.z / TS); if (u.rand(gx, gz)) { const ox = Math.round(o.x / TS), oz = Math.round(o.z / TS); if (!u.rand(ox, gz)) p.x = o.x; else if (!u.rand(gx, oz)) p.z = o.z; else { p.x = o.x; p.z = o.z; } this.am[i] = this.am[i] || 2; gx = Math.round(p.x / TS); gz = Math.round(p.z / TS); if (u.rand(gx, gz)) return; }
    // Jedes Feld hat eine Oberkante: Boden, Kiste, Container oder Dach. Wer von oben kommt, landet darauf. Wer von der Seite kommt, prallt ab. Nie nach oben drücken
    const T = Math.max(u.boden(gx, gz), u.fest(gx, gz)), ox = Math.round(o.x / TS), oz = Math.round(o.z / TS), h = TS * .45 + r * .5;
    if (o.y < T - .15 && p.y < T + r * .5) { const dx = p.x - gx * TS, dz = p.z - gz * TS; if (Math.abs(dx) < h && Math.abs(dz) < h) { const hoch = (a, b) => u.rand(a, b) || Math.max(u.boden(a, b), u.fest(a, b)) > o.y + .15; this.am[i] = this.am[i] || 2;
      if (ox !== gx || oz !== gz) { if (ox !== gx && (oz === gz || !hoch(ox, gz))) p.x = gx * TS + Math.sign(ox - gx) * h; else if (oz !== gz && (ox === gx || !hoch(gx, oz))) p.z = gz * TS + Math.sign(oz - gz) * h; else { p.x = o.x; p.z = o.z; } }
      else { const sx = Math.sign(dx) || 1, sz = Math.sign(dz) || 1, ex = h - Math.abs(dx), ez = h - Math.abs(dz), kx = hoch(gx + sx, gz), kz = hoch(gx, gz + sz); if (!kx && (ex <= ez || kz)) p.x += sx * Math.min(ex, .02); else if (!kz) p.z += sz * Math.min(ez, .02); } }
      const nx = Math.round(p.x / TS), nz = Math.round(p.z / TS), Tn = Math.max(u.boden(nx, nz), u.fest(nx, nz)), f = Tn < o.y + .15 ? Tn : this.f0; if (p.y < f + r) { p.y = f + r; this.am[i] = 1; } return; }
    for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = gx + ax, nz = gz + az; if (u.rand(nx, nz)) continue; const tn = Math.max(u.fest(nx, nz), u.boden(nx, nz)); if (tn < T + .3 || p.y > tn) continue; const w = TS * .55 - r * .5, d = ax ? (p.x - gx * TS) * ax : (p.z - gz * TS) * az; if (d > w) { const e = Math.min(d - w, .03); if (ax) p.x -= e * ax; else p.z -= e * az; this.am[i] = this.am[i] || 2; } }
    if (p.y < T + r) { p.y = T + r; this.am[i] = 1; }
  }
  achsen(P) { // Blickrichtung von Becken und Brust
    b1.addVectors(P[PL], P[PR]).multiplyScalar(.5); bx.subVectors(P[PR], P[PL]).normalize(); by.subVectors(P[W], b1).normalize(); hz.crossVectors(bx, by).normalize(); b1.addVectors(P[SL], P[SR]).multiplyScalar(.5); bx.subVectors(P[SR], P[SL]).normalize(); by.subVectors(b1, P[W]).normalize(); cz.crossVectors(bx, by).normalize();
  }
  mitte(o) { const P = this.Q; return o.addVectors(P[PL], P[PR]).multiplyScalar(.5); }
  geh() { // Massepunkte auf die Knochen übertragen
    const f = this.f, P = this.Q, b = f.bones, s = 1 / this.sc, G = f.g; this.am = this.am || new Uint8Array(NP); this.achsen(P);
    this.mitte(a1); G.position.set(a1.x, this.u.boden(Math.round(a1.x / TS), Math.round(a1.z / TS)), a1.z); G.rotation.set(0, 0, 0); const o = G.position, L = (i, v) => b[i].position.copy(v).sub(o).multiplyScalar(s), ori = (i, x, y) => { bx.copy(x).normalize(); bz.crossVectors(bx, y).normalize(); by.crossVectors(bz, bx); m4.makeBasis(bx, by, bz); b[i].quaternion.setFromRotationMatrix(m4); };
    L(B.hip, a1); ori(B.hip, a2.subVectors(P[PR], P[PL]), a3.subVectors(P[W], a1)); L(B.chest, P[W]); a1.addVectors(P[SL], P[SR]).multiplyScalar(.5); ori(B.chest, a2.subVectors(P[SR], P[SL]), a3.subVectors(a1, P[W])); L(B.head, P[N]);
    { by.subVectors(P[H], P[N]).normalize(); bz.copy(cz).addScaledVector(by, -cz.dot(by)).normalize(); bx.crossVectors(by, bz); m4.makeBasis(bx, by, bz); b[B.head].quaternion.setFromRotationMatrix(m4); }
    const seg = (i, p, r, fw) => { L(i, p); by.subVectors(p, r).normalize(); bz.copy(fw).addScaledVector(by, -fw.dot(by)); if (bz.lengthSq() < 1e-4) bz.set(by.y, -by.x, 0); bz.normalize(); bx.crossVectors(by, bz); m4.makeBasis(bx, by, bz); b[i].quaternion.setFromRotationMatrix(m4); };
    seg(B.uaL, P[SL], P[EL], cz); seg(B.uaR, P[SR], P[ER], cz); seg(B.faL, P[EL], P[HL], cz); seg(B.faR, P[ER], P[HR], cz); seg(B.thL, P[PL], P[KL], hz); seg(B.thR, P[PR], P[KR], hz); seg(B.shL, P[KL], P[FL], hz); seg(B.shR, P[KR], P[FR], hz);
    q.setFromAxisAngle(a1.set(1, 0, 0), .42); L(B.ftL, P[FL]); b[B.ftL].quaternion.copy(b[B.shL].quaternion).multiply(q); L(B.ftR, P[FR]); b[B.ftR].quaternion.copy(b[B.shR].quaternion).multiply(q); b[B.gun].scale.setScalar(.001);
  }
}
F.Puppe = Puppe;
F.Fig.prototype.fallen = function (u) { return this.rag = new Puppe(this, u); };
// Aufstehen: aus der Lage am Boden weich in die Haltung zurück
F.Fig.prototype.auf = function (d) { if (!this.rag) return; this.g.updateWorldMatrix(true, true); this.misch = { t: 0, d: d || .8, L: this.bones.map(b => { const p = new V3(), r = new T3.Quaternion(), s = new V3(); b.matrixWorld.decompose(p, r, s); return [p, r]; }) }; this.rag = null; this.gunVis = !['pat', 'crew'].includes(this.kind); };
const st = F.Fig.prototype.step, pi = new V3(), qi = new T3.Quaternion(), qg = new T3.Quaternion();
F.Fig.prototype.step = function (dt) {
  if (this.rag) { this.fl *= Math.exp(-7 * dt); if (this.rag.wach) { this.rag.step(dt); this.rag.geh(); } this.stufe(); return; }
  { // Taumeln nach einem Treffer: gedämpfte Feder auf Neigung und Drehung
    const z = this.tau; if (z) { const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n; for (let i = 0; i < n; i++) for (const k of ['l', 'r', 'w']) { z['v' + k] += (-z[k] * 150 - z['v' + k] * 9) * h; z[k] += z['v' + k] * h; } if (Math.abs(z.l) + Math.abs(z.r) + Math.abs(z.w) + (Math.abs(z.vl) + Math.abs(z.vr) + Math.abs(z.vw)) * .1 < .004) this.tau = null; } }
  st.call(this, dt); const M = this.misch; if (M) { M.t += dt / M.d; const k = Math.min(1, M.t), e = k * k * (3 - 2 * k); if (k >= 1) { this.misch = null; return; } qg.copy(this.g.quaternion).invert(); const s = 1 / this.sc; this.bones.forEach((b, i) => { const [p, r] = M.L[i]; pi.copy(p).sub(this.g.position).applyQuaternion(qg).multiplyScalar(s); qi.copy(qg).multiply(r); b.position.lerpVectors(pi, b.position, e); b.quaternion.slerpQuaternions(qi, b.quaternion, e); }); }
};
// Stoß auf eine stehende Figur, Richtung in Weltkoordinaten
F.Fig.prototype.ruck = function (dx, dz, k) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), f = dx * s + dz * c, r = dx * c - dz * s, z = this.tau || (this.tau = { l: 0, r: 0, w: 0, vl: 0, vr: 0, vw: 0 }); z.vl += f * k * 4.2; z.vr += -r * k * 3.4; z.vw += (Math.random() - .5) * k * 7 + r * k * 2; };
const so = F.Fig.prototype.solve; F.Fig.prototype.solve = function () { const z = this.tau, p = this.p, R = this.rec; const l = p[3], r = p[5], w = p[4], h = p[2]; if (z) { p[3] += z.l; p[5] += z.r; p[4] += z.w; p[2] += z.l * .16; } if (R > .02) { p[3] -= R * .075; p[2] -= R * .035; p[4] += R * .05; } so.call(this); p[3] = l; p[5] = r; p[4] = w; p[2] = h; };
})();
