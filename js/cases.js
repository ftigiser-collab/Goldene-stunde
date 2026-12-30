// Goldene Stunde - Sonderregeln der Akten. Reine Regeln ohne Grafik, eingehängt über E.hook:
// setup, round (nach den Gegnern), turn (neue Runde), exam, load, out, abwurf, result
(function () {
const GS = globalThis.GS, E = GS.E, SP = GS.SP = {}, ev = E.ev, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], H = Math.hypot;
const toast = (B, t) => ev(B, 'toast', { m: t }), ri = (B, n) => Math.floor(B.R() * n);
const wave = (B, at, k, s) => { s = s || B.M.spawn.filter(s => !E.team(B).some(u => E.dist(u, s) < 4))[0] || B.M.spawn[0]; B.waves.push({ at, x: s.x, z: s.z, k }); ev(B, 'warn', { x: s.x, z: s.z, n: k.length }); };
const spare = (B, p, d) => { if (p.aboard || p.st === 'dead') return; if (p.st !== 'ok') return; p.res = Math.max(1, p.res - d); ev(B, 'phit', { p: p.id, d, res: p.res }); };
SP.toast = toast;

// 1 Neun unter Beton: das Deck bricht nach, eine Runde vorher angekündigt
SP.beton = {
  round(B) {
    if (B.haz && B.haz.at <= B.turn) { const h = B.haz; B.haz = null; ev(B, 'hazhit', { x: h.x, z: h.z, T: h.T }); for (const u of [...B.units]) if (u.hp > 0 && u.st !== 'gone' && !u.fly && h.T.some(q => q[0] === u.x && q[1] === u.z)) E.hurt(B, u, 4, null, 'fall'); }
    if (B.turn % 3 === 2 && B.turn < 18) { const T = E.team(B), c = T[ri(B, T.length)]; if (!c) return; let x = c.x + ri(B, 3) - 1, z = c.z + ri(B, 3) - 1; for (const p of B.pats) if (!p.by && !p.aboard && H(p.x - x, p.z - z) < 2.4) { x += x >= p.x ? 2 : -2; z += 2; } const L = []; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const X = x + i, Z = z + j; if (i * i + j * j < 5 && X >= 0 && Z >= 0 && X < B.w && Z < B.h && B.wk[Z * B.w + X]) L.push([X, Z]); } if (L.length) { B.haz = { at: B.turn + 1, x, z, T: L }; ev(B, 'hazwarn', { x, z, T: L }); } }
  }
};

// 2 Beide versichert: der Schütze ist selbst Kunde und wird nach dem Ausschalten zum Patienten
SP.beide = {
  setup(B) { const p = B.pats[0]; let b = null, s = 1e9; for (let k = 0; k < B.w * B.h; k++) { const x = k % B.w, z = k / B.w | 0; if (!E.free(B, x, z) || B.fl[k]) continue; const d = Math.abs(H(x - p.x, z - p.z) - 5); if (d < s) { s = d; b = { x, z }; } } const u = E.addFoe(B, 'tobend', b.x, b.z, false); u.name = 'Lucian Brandt'; u.klient = 1; u.max = u.hp = 14; },
  out(B, t) { if (!t.klient) return; t.st = 'gone'; const p = E.addPat(B, { name: 'Lucian Brandt', age: 38, res: 78, tar: 'standard', inj: ['ueber', 'bein'] }, t.x, t.z, false); p.must = false; p.bon = 1; ev(B, 'turnpat', { id: t.id, p: p.id }); toast(B, 'Brandt liegt. Deckung bestätigt, Tarif Standard. Ab jetzt ist er Patient.'); }
};

// 3 Vier Minuten: Tunnel in Runde 6 und 12
SP.zug = {
  round(B) {
    if (B.turn % 6 === 5) { ev(B, 'warntxt', { m: 'Tunnel in der nächsten Runde' }); toast(B, 'Tunnel voraus! Am Ende der nächsten Runde muss jeder von den Dächern herunter.'); }
    if (B.turn % 6) return; const b = B.bird; ev(B, 'tunnel', { away: !b.landed && !b.gone });
    if (!b.landed && !b.gone) b.gone = 2; for (const u of [...B.units]) if (u.hp > 0 && u.st !== 'gone' && (u.fly || B.fl[u.z * B.w + u.x])) E.hurt(B, u, 4, null, 'fall');
  }
};

