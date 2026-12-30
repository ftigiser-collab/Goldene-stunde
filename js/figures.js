// Goldene Stunde - Figuren (ein Netz je Figur, 14 starre Knochen, Gelenke per Zweiknochen-IK), Drohne, Koloss, Eisvogel
(function () {
const T3 = THREE, GS = globalThis.GS, X = GS.X, Geo = X.Geo, V3 = T3.Vector3, F = GS.F;
const B = F.B, OFF = F.OFF;
const DIM = { th: .45, sh: .45, ua: .3, fa: .28, sw: .215, hw: .105, torso: .5 };
F.wasp = function (tr) { // Hornisse: Kampfdrohne mit vier Mantelrotoren, Kamerakugel und Stachel
  const o = new T3.Group(), key = 'wasp'; if (!F.geo[key]) { const g = new Geo(); g.fine = .003; const S = X.ST; g.c('#d8a01c', 0, .4, .3, S.LACK).loft([[-.36, .02, .004, .004, 2], [-.34, .02, .03, .03, 2.2], [-.26, .02, .1, .085, 2.6], [-.12, .03, .135, .115, 2.9], [.03, .03, .14, .12, 2.9], [.16, .02, .12, .1, 2.7], [.24, .01, .08, .07, 2.3], [.27, .01, .03, .03, 2]], 16, (q, j) => q.c(j === 2 || j === 4 ? '#1c1a16' : '#d8a01c', 0, .4, .3, S.LACK)); g.c('#1c2226', 0, .4, .5, S.TECH).box(0, .15, -.06, .12, .05, .24, .012).c('#ff5a2a', 3).box(0, .178, -.06, .02, .006, .16, 0); g.c('#14181b', 0, .3, .5).ell(0, .0, .235, .075, .075, .06, 1, 0, 0, 0, 14, 10).c('#ff3322', 3.6, .1).cyl(0, .01, .292, .034, .034, .012, 14, Math.PI / 2).c('#22282c', 0, .4, .6).tor(0, .01, .296, .04, .007, 0, 0, 0, 5, 16);
    g.c('#2c3338', 0, .4, .6).rod([0, -.08, .02], [0, -.13, .1], .022, 7).box(0, -.15, .16, .05, .06, .2, .008).c('#98a4aa', 0, .25, .9).cyl(0, -.15, .32, .011, .013, .16, 9, Math.PI / 2).c('#9fe8ff', 4).ell(0, -.15, .41, .014, .014, .02, 1); for (const s of [-1, 1]) { g.c('#1c2226', 0, .6, .3).rod([s * .1, -.08, -.1], [s * .16, -.2, -.14], .008, 5).rod([s * .1, -.08, .08], [s * .16, -.2, .1], .008, 5).rod([s * .16, -.2, -.2], [s * .16, -.2, .16], .007, 5); for (const z of [-.2, .22]) { g.c('#2a2824', 0, .45, .5).rod([s * .1, .05, z * .5], [s * .36, .1, z * 1.1], .014, 7).c('#1a1f22', 0, .4, .5, S.FEIN).tor(s * .38, .11, z * 1.1, .165, .016, Math.PI / 2, 0, 0, 6, 22).c('#59646b', 0, .3, .8).cyl(s * .38, .1, z * 1.1, .026, .03, .06, 10); g.c('#d8a01c', .1, .4).box(s * .38, .11, z * 1.1 + (z > 0 ? .165 : -.165), .06, .034, .036, .004); } } const r = g.build(); r.userData.keep = 1; F.geo[key] = r; }
  const m = X.mat({ dk: .5, ds: 2.2, env: .9 }), b = new T3.Mesh(F.geo[key], m); b.castShadow = true; o.add(b); const dm = new T3.MeshBasicMaterial({ color: '#cfd8d8', transparent: true, opacity: .2, side: T3.DoubleSide, depthWrite: false }); for (const s of [-1, 1]) for (const z of [-.2, .22]) { const d = new T3.Mesh(new T3.CircleGeometry(.15, 18), dm); d.rotation.x = -Math.PI / 2; d.position.set(s * .38, .13, z * 1.1); o.add(d); } if (tr === 'zunder') { const z = new Geo(); for (const q of [-1, 1]) z.c('#c8321c', .1, .4, .2, X.ST.LACK).cyl(q * .1, -.2, 0, .07, .07, .34, 14, Math.PI / 2).c('#ffd23a', .6, .4).cyl(q * .1, -.2, .06, .0715, .0715, .04, 14, Math.PI / 2).c('#ff7a24', 5).ell(q * .1, -.2, .185, .03, .03, .02, 1); z.c('#ff7a24', 5).ell(0, .2, -.06, .035, .035, .035, 1); const zm = new T3.Mesh(z.build(), m); zm.castShadow = true; o.add(zm); } const gl = X.glow('#ff4a2a', .7, .6); gl.position.set(0, .04, .3); o.add(gl); o.userData.mat = m; return o;
};

// ---------- Haltung: alles in Metern relativ zum Standpunkt, Blick nach +Z
// [hy, hx, hz, lean, twist, roll, fLx, fLy, fLz, fRx, fRy, fRz, gx, gy, gz, gYaw, gPitch, mode, lhx, lhy, lhz, rhx, rhy, rhz, hPitch, hYaw, fall]
const N = 27, P = {};
const pose = o => { const d = Object.assign({ hy: .93, hx: 0, hz: 0, lean: .08, tw: 0, roll: 0, fL: [-.13, 0, .06], fR: [.13, 0, -.08], g: [.12, 1.1, .3], gy: -.5, gp: -.45, m: 0, lh: [-.3, .85, .08], rh: [.3, .85, .08], hp: 0, hyw: 0, fall: 0 }, o); return [d.hy, d.hx, d.hz, d.lean, d.tw, d.roll, ...d.fL, ...d.fR, ...d.g, d.gy, d.gp, d.m, ...d.lh, ...d.rh, d.hp, d.hyw, d.fall]; };
P.idle = pose({}); P.low = pose({ hy: .56, lean: .28, fL: [-.17, 0, .28], fR: [.17, 0, -.28], g: [.1, .82, .36], gy: -.35, gp: -.2, hp: -.18 }); P.wall = pose({ hy: .88, lean: .04, fL: [-.14, 0, .12], fR: [.14, 0, -.12], g: [.12, 1.22, .24], gy: -.1, gp: 1.1 });
P.aim = pose({ hy: .87, lean: .16, tw: -.55, fL: [-.12, 0, .3], fR: [.16, 0, -.26], g: [.075, 1.4, .34], gy: 0, gp: 0, hp: -.05 }); P.aimlow = pose({ hy: .56, lean: .16, tw: -.5, fL: [-.17, 0, .3], fR: [.17, 0, -.28], g: [.075, 1.08, .34], gy: 0, gp: 0, hp: -.05 });
P.kneel = pose({ hy: .43, hz: -.1, lean: .62, fL: [-.17, 0, .2], fR: [.16, 0, -.42], m: 1, lh: [-.12, .32, .52], rh: [.12, .34, .56], hp: .35 }); P.cpr = pose({ hy: .5, hz: -.02, lean: .72, fL: [-.15, 0, -.36], fR: [.15, 0, -.36], m: 1, lh: [-.02, .3, .5], rh: [.02, .33, .5], hp: .2 });
P.down = pose({ hy: .15, lean: -1.5, fL: [-.2, .04, .9], fR: [.24, .04, .82], m: 1, lh: [-.52, .06, -.15], rh: [.48, .07, -.5], hp: -.1, hyw: .5 }); P.lie = pose({ hy: .14, lean: -1.5, fL: [-.11, .04, .88], fR: [.13, .04, .88], m: 1, lh: [-.27, .08, -.04], rh: [.1, .22, -.18], hp: 0 });
P.hit = pose({ hy: .9, hz: -.12, lean: -.62, tw: .55, fL: [-.16, 0, .34], fR: [.2, .02, -.3], m: 1, lh: [-.66, 1.38, .02], rh: [.62, 1.12, -.3], hp: -.45 }); P.hit2 = pose({ hy: .74, hz: .02, lean: .8, tw: -.3, fL: [-.15, 0, .24], fR: [.17, 0, -.34], m: 1, lh: [-.1, .82, .4], rh: [.16, .78, .42], hp: .5 }); P.down2 = pose({ hy: .15, hz: .1, lean: 1.5, fL: [-.17, .04, -.7], fR: [.2, .04, -.66], m: 1, lh: [-.42, .06, .82], rh: [.4, .06, .5], hp: -.35, hyw: .6 });
P.prone = pose({ hy: .34, hz: -.1, lean: .95, fL: [-.2, 0, .1], fR: [.24, 0, -.5], m: 1, lh: [-.3, .04, .5], rh: [.3, .04, .45], hp: -.5 }); P.throw = pose({ hy: .9, lean: .1, tw: .5, fL: [-.14, 0, .3], fR: [.16, 0, -.2], m: 1, lh: [-.25, 1.3, .35], rh: [.35, 1.75, -.2] }); P.tow = pose({ hy: .9, lean: .2, fL: [-.12, 0, .1], fR: [.13, 0, -.1], m: 1, lh: [-.3, 1.0, .22], rh: [.2, .82, -.36] });
P.rope = pose({ hy: .95, lean: -.2, fL: [-.08, .28, .2], fR: [.1, .16, .24], m: 1, lh: [-.02, 1.75, .28], rh: [.04, 1.4, .3], hp: .2 }); P.climb = pose({ hy: .95, hz: -.05, lean: .1, fL: [-.12, .3, .26], fR: [.12, 0, .26], m: 1, lh: [-.15, 1.7, .32], rh: [.15, 1.4, .32], hp: -.3 }); P.sit = pose({ hy: .5, hz: -.05, lean: -.05, fL: [-.13, 0, .38], fR: [.13, 0, .38], m: 1, lh: [-.16, .62, .3], rh: [.16, .62, .3] }); P.desk = pose({ hy: .5, hz: -.05, lean: .12, fL: [-.13, 0, .38], fR: [.13, 0, .3], m: 1, lh: [-.16, .82, .42], rh: [.16, .82, .42], hp: .1 }); P.pilot = pose({ hy: .44, hz: -.04, lean: -.1, fL: [-.12, .06, .5], fR: [.12, .06, .5], m: 1, lh: [-.16, .68, .36], rh: [.15, .66, .36] }); P.tuer = pose({ hy: .42, hz: 0, lean: .06, fL: [-.13, -.12, .5], fR: [.13, -.1, .46], m: 1, lh: [-.08, .77, .27], rh: [.08, .77, .27] }); P.stand = pose({ m: 1, lh: [-.3, .82, .06], rh: [.3, .82, .06], lean: .02 }); P.shield = pose({ hy: .7, lean: .3, fL: [-.17, 0, .3], fR: [.17, 0, -.25], m: 1, lh: [-.2, .7, .5], rh: [.2, .7, .5] });
F.P = P;
const cur = new Array(N), J = { hipL: new V3(), hipR: new V3(), knL: new V3(), knR: new V3(), anL: new V3(), anR: new V3() };
const q1 = new T3.Quaternion(), qT = new T3.Quaternion(), e1 = new T3.Euler(0, 0, 0, 'YXZ'), up = new V3(0, 1, 0), v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), v5 = new V3(), mx = new T3.Matrix4();
function seg(b, a, c, fwd) { // Knochen von a nach c, lokales -Y zeigt entlang, +Z möglichst nach fwd
  v1.subVectors(a, c).normalize(); v2.copy(fwd).addScaledVector(v1, -fwd.dot(v1)); if (v2.lengthSq() < 1e-5) v2.set(1, 0, 0).addScaledVector(v1, -v1.x); v2.normalize(); v3.crossVectors(v1, v2); mx.makeBasis(v3, v1, v2); b.quaternion.setFromRotationMatrix(mx); b.position.copy(a);
}
function ik(a, t, l1, l2, pole, out) { // Zwischengelenk
  v4.subVectors(t, a); let d = v4.length(); const m = (l1 + l2) * .998; if (d > m) { v4.multiplyScalar(m / d); t.copy(a).add(v4); d = m; } v4.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d || 1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); v5.copy(pole).addScaledVector(v4, -pole.dot(v4)).normalize(); return out.copy(a).addScaledVector(v4, x).addScaledVector(v5, h);
}
const S = Array.from({ length: 12 }, () => new V3());
class Fig {
  constructor(kind, v, o) {
    o = o || {}; const full = kind, fr = /!front/.test(kind); this.wpn = (kind.split('#')[1]) || (GS.CLS[kind.split(/[@!#]/)[0]] || GS.FOE[kind.split(/[@!#]/)[0]] || {}).wpn; kind = kind.split(/[@!#]/)[0]; this.kind = kind; this.big = kind === 'koloss' || kind === 'rott' || kind === 'tobend'; this.sc = this.big ? (kind === 'rott' ? 1.42 : 1.3) : kind === 'brecher' || kind === 'wall' ? 1.06 : 1; this.g = new T3.Group(); this.mat = X.mat({ dk: .5, ds: 2.2, env: .9 });
    v = v || 0; this.hol = fern => this.big ? F.koloss(kind === 'rott', fern, fr) : F.netz(full, v, fern); this.key = this.big ? 'kol' + (kind === 'rott') + (fr ? 'P' : '') : full + '|' + v; this.geoF = this.hol(true); const geo = this.geoF; F.vorrat.push(this); this.bones = Array.from({ length: 14 }, () => { const b = new T3.Bone(); return b; }); this.in = new T3.Group(); this.in.scale.setScalar(this.sc); this.g.add(this.in); this.bones.forEach(b => this.in.add(b));
    this.mesh = new T3.SkinnedMesh(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.skel = new T3.Skeleton(this.bones, this.bones.map((_, i) => new T3.Matrix4().makeTranslation(-OFF[i][0], -OFF[i][1], -OFF[i][2]))); this.mesh.bind(this.skel, new T3.Matrix4()); this.in.add(this.mesh);
    if (o.xray) { const xm = new T3.MeshBasicMaterial({ color: o.xray, opacity: .55, blending: T3.CustomBlending, depthFunc: T3.GreaterDepth, depthWrite: false, fog: false }); this.xr = new T3.SkinnedMesh(geo, xm); this.xr.frustumCulled = false; this.xr.bind(this.skel, new T3.Matrix4()); this.xr.renderOrder = 1; this.xr.layers.set(2); this.mesh.renderOrder = 2; this.in.add(this.xr); }
    this.p = P.idle.slice(); this.t = P.idle.slice(); this.ph = Math.random() * 6; this.run = 0; this.runT = 0; this.rec = 0; this.fl = 0; this.work = 0; this.rate = 9; this.gunVis = kind !== 'pat' && kind !== 'crew'; this.yaw = 0; this.yawT = 0; this.set('idle', true);
  }
  // Nahfassung nur dicht vor der Kamera; gebaut wird sie in ruhigen Momenten im Voraus
  nah(jetzt) { if (jetzt) this.hol(false); const h = F.geo[this.key]; if (!h) return false; this.mesh.geometry = h; return true; }
  fern() { this.mesh.geometry = this.geoF; }
  stufe() { if (this.ghostM) return; const c = X.cam, w = this.g.matrixWorld.elements, d = Math.hypot(c.position.x - w[12], c.position.y - w[13] - 1, c.position.z - w[14]) * Math.tan(c.fov * Math.PI / 360) * 2.75 / (this.big ? 1.5 : 1), R = X.nahR == null ? 9 : X.nahR; if (d < R) this.nah(d < 4 && !F.sparsam); else if (d > R * 1.12) this.fern(); }
  set(n, snap) { this.name = n; this.t = P[n].slice(); if (snap) this.p = this.t.slice(); return this; }
  step(dt) {
    const k = 1 - Math.exp(-this.rate * dt); for (let i = 0; i < N; i++) this.p[i] += (this.t[i] - this.p[i]) * k;
    this.run += (this.runT - this.run) * (1 - Math.exp(-12 * dt)); this.rec *= Math.exp(-11 * dt); this.fl *= Math.exp(-7 * dt); this.ph += dt * (this.run > .3 ? this.spd || 10.5 : 1.7);
    let dy = this.yawT - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * (1 - Math.exp(-11 * dt)); this.g.rotation.y = this.yaw; this.solve(); this.stufe();
  }
  solve() {
    const p = this.p, r = this.run, ph = this.ph, big = this.big, br = Math.sin(ph) * (1 - r), W = this.work; let hy = p[0] + br * .006, hz = p[2], lean = p[3] + br * .012 + this.fl * .25, tw = p[4]; const fL = S[0].set(p[6], p[7] + .085, p[8]), fR = S[1].set(p[9], p[10] + .085, p[11]); let pL = 0, pR = 0;
    if (r > .01) { const f = (a, o, sx) => { const s = Math.sin(a), c = Math.cos(a), z = -s * .4, y = Math.max(0, c) * .3; o.lerp(v1.set(sx * .1, .085 + y, z + .04), r); return (c > 0 ? c * .9 : 0) * r; }; pL = f(ph, fL, -1); pR = f(ph + Math.PI, fR, 1); hy = hy * (1 - r) + r * (.86 + Math.abs(Math.sin(ph)) * .05); lean = lean * (1 - r) + r * (this.name === 'tow' ? .22 : .34); tw = tw * (1 - r) + r * Math.sin(ph) * .16; }
    if (W === 1) lean += Math.sin(ph * 5) * .03; else if (W === 2) { hy += Math.sin(X.time * 11.5) * .025; }
    const H = S[2].set(p[1], hy, hz), b = this.bones, cy = Math.cos(tw), sy = Math.sin(tw); e1.set(lean, tw, p[5]); qT.setFromEuler(e1);
    b[B.hip].position.copy(H); e1.set(lean * (lean < -.8 ? 1 : .3), tw * .3, 0); b[B.hip].quaternion.setFromEuler(e1); const hq = b[B.hip].quaternion;
    const tor = S[3].set(0, .1, 0).applyQuaternion(qT).add(H); b[B.chest].position.copy(tor); b[B.chest].quaternion.copy(qT); const neck = S[4].set(0, .5, .0).applyQuaternion(qT).add(tor); b[B.head].position.copy(neck); e1.set(lean < -.8 ? lean + p[24] : lean * .25 + p[24], tw * .15 + p[25], 0); b[B.head].quaternion.setFromEuler(e1);
    const fwd = v2.set(0, 0, 1);
    for (const [th, sh, ft, F0, sx, pt] of [[B.thL, B.shL, B.ftL, fL, -1, pL], [B.thR, B.shR, B.ftR, fR, 1, pR]]) { const h = S[5].set(sx * DIM.hw * (big ? 1.45 : 1), 0, 0).applyQuaternion(hq).add(H), kn = ik(h, F0, DIM.th, DIM.sh, S[7].set(sx * .18, lean < -.8 ? 1 : .15, 1), S[6]), fw = S[8].set(0, lean < -.8 ? 1 : 0, lean < -.8 ? .2 : 1); seg(b[th], h, kn, fw); seg(b[sh], kn, F0, fw); b[ft].position.copy(F0); e1.set(lean < -.8 ? -1.35 : pt, sx * .14, 0); b[ft].quaternion.setFromEuler(e1); }
    // Arme
    const m = p[17], gb = b[B.gun]; const gp = p[16] - r * .1 + this.rec * .22, gy = p[15]; e1.set(-gp, gy, 0); gb.quaternion.setFromEuler(e1); gb.position.set(p[12], p[13] + (r > .01 ? r * (Math.abs(Math.sin(ph)) * .04 - .02) : 0) + br * .006, p[14] - this.rec * .09); if (big) { gb.position.set(.42, p[13] - .28, .3 - this.rec * .12); } const vis = this.gunVis ? 1 - Math.min(1, m * 1.6) : 0; gb.scale.setScalar(Math.max(.001, vis));
    const w = Math.sin(ph * 5.5) * .035 * (W === 1 ? 1 : 0), cp = W === 2 ? Math.sin(X.time * 11.5) * .03 : 0;
    for (const [ua, fa, sx] of [[B.uaL, B.faL, -1], [B.uaR, B.faR, 1]]) {
      const s = S[9].set(sx * DIM.sw * (big ? 1.7 : 1), .41, 0).applyQuaternion(qT).add(tor), t = S[10]; if (sx > 0) t.set(0, -.06, .0); else t.set(0, -.03, big ? .4 : .32); t.applyQuaternion(gb.quaternion).add(gb.position);
      if (big && sx < 0) t.set(-.5, p[13] - .45, .22 + (r > .1 ? Math.sin(ph) * .2 : 0)); const i = sx < 0 ? 18 : 21; v1.set(p[i] + (sx < 0 ? w : -w), p[i + 1] + cp, p[i + 2] + w * .6); if (r > .01 && m > .5 && !(this.name === 'tow' && sx > 0)) v1.z += Math.sin(ph) * -sx * .22 * r; t.lerp(v1, m);
      const l1 = big ? DIM.ua * 1.15 : DIM.ua, l2 = big ? DIM.fa * 1.25 : DIM.fa, el = ik(s, t, l1, l2, S[7].set(sx * .8, -1, -.35), S[6]); seg(b[ua], s, el, S[8].set(0, 0, 1)); seg(b[fa], el, t, S[8].set(0, .3, 1));
    }
  }
  muzzle(o) { this.g.updateWorldMatrix(true, true); return o.set(0, .02, this.big ? .8 : F.MZ[this.wpn] || .55).applyMatrix4(this.bones[B.gun].matrixWorld); }
  headPos(o) { this.g.updateWorldMatrix(true, true); return o.setFromMatrixPosition(this.bones[B.head].matrixWorld); }
  light(L) { const o = [0, 0, 0], p = this.g.position; X.bakeAt(L, p.x, p.y + 1, p.z, null, 0, 0, o); this.mat.userData.u.uBake.value.setRGB(o[0] * .8, o[1] * .8, o[2] * .8); }
  free() { X.kill(this.g); }
}
F.Fig = Fig; F.vorrat = []; F.leeren = () => { for (const k in F.geo) F.geo[k].dispose(); F.geo = {}; F.vorrat.length = 0; }; // Speicher nach jedem Ortswechsel freigeben
// Eine Nahfassung je Aufruf vorbereiten, ohne dass das Bild stockt
F.bauVor = () => { while (F.vorrat.length) { const f = F.vorrat.shift(); if (!f.g.parent || F.geo[f.key]) continue; f.hol(false); return true; } return false; };

})();
