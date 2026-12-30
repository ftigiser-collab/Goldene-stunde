// Goldene Stunde - Ton. Waffen, Einschläge, Schritte und Gerät sind echte Aufnahmen (ton/klang.mp3, Quellen in ton/QUELLEN.md).
// Monitortöne und Signale werden erzeugt: Der Ton des Monitors sinkt mit der Sättigung.
(function () {
const GS = globalThis.GS, KL = GS.KLANG || { kal: .1, T: {} };
let c = null, m, welt, film, wf, wg, hall, hs, nb, hg = null, last = 0, buf = null, off = 0, laedt = false; const A = GS.A = { on: true, vit: null };
const zuletzt = {}, wahl = {}, laufend = [];
A.start = function () {
  if (c || !A.on) { if (c && c.state === 'suspended') c.resume(); return; } const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return; try { c = new C({ latencyHint: 'interactive' }); } catch (e) { try { c = new C(); } catch (f) { return; } }
  const cp = c.createDynamicsCompressor(); cp.threshold.value = -13; cp.ratio.value = 5; cp.attack.value = .002; cp.release.value = .16; cp.knee.value = 8; m = c.createGain(); m.gain.value = .85; m.connect(cp); cp.connect(c.destination);
  // Zwei Wege: die Welt lässt sich in Zeitlupe dämpfen, Filmklänge bleiben davon unberührt
  welt = c.createGain(); wf = c.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 20000; wf.Q.value = .4; wg = c.createGain(); welt.connect(wf); wf.connect(wg); wg.connect(m); film = c.createGain(); film.connect(m);
  hs = c.createGain(); hs.gain.value = 1; try { hall = c.createConvolver(); hall.normalize = true; hs.connect(hall); hall.connect(wf); } catch (e) { hall = null; } A.ort(ortN || 'kai');
  nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Triebwerk: zwei tiefe, weiche Töne statt Rauschen, nur zu hören, wenn der Vogel sich bewegt
  hg = c.createGain(); hg.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 210; lp.Q.value = .5; lp.connect(hg); hg.connect(welt); for (const [f, t] of [[58, 'triangle'], [58.7, 'triangle'], [116.4, 'sine']]) { const o = c.createOscillator(); o.type = t; o.frequency.value = f; o.connect(lp); o.start(); }
  lade();
};
function lade() { // Datei holen und dekodieren; bis dahin (und falls es scheitert) springen die erzeugten Töne ein
  if (buf || laedt || !Object.keys(KL.T).length) return; laedt = true; const fertig = b => { const d = b.getChannelData(0), n = Math.min(d.length, Math.round(b.sampleRate * .28)); let k = 0, v = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > v) { v = Math.abs(d[i]); k = i; } off = v > .2 ? k / b.sampleRate - KL.kal : 0; buf = b; A.bereit = true; }, weg = () => { laedt = false; };
  const dek = a => { try { const p = c.decodeAudioData(a, fertig, weg); if (p && p.catch) p.catch(() => { }); } catch (e) { weg(); } };
  if (location.protocol === 'file:') { const x = new XMLHttpRequest(); x.open('GET', 'ton/klang.mp3'); x.responseType = 'arraybuffer'; x.onload = () => x.response ? dek(x.response) : weg(); x.onerror = weg; try { x.send(); } catch (e) { weg(); } } else fetch('ton/klang.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(dek).catch(weg);
}
// Nachhall des Ortes: enge Gasse, Halle, freies Dach. Einzelne harte Echos, dann ein weicher Schweif
let ortN = 'kai'; const ORT = { kai: [1.5, .5, [.09, .19, .33]], markt: [1.1, .7, [.03, .06, .11, .17]], halle: [2.3, .8, [.04, .07, .13]], werk: [1.7, .7, [.05, .1, .21]], zug: [.8, .5, [.02, .05]], dach: [1.4, .32, [.21, .42]] }; let nass = .5;
A.ort = function (n) { ortN = n; if (!c || !hall) return; const [d, w, E] = ORT[n] || ORT.kai, sr = c.sampleRate, N = Math.round(sr * d), b = c.createBuffer(2, N, sr); nass = w; for (let k = 0; k < 2; k++) { const x = b.getChannelData(k); let l = 0; for (let i = 0; i < N; i++) { const t = i / sr, g = 1 - Math.min(.94, .25 + t * .85), r = Math.random() * 2 - 1; l += (r - l) * g; x[i] = l * Math.exp(-t * 5.2 / d) * Math.min(1, t / .02) * .55; } for (const e of E) { const i0 = Math.round((e * (1 + k * .07) + Math.random() * .004) * sr); for (let i = 0; i < sr * .012 && i0 + i < N; i++) x[i0 + i] += (Math.random() * 2 - 1) * .8 * Math.exp(-i / (sr * .003)) * Math.exp(-e * 3.4); } } hall.buffer = b; };
A.mute = function (v) { A.on = !v; if (c) m.gain.setTargetAtTime(v ? 0 : .85, c.currentTime, .04); else if (!v) A.start(); };
// Zeitlupe: k 0 normal, 1 dumpf wie unter Wasser
let fk = 0; A.film = k => { if (Math.abs(k - fk) < .01) return; fk = k; if (!c) return; const t = c.currentTime; wf.frequency.setTargetAtTime(20000 * Math.pow(.024, k), t, k > 0 ? .05 : .12); wg.gain.setTargetAtTime(1 - .45 * k, t, .06); };
// ---------- Aufnahme abspielen. o: p Ort (Vector3), v Lautstärke, r Tonhöhe, at Verzögerung, film am Weltfilter vorbei, h Hallanteil
A.klang = function (n, o) {
  if (!c || !A.on || !buf) return false; const L = KL.T[n]; if (!L) return false; o = o || {}; const t0 = c.currentTime; if (!o.at && zuletzt[n] && t0 - zuletzt[n] < .016) return true; zuletzt[n] = t0; if (laufend.length > 26) { const q = laufend.shift(); try { q.stop(); } catch (e) { } }
  let i = L.length > 1 ? Math.floor(Math.random() * L.length) : 0; if (L.length > 1 && i === wahl[n]) i = (i + 1) % L.length; wahl[n] = i; const [a, d] = L[i], s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = (o.r || 1) * (o.fix ? 1 : .96 + Math.random() * .08); let v = o.v == null ? 1 : o.v, pan = 0, dz = 0;
  if (o.p && GS.X && GS.X.cam) { const C = GS.X.cam, e = C.matrixWorld.elements, x = o.p.x - e[12], y = o.p.y - e[13], z = o.p.z - e[14], D = Math.hypot(x, y, z) || 1; v *= 1 / (1 + Math.pow(D / 30, 1.5)); pan = Math.max(-.8, Math.min(.8, (x * e[0] + y * e[1] + z * e[2]) / D * .9)); dz = D; }
  g.gain.value = v; s.connect(g); let z = g; if (pan && c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = pan; g.connect(q); z = q; } z.connect(o.film ? film : welt); const h = (o.h == null ? HALL[n] || 0 : o.h) * nass; if (h && hall) { const q = c.createGain(); q.gain.value = h * (.7 + Math.min(.6, dz / 40)); z.connect(q); q.connect(hs); }
  const t = t0 + (o.at || 0); s.start(t, Math.max(0, a + off - .002), d + .01); laufend.push(s); s.onended = () => { const k = laufend.indexOf(s); if (k >= 0) laufend.splice(k, 1); }; return true;
};
const HALL = {}; for (const n of 'pistole nadel mercy schrot streu bastion rifle takt curfew skewer mp solder skip buechse dienst niet lang'.split(' ')) HALL[n] = .85; for (const n of 'anvil mute harpune boom knall'.split(' ')) HALL[n] = 1; for (const n of 'hush stachel strom metall beton glas holz panzer quer schildauf waffeweg stampf huelse wand spannG spannS spannP'.split(' ')) HALL[n] = .4; for (const n of 'sturz schritt schrittN schrittM schreiM schreiF seil tuer'.split(' ')) HALL[n] = .22;
const tone = (f, d, v, o) => { if (!c || !A.on) return; o = o || {}; const t = c.currentTime + (o.at || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(g); g.connect(m); s.start(t); s.stop(t + d + .03); };
const noise = (f, d, v, o) => { if (!c || !A.on) return; o = o || {}; const t = c.currentTime + (o.at || 0), s = c.createBufferSource(); s.buffer = nb; const b = c.createBiquadFilter(); b.type = o.t || 'lowpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); b.Q.value = o.q || .7; const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(m); s.start(t, Math.random()); s.stop(t + d + .03); };
// Alte Rufnamen auf Aufnahmen
const AUF = { pistol: 'pistole', smg: 'mp', shotgun: 'schrot', rifle: 'rifle', cannon: 'niet', launcher: 'harpune', zap: 'strom', hit: 'panzer', miss: 'beton', boom: 'boom', down: 'sturz', door: 'tuer', step: 'schritt', ui: 'ui', sel: 'sel', no: 'no', good: 'good', work: 'arbeit', radio: 'funk', smoke: 'nebel', shield: 'schildauf', build: 'bau', jam: 'stoer' };
// Erzeugt: Signale und Monitor, dazu Ersatz, solange die Aufnahmen noch laden
const S = {
  gun() { noise(3000, .16, .5, { to: 260 }); tone(170, .16, .4, { to: 50 }); }, hit() { noise(900, .12, .5, { to: 200 }); tone(110, .12, .35, { to: 50 }); }, boom() { noise(700, .9, .9, { to: 50 }); tone(80, .7, .7, { to: 26 }); }, down() { noise(420, .3, .5, { to: 80, at: .05 }); },
  laser() { tone(1900, .3, .05, { to: 2600 }); tone(1900, .3, .04, { to: 2600, at: .16 }); tone(70, .5, .16, { type: 'triangle' }); }, step() { noise(520, .05, .07, { to: 160 }); }, ui() { tone(1250, .045, .06); }, sel() { tone(740, .06, .07); tone(1110, .07, .05, { at: .04 }); }, no() { tone(190, .14, .12, { type: 'square', to: 130 }); }, alert() { tone(520, .1, .11, { type: 'square' }); tone(780, .16, .11, { type: 'square', at: .1 }); },
  good() { [523, 659, 784].forEach((f, i) => tone(f, .22, .1, { at: i * .07 })); }, bad() { [330, 262, 196].forEach((f, i) => tone(f, .3, .12, { at: i * .12, type: 'triangle' })); }, alarm() { for (let i = 0; i < 3; i++) tone(960, .13, .13, { at: i * .17 }); }, flat() { tone(440, 1.5, .12); }, rosc() { [392, 523, 659, 1046].forEach((f, i) => tone(f, .4, .11, { at: i * .1 })); },
  baby() { for (let i = 0; i < 3; i++) tone(480, .36, .13, { to: 390, type: 'sawtooth', at: .2 + i * .5 }); }, horn() { tone(98, 1.3, .2, { type: 'sawtooth' }); tone(147, 1.3, .12, { type: 'sawtooth' }); }
};
const ERS = { step: 'step', ui: 'ui', sel: 'sel', no: 'no', good: 'good', boom: 'boom', down: 'down' }, WAF = new Set('pistole nadel hush mercy schrot streu anvil bastion rifle takt curfew skewer mp solder mute skip buechse dienst niet lang harpune stachel strom'.split(' '));
const VIB = { ui: 6, sel: 9, no: [14, 40, 14], boom: 70, alarm: [50, 70, 50], flat: 160, rosc: [18, 50, 18, 50, 50], alert: [20, 40, 20], shield: 14, zap: 30, fleisch: 22, panzer: 22, sturz: 40, herz: [10, 150, 10], schlag: [45, 30, 70], schrot: 34, streu: 34, bastion: 34, anvil: 50, skewer: 46, lang: 40, rifle: 22, curfew: 30, pistole: 12, mp: 9, takt: 14 };
A.play = (n, o) => { const k = AUF[n] || n; if (VIB[n] || VIB[k]) GS.UI && GS.UI.buzz && GS.UI.buzz(VIB[n] || VIB[k]); if (A.klang(k, o)) return; if (S[n]) return S[n](); if (KL.T[k] && !buf) { if (WAF.has(k)) S.gun(); else if (ERS[n]) S[ERS[n]](); else if (k === 'fleisch' || k === 'panzer' || k === 'knall') S.hit(); } };
for (const n of ['pointerup', 'touchend', 'click', 'keydown']) globalThis.addEventListener && addEventListener(n, () => { if (c && c.state !== 'running' && A.on) c.resume && c.resume(); }, { capture: true, passive: true });
A.hum = v => { if (c && hg) hg.gain.setTargetAtTime(v * .16, c.currentTime, .3); };
A.amb = () => { }; // bewusst still
A.beat = function (v, now, vol) { // Pulston; v = Monitorwerte
  if (!c || !A.on || !v || !v.hr) return; if (now - last < 60 / v.hr && now >= last) return; last = now; tone(660 * Math.pow(2, (v.spo2 - 98) / 22), .07, .045 * (vol || 1) * (1 - .8 * fk), { type: 'triangle' });
};
})();