// 4 Traumspur: die Police gehört jemand anderem
SP.spur = {
  exam(B, p) { if (B.flag.id) return; B.flag.id = 1; E.ask(B, { h: 'Identität stimmt nicht überein', x: 'Die Karte läuft auf eine Kollegin von ihr. Yuna selbst hat keinen Vertrag. Das Material, das ihr gerade auspackt, gehört damit der Firma. Zwei Frauen vom Club sehen euch an und sagen nichts.', a: [['Ablehnungsvermerk, Abflug', 'So steht es in der Vorschrift. Anfahrt wird berechnet, Straße −12'], ['Weitermachen, ohne Vertrag', 'Keine Bezahlung, kein Bordschütze, kein Abwurf. Straße +14'], ['Übereinstimmung bestätigen', 'Voll bezahlt. Ihr unterschreibt eine falsche Angabe, das kann auffallen']] }, k => {
    if (+k === 0) { B.flag.weg = 1; E.quit(B, 'Einsatz mit Ablehnungsvermerk beendet.'); } else if (+k === 1) { B.flag.ohne = 1; p.tar = null; B.T = { ...B.T, bord: false, abw: 0 }; B.frist = 0; toast(B, 'Vertrag gestrichen. Der Vogel darf noch fliegen, mehr nicht.'); } else { B.flag.falsch = 1; toast(B, 'Identität bestätigt. Das System sagt Danke.'); } }); }
};

// Vier Signale: drei Aufnahmen, ein Mensch. Eine Aufnahme hat keinen Verlauf
SP.signale = {
  setup(B) { const r = ri(B, B.pats.length), J = ['bein', 'pneu', 'opi', 'strom'].sort(() => B.R() - .5); B.pats.forEach((p, i) => { p.unklar = 1; p.name = 'Signal ' + (i + 1); p.age = 0; if (i !== r) { p.fake = 1; p.must = false; p.inj = [{ k: J[i], known: false, fixed: false, left: 0 }]; p.res = 74 + ri(B, 18); } else { p.inj = [{ k: 'bein', known: false, fixed: false, left: 0 }, { k: 'pneu', known: false, fixed: false, left: 0 }]; p.res = 92; } }); },
  turn(B) { if (B.turn === 2) toast(B, 'Vergleicht die Reserve mit der letzten Runde. Eine Aufnahme hat keinen Verlauf.'); },
  exam(B, p) { if (!p.unklar) return; p.name = 'Dwayne Cole'; p.age = 33; for (const q of B.pats) if (!q.fake || q.st === 'dead') q.unklar = 0; toast(B, 'Das ist er. Warm, blass, sehr echt.'); },
  falle(B, p) { p.st = 'dead'; p.unklar = 0; ev(B, 'falle', { p: p.id, x: p.x, z: p.z }); E.knall(B, p.x, p.z, 1.7, 3, null, null); toast(B, 'Ein Lockvogel. Der Monitor war eine Aufnahme.'); wave(B, B.turn, ['posten', 'brecher']); }
};

// Stromsperre: im Dunkeln sieht man sechs Felder weit, alle vier Runden springt der Notstrom an
SP.dunkel = {
  setup(B) { B.dark = 1; },
  turn(B) { const an = B.turn % 4 === 0; if (an) { B.dark = 0; ev(B, 'licht', { on: 1 }); ev(B, 'warntxt', { m: 'Notstrom' }); toast(B, 'Eine Runde lang ist alles hell. Ihr seht jeden, und jeder sieht euch.'); } else if (!B.dark) { B.dark = 1; ev(B, 'licht', { on: 0 }); } if (B.turn % 4 === 3) toast(B, 'Der Notstrom springt nächste Runde an. Sucht Deckung.'); }
};

// Kingfisher 04: Absturz, bezahlt wird nur der Flugschreiber
SP.absturz = {
  setup(B) { const b = B.pats.find(p => p.kind === 'box'); if (b) b.rec = 1; const c = B.pats[0], L = []; for (let z = 2; z < B.h - 2; z++) for (let x = 1; x < B.w - 1; x++) { const d = H(x - c.x, z - c.z); if (d < 1.9 || d > 7) continue; if ([-1, 0, 1].every(k => E.free(B, x, z + k) && !B.fl[(z + k) * B.w + x]) && !B.M.lz.some(l => H(l.x - x, l.z - z) < 4)) L.push([d, x, z]); } for (const [, x, z] of L.sort((p, q) => p[0] - q[0])) { for (const k of [-1, 0, 1]) B.wk[(z + k) * B.w + x] = 0; if (open(B)) { B.wrack = { x, z }; break; } for (const k of [-1, 0, 1]) B.wk[(z + k) * B.w + x] = 1; } },
  turn(B) { if (B.turn === 2 && !B.bird.gone) { B.bird.gone = 6; B.bird.landed = false; ev(B, 'birdgone', { n: 6 }); toast(B, 'Flugabwehr hat uns erfasst. Der Vogel dreht ab und kommt in Runde 8 zurück. Haltet das Wrack.'); } }
};

// 5 Doppelt versichert: Bergungsleute der Konkurrenz
SP.doppelt = {
  setup(B) { const p = B.pats[0], C = E.reach(B, { x: p.x, z: p.z, mob: 4, side: 'foe' }, 40).cost; let b = null, s = 1e9; for (let z = 6; z < 22; z++) for (const x of [0, B.w - 1]) { const k = z * B.w + x; if (!B.wk[k] || B.fl[k] || C[k] > 1e8) continue; if (B.M.lz.some(l => H(l.x - x, l.z - z) < 5)) continue; const d = Math.abs(C[k] - 17); if (d < s) { s = d; b = { x, z }; } } B.exit = b || B.M.spawn[0]; B.M.exit = B.exit; for (let i = 0; i < 2; i++) { const q = i || !E.free(B, B.exit.x, B.exit.z) ? E.near(B, B.exit.x, B.exit.z) : B.exit; if (q) E.addFoe(B, 'dieb', q.x, q.z, true); } },
  turn(B) { const n = B.units.filter(u => u.cls === 'dieb').length, live = B.units.some(u => u.cls === 'dieb' && u.hp > 0); if (B.turn === 2) toast(B, 'Die Bergung von Nightlight ist schon da. Ihr Ausgang ist violett markiert.'); else if (n && !live && n < 6 && !B.waves.some(w => w.at >= B.turn && w.k[0] === 'dieb')) { B.flag.pause = (B.flag.pause || 0) + 1; if (B.flag.pause >= 2) { B.flag.pause = 0; wave(B, B.turn, ['dieb', 'posten'], B.exit); } } }
};

// 6 Widerruf: der Vertragspartner überlegt es sich anders
SP.widerruf = {
  turn(B) { const p = B.pats[0];
    if (B.flag.klar && B.turn > B.flag.klar && !p.aboard && p.tar) { p.tar = null; B.frist = 0; toast(B, 'Die Klärung ist da: Widerruf wirksam. Haldt ist jetzt Privatsache.'); ev(B, 'warntxt', { m: 'Police erloschen' }); }
    if (B.flag.wd || p.st === 'dead' || p.aboard || B.turn < 4) return; B.flag.wd = 1; E.ask(B, { h: 'Widerruf während des Einsatzes', x: 'Die Rechtsabteilung kündigt die Police von Joris Haldt, grobe Pflichtverletzung im Dienst. Er hat die Kugel mit der falschen Schulter abgefangen. Er hört mit. Der Vorstand sitzt vierzig Meter weiter im Wagen und telefoniert.', a: [['Ablegen und abfliegen', 'Anfahrt und Teilleistung werden bezahlt. Rendite +3, Straße −10'], ['Mitnehmen, auf eigene Kosten', 'Keine Bezahlung. Ironclad will ihn behalten und schickt Leute. Straße +10'], ['Um Klärung bitten', 'Drei Runden lang gilt die Police noch. Ist er bis dahin an Bord, zahlt der Vorstand voll']] }, k => {
      if (+k === 0) { B.flag.weg = 1; E.quit(B, 'Patient gelagert und vor Ort belassen. Der städtische Dienst braucht 49 Minuten.'); } else if (+k === 1) { B.flag.ohne = 1; p.tar = null; B.frist = 0; wave(B, B.turn, ['posten', 'brecher']); for (const f of E.foes(B)) E.wake(B, f, false); } else { B.flag.klar = B.turn + 2; B.frist = B.turn + 2; toast(B, 'Klärung angefragt. Bis Ende von Runde ' + (B.turn + 2) + ' muss er an Bord sein.'); } }); }
};

// 7 Löschgas: rückt von Norden vor, Gegner tragen Masken
SP.gas = {
  setup(B) { B.nowave = false; const p = B.pats[0]; B.M.deko = [[2, 0], [-2, 0], [2, 1], [-2, 1], [2, -1], [-2, -1], [3, 0], [-3, 0]].map(([a, b]) => ({ x: p.x + a, z: p.z + b })).filter(q => E.free(B, q.x, q.z)).slice(0, 2); for (const q of B.M.deko) B.wk[q.z * B.w + q.x] = 0; },
  exam(B, p) { if (B.flag.san) return; B.flag.san = 1; E.ask(B, { h: 'Zwei Sanitäter ohne Freigabe', x: 'Sie stehen einen Meter daneben, komplett ausgerüstet, die Hände auf dem Rücken. „Er ist nicht unser Tarif“, sagt einer. Der andere sieht auf seine Schuhe.', a: [['Schriftlich die Haftung übernehmen', 'Sie packen mit an: Befreien geht 3 Schritte schneller. Rendite −5'], ['Dann eben ohne euch', 'Sie sehen weiter zu']] }, k => { if (+k) return; B.flag.haft = 1; const i = p.inj.find(i => i.k === 'klemm'); if (i && !i.fixed) i.left = Math.max(1, i.left - 3); toast(B, 'Der mit den Schuhen kniet sich hin. Dann der andere.'); ev(B, 'helfer', {}); }); },
  round(B) {
    if (B.turn === 5) { ev(B, 'warntxt', { m: 'Löschanlage aktiv' }); toast(B, 'Inertgas ab nächster Runde. Es rückt je Runde drei Felder von Norden vor.'); } if (B.turn < 6) return; B.gas = Math.min(B.h, (B.turn - 5) * 3); ev(B, 'gas', { z: B.gas });
    for (const u of E.team(B)) if (u.z < B.gas) E.hurt(B, u, 2, null, 'gas'); for (const p of B.pats) if (p.z < B.gas) spare(B, p, 14);
  }
};

// 8 Die Police der Mutter: Feuer breitet sich aus, der Vogel löscht
SP.mutter = {
  setup(B) { B.fire = {}; const p = B.pats[0]; const L = []; for (let z = 0; z < 14; z++) for (let x = 0; x < B.w; x++) { const d = H(x - p.x, z - p.z); if (d > 3 && d < 5.2 && E.free(B, x, z) && !B.fl[z * B.w + x]) L.push([x, z]); } for (let i = 0; i < 4 && L.length; i++) burn(B, ...L.splice(ri(B, L.length), 1)[0], true); B.T = { ...B.T, abw: 3 }; B.bird.use.abwurf = 3; },
  round(B) {
    const F = Object.keys(B.fire).map(Number); let n = 0; for (const k of F.sort(() => B.R() - .5)) { if (F.length + n > 46) break; if (B.R() > .55) continue; const [a, b] = D4[ri(B, 4)], x = k % B.w + a, z = (k / B.w | 0) + b; if (x < 0 || z < 0 || x >= B.w || z >= B.h) continue; if (!E.free(B, x, z) || B.fl[z * B.w + x] || B.M.lz.some(l => H(l.x - x, l.z - z) < 2.5) || B.links[z * B.w + x]) continue; if (burn(B, x, z)) n++; }
    const hot = q => D4.some(([a, b]) => B.fire[(q.z + b) * B.w + q.x + a]); for (const u of E.team(B)) if (hot(u) && !B.fl[u.z * B.w + u.x]) E.hurt(B, u, 1, null, 'fire'); for (const p of B.pats) if (!p.aboard && hot(p)) spare(B, p, 7); ev(B, 'fire', {});
  },
  abwurf(B, b, pay) { pay(); const L = Object.keys(B.fire).map(Number).filter(k => H(k % B.w - b.x, (k / B.w | 0) - b.z) <= 4.2); for (const k of L) { delete B.fire[k]; B.wk[k] = 1; } ev(B, 'splash', { x: b.x, z: b.z, n: L.length }); return true; }
};
function burn(B, x, z) { const k = z * B.w + x; if (B.fire[k]) return false; B.fire[k] = 1; B.wk[k] = 0; if (open(B)) return true; delete B.fire[k]; B.wk[k] = 1; return false; }
function open(B) { // Feuer darf niemanden vom Landeplatz abschneiden
  const n = B.w * B.h, seen = new Uint8Array(n), l = B.M.lz[0], q = [(l.z) * B.w + l.x + 1, l.z * B.w + l.x - 1]; q.forEach(k => { seen[k] = 1; }); while (q.length) { const c = q.pop(), x = c % B.w, z = c / B.w | 0; for (const [a, b] of D4) { const X = x + a, Z = z + b, k = Z * B.w + X; if (X < 0 || Z < 0 || X >= B.w || Z >= B.h || seen[k] || !B.wk[k] || B.fl[k] !== B.fl[c]) continue; seen[k] = 1; q.push(k); } for (const k of B.links[c] || []) if (!seen[k] && B.wk[k]) { seen[k] = 1; q.push(k); } }
  const at = q => seen[q.z * B.w + q.x]; return B.pats.every(p => p.aboard || at(p)) && E.team(B).every(u => u.x < 0 || at(u));
}
})();
