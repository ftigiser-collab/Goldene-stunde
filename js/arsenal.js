// Goldene Stunde - Arsenal: Waffen, Ausrüstung, Fähigkeiten und die Besonderheiten der Gegner
(function () {
const GS = globalThis.GS, near = (a, b, c, k) => d => d <= a ? b : d > c ? -k * (d - c) : 0;

// ---------- Waffen. fx = eigene Regel (engine.js), w = was sie anders macht, tier 0 hat jeder
const W = (cls, tier, name, typ, dmg, crit, range, max, snd, fx, w) => ({ cls, tier, name, typ, dmg, crit, range, max, snd, fx, w });
Object.assign(GS.WPN, {
  pistole:   W('doc', 0, 'Kite 2', 'Schockpistole', [2, 4], 5, near(4, 10, 7, 5), 14, 'pistol', '', 'Leicht, ehrlich, ohne Eigenheiten.'),
  lancet:    W('doc', 1, 'Lancet', 'Nadelpistole', [2, 4], 10, near(4, 8, 11, 4), 17, 'pistol', 'nadel', 'Halbe Deckung zählt nicht. Reicht drei Felder weiter.'),
  hush:      W('doc', 2, 'Hush', 'Betäubungspistole', [2, 3], 5, near(4, 12, 8, 5), 14, 'zap', 'betaeubt', 'Jeder Treffer nimmt dem Ziel 1 AP in seinem nächsten Zug.'),
  mercy:     W('doc', 3, 'Mercy', 'Dosierpistole', [3, 5], 10, near(4, 10, 9, 5), 15, 'pistol', 'puls', 'Jeder Treffer gibt 2 Puls statt 1. Damit bezahlt ihr Extrazüge.'),
  schrot:    W('wall', 0, 'Doorman', 'Schrotwerfer', [4, 6], 10, d => d <= 2 ? 25 : d <= 4 ? 14 : -9 * (d - 4), 10, 'shotgun', '', 'Verheerend aus der Nähe, harmlos ab acht Feldern.'),
  breakwater:W('wall', 1, 'Breakwater', 'Streuwerfer', [4, 6], 5, d => d <= 3 ? 25 : d <= 5 ? 12 : -9 * (d - 5), 10, 'shotgun', 'streu', 'Ein Treffer erwischt auch alle Gegner direkt neben dem Ziel, halber Schaden.'),
  anvil:     W('wall', 2, 'Anvil', 'Rammkanone', [5, 7], 5, d => d <= 3 ? 25 : -11 * (d - 3), 8, 'cannon', 'wirft', 'Wer getroffen wird, fällt um: keine Deckung, 1 AP weniger. Nicht bei Kolossen.'),
  bastion:   W('wall', 3, 'Bastion', 'Schildwerfer', [5, 7], 10, d => d <= 2 ? 25 : d <= 5 ? 14 : -8 * (d - 5), 11, 'shotgun', 'schutz', 'Nach jedem Schuss steht ein Feld vor dir: Bis zu deinem nächsten Zug treffen Gegner dich 20 % schlechter.'),
  karabiner: W('auge', 0, 'Longview', 'Präzisionsbüchse', [4, 6], 15, d => d < 3 ? -18 : 0, 22, 'rifle', '', 'Trifft über die halbe Karte, unhandlich unter drei Feldern.'),
  metronome: W('auge', 1, 'Metronome', 'Taktgewehr', [2, 4], 10, d => d < 3 ? -10 : 0, 20, 'rifle', 'takt', 'Jeder Schuss kostet nur 1 AP, also drei je Zug. Jeder weitere auf dasselbe Ziel: +10 Treffer und 1 Schaden mehr.'),
  curfew:    W('auge', 2, 'Curfew', 'Haltebüchse', [4, 6], 15, d => d < 3 ? -14 : 0, 22, 'rifle', 'haelt', 'Wer den Treffer überlebt, zielt in seinem nächsten Zug mit −35.'),
  skewer:    W('auge', 3, 'Skewer', 'Schienengewehr', [8, 12], 20, d => d < 4 ? -25 : 0, 26, 'cannon', 'schwer', 'Durchschlägt Rüstung und Schirme. Jeder Schuss kostet 2 AP.'),
  mp:        W('lotse', 0, 'Wasp', 'Kurzkarabiner', [3, 4], 5, near(5, 10, 8, 5), 15, 'smg', '', 'Zuverlässig auf mittlere Entfernung.'),
  solder:    W('lotse', 1, 'Solder', 'Lichtbogenwerfer', [3, 4], 5, near(5, 12, 7, 6), 13, 'zap', 'mech', '+4 Schaden gegen Drohnen, Jammer und Anzüge, deren Rüstung zählt nicht.'),
  mute:      W('lotse', 2, 'Mute', 'Signalbrecher', [3, 5], 5, near(5, 10, 9, 5), 16, 'smg', 'stumm', 'Ein Treffer schaltet die Sonderfähigkeit des Ziels zwei Runden lang ab.'),
  skip:      W('lotse', 3, 'Skip', 'Laufkarabiner', [4, 5], 10, near(5, 12, 9, 5), 16, 'smg', 'lauf', 'Der erste Treffer jeder Runde gibt 1 AP zurück. Schießen und trotzdem laufen.'),
  // nur Gegner
  buechse:   { name: 'Pumpenbüchse', dmg: [2, 4], crit: 5, range: near(4, 6, 11, 4), max: 17, snd: 'rifle' },
  stutzen:   { name: 'Kurzer Stutzen', dmg: [3, 5], crit: 10, range: d => d <= 3 ? 20 : -9 * (d - 3), max: 9, snd: 'shotgun' },
  dienst:    { name: 'Dienstpistole', dmg: [2, 3], crit: 5, range: near(4, 6, 8, 5), max: 14, snd: 'pistol' },
  lang:      { name: 'Longshot-Büchse', dmg: [5, 7], crit: 0, range: () => 0, max: 27, snd: 'cannon' }
});
GS.KAUF = [null, { cost: 55, teile: 2, need: 1 }, { cost: 85, teile: 4, need: 3 }, { cost: 125, teile: 6, need: 6 }]; // Bauplan je Stufe, need = erledigte Sonderakten

// ---------- Ausrüstung: ein Platz je Person
GS.GEAR = {
  splitter: { name: 'Splinter', typ: 'Splitterladung', cost: 35, teile: 1, need: 0, ab: 'granate', txt: 'Einmal je Einsatz: 3 Schaden an allen im Umkreis von zwei Feldern, trifft immer, Deckung hilft nicht. Auch eigene Leute.' },
  kit:      { name: 'Patchkit', typ: 'Verbandstasche', cost: 35, teile: 1, need: 0, ab: 'verband', txt: 'Ein Verband für jeden, beim Notarzt zwei zusätzliche.' },
  strobe:   { name: 'Strobe', typ: 'Blendladung', cost: 45, teile: 2, need: 1, ab: 'blitz', txt: 'Einmal je Einsatz: Gegner im Umkreis verlieren 1 AP und zielen mit −35.' },
  grapnel:  { name: 'Grapnel', typ: 'Seilwerfer', cost: 60, teile: 3, need: 2, txt: '+1 Feld je AP, Klettern kostet nichts extra.' },
  gel:      { name: 'Nonewton', typ: 'Stoßgel', cost: 70, teile: 3, need: 4, txt: 'Der erste Treffer in jedem Einsatz macht höchstens 1 Schaden.' },
  linse:    { name: 'Halolens', typ: 'Zielhilfe', cost: 90, teile: 4, need: 6, txt: '+8 Treffer, +10 % kritisch.' }
};

// ---------- Fähigkeiten: Rang 2 und Rang 5 bringen eine neue Aktion, die anderen Ränge verbessern
Object.assign(GS.ABI, {
  inj:     { name: 'Ferninjektor', ap: 1, tgt: 'mate', rng: 8, cd: 3, txt: 'Heilt einen Kollegen in Sicht um 4, bis acht Felder weit.' },
  stuetz:  { name: 'Kreislaufstütze', ap: 1, tgt: 'pat', rng: 8, cd: 4, txt: 'Patient in Sicht: +12 Reserve, und zwei Runden lang verliert er nichts. Von Weitem.' },
  provo:   { name: 'Provokation', ap: 1, tgt: 'self', cd: 3, txt: 'Alle Gegner bis neun Felder schießen im nächsten Zug auf dich, mit −20 Treffer.' },
  heran:   { name: 'Heranziehen', ap: 1, tgt: 'foe', rng: 7, cd: 3, txt: 'Holt einen Gegner aus der Deckung neben dich: 2 Schaden, er liegt am Boden. Nicht bei Kolossen.' },
  marke:   { name: 'Markieren', ap: 1, tgt: 'foe', cd: 2, txt: 'Diese und die nächste Runde trifft das ganze Team das Ziel mit +20 und macht 1 Schaden mehr.' },
  fess:    { name: 'Fußschuss', ap: 1, tgt: 'foe', cd: 2, txt: '2 Schaden, +10 Treffer. Bei einem Treffer kann das Ziel im nächsten Zug nicht laufen.' },
  koeder:  { name: 'Köder', ap: 1, tgt: 'tile', rng: 6, cd: 4, txt: 'Ein Hologramm von dir. Gegner schießen bevorzugt darauf, bis es getroffen wird oder zwei Runden um sind.' },
  hack:    { name: 'Übernahme', ap: 1, tgt: 'foe', rng: 9, cd: 4, txt: 'Drohne oder Anzug in Sicht: schießt im nächsten Zug auf die eigenen Leute.' },
  stunde:  { name: 'Goldene Stunde', ap: 2, tgt: 'self', use: 1, txt: 'Einmal je Einsatz: Alle Patienten +25 Reserve, zwei Runden lang verliert niemand etwas.' },
  alle:    { name: 'Alle auf', ap: 2, tgt: 'self', use: 1, txt: 'Einmal je Einsatz: Kollegen bis acht Felder +4 Leben, Niedergeschossene stehen mit 3 Leben wieder auf.' },
  beben:   { name: 'Erdstoß', ap: 2, tgt: 'self', cd: 4, txt: 'Alle Gegner bis drei Felder fallen um: 3 Schaden, 1 AP weniger, Deckung weg.' },
  salve:   { name: 'Salve', ap: 3, tgt: 'self', cd: 4, txt: 'Je ein Schuss auf bis zu vier sichtbare Gegner, mit −10 Treffer.' },
  sturm:   { name: 'Stromausfall', ap: 2, tgt: 'self', use: 1, txt: 'Einmal je Einsatz, bis neun Felder: alle Gegner 1 AP weniger, Sonderfähigkeiten zwei Runden aus, Maschinen 4 Schaden.' },
  granate: { name: 'Splinter', ap: 1, tgt: 'tile', rng: 8, use: 1, area: 1.9, txt: '3 Schaden an allen im Kreis, trifft immer, Deckung hilft nicht. Auch eigene Leute.' },
  blitz:   { name: 'Strobe', ap: 1, tgt: 'tile', rng: 9, use: 1, area: 2.4, txt: 'Gegner im Kreis verlieren 1 AP und zielen mit −35.' }
});
const N2 = { // Rang 2 und Rang 5
  doc: [[{ id: 'inj', name: 'Ferninjektor', akt: 1, txt: 'Heilt Kollegen aus der Ferne um 4.' }, { id: 'stuetz', name: 'Kreislaufstütze', akt: 1, txt: 'Hält Patienten aus acht Feldern Entfernung stabil.' }], [{ id: 'stunde', name: 'Goldene Stunde', akt: 1, txt: 'Alle Patienten +25 Reserve und zwei Runden Stillstand.' }, { id: 'alle', name: 'Alle auf', akt: 1, txt: 'Das ganze Team heilt und steht wieder.' }]],
  wall: [[{ id: 'provo', name: 'Provokation', akt: 1, txt: 'Zieht das Feuer auf sich, mit −20 Treffer.' }, { id: 'heran', name: 'Heranziehen', akt: 1, txt: 'Reißt Gegner aus der Deckung vor deine Füße.' }], [{ id: 'beben', name: 'Erdstoß', akt: 1, txt: 'Wirft alle Gegner ringsum um.' }, { id: 'letzt', name: 'Letzter Mann', txt: 'Einmal je Einsatz fällst du nicht, sondern bleibst mit 1 Leben stehen.' }]],
  auge: [[{ id: 'marke', name: 'Markieren', akt: 1, txt: 'Ein Ziel, das alle besser treffen.' }, { id: 'fess', name: 'Fußschuss', akt: 1, txt: 'Nagelt Läufer fest.' }], [{ id: 'salve', name: 'Salve', akt: 1, txt: 'Ein Schuss auf jeden, den du siehst.' }, { id: 'geist', name: 'Geisterkugel', txt: 'Ruhiger Schuss ignoriert auch volle Deckung.' }]],
  lotse: [[{ id: 'koeder', name: 'Köder', akt: 1, txt: 'Ein Hologramm, auf das Gegner schießen.' }, { id: 'hack', name: 'Übernahme', akt: 1, txt: 'Drohnen und Anzüge wechseln für einen Zug die Seite.' }], [{ id: 'sturm', name: 'Stromausfall', akt: 1, txt: 'Schaltet alles ringsum ab.' }, { id: 'fern', name: 'Fernsteuerung', txt: 'Der Vogel hat 3 statt 2 AP.' }]]
};
for (const k in N2) GS.PERK[k] = [GS.PERK[k][0], N2[k][0], GS.PERK[k][1], GS.PERK[k][2], N2[k][1]];
GS.RANK = ['Neu an Bord', 'Erfahren', 'Routiniert', 'Leitend', 'Bewährt', 'Legende'];
GS.XP = [0, 55, 160, 330, 560, 850];
GS.offen = r => GS.PERK[r.cls].findIndex((o, i) => r.rank > i && !o.some(q => r.perks.includes(q.id))); // erste freie Wahl oder -1

// ---------- Gegner: neue Rollen und Besonderheiten. txt = was er tut, k = was dagegen hilft
Object.assign(GS.FOE, {
  flicker: { name: 'Patcher', hp: 5, aim: 56, mob: 6, wpn: 'dienst', role: 'medic', cost: 3 },
  scharf:  { name: 'Longshot', hp: 4, aim: 78, mob: 4, wpn: 'lang', role: 'snipe', cost: 4 },
  geist:   { name: 'Ghost', hp: 6, aim: 68, mob: 7, wpn: 'stutzen', role: 'ghost', cost: 4, cloak: true }
});
const NN = { wacht: ['Patcher', 'Longshot', 'Ghost'], schutz: ['Company Medic', 'Overwatch', 'Silent Partner'], nacht: ['Nightlight Medic', 'Nightlight Longshot', 'Nightlight Ghost'], keller: ['Bone Fixer', 'Crow', 'Cutpurse'] };
for (const f in NN) Object.assign(GS.FAC[f].n, { flicker: NN[f][0], scharf: NN[f][1], geist: NN[f][2] });
GS.WAS = { // Kartei: was jeder Typ kann
  posten:   { t: 'Hält Abstand, sucht Deckung, sichert.', k: 'Von der offenen Seite kommen, dort trifft man besser und kritisch.' },
  brecher:  { t: 'Rennt auf euch zu, Stutzen auf kurze Entfernung.', k: 'Sichern, Niederhalten oder Umwerfen, bevor er da ist.' },
  harpune:  { t: 'Schießt den Vogel ab. Fällt der Rumpf auf null, seid ihr drei Runden ohne Licht und Wärmebild.', k: 'Zuerst ausschalten, oder den Vogel verlegen.' },
  stoerer:  { t: 'Stört Implantate: Der Patient bekommt einen Schrittmacherausfall, der Monitor zeigt Unsinn.', k: 'Überlast macht 6 Schaden und legt ihn still.' },
  hornisse: { t: 'Fliegt über Deckung hinweg und sticht aus der Nähe.', k: 'Überlast oder Abwind. Sie hält wenig aus.' },
  koloss:   { t: 'Viel Leben, Rüstung, hält euch nieder.', k: 'Überlast, Durchschlag, mehrere auf einmal.' },
  dieb:     { t: 'Nimmt den Patienten mit und trägt ihn zum violetten Ausgang.', k: 'Wer trägt, läuft langsam. Den Weg abschneiden.' },
  tobend:   { t: 'Arbeitsanzug im Wahn, viel Leben und Rüstung.', k: 'Abstand, Überlast, Nebel.' },
  rott:     { t: 'Schießt zweimal je Zug, hält sehr viel aus.', k: 'Markieren, Durchschlag, Bordschütze. Nie im Freien stehen.' },
  flicker:  { t: 'Holt ausgeschaltete Gegner mit halber Kraft zurück, sonst heilt er.', k: 'Zuerst ausschalten. Oder den Gegner am Boden selbst versorgen: Der bleibt dann liegen.' },
  scharf:   { t: 'Zielt eine Runde lang mit rotem Laser, dann trifft er sehr hart.', k: 'Aus der Linie gehen, Nebel, oder ihn treffen: Jeder Schaden bricht das Zielen ab.' },
  geist:    { t: 'Getarnt, bis er schießt oder auf vier Felder heran ist.', k: 'Der Scheinwerfer des Vogels macht ihn sichtbar. Signalbrecher und Stromausfall nehmen ihm die Tarnung.' }
};
GS.TRAIT = { // Aufwertung ab höherer Stufe, höchstens eine je Typ
  befehl:   { of: 'posten', min: 4, name: 'Squad Leader', kurz: 'Kommando', c: '#ffd23a', t: 'Gegner bis sechs Felder um ihn zielen mit +10.', k: 'Zuerst ausschalten oder weglocken. Signalbrecher bringt ihn zum Schweigen.' },
  wut:      { of: 'brecher', min: 5, name: 'Berserker', kurz: 'Raserei', c: '#ff3b2a', t: 'Überlebt er einen Treffer, hat er im nächsten Zug 3 AP und macht 1 Schaden mehr.', k: 'In einem Zug ausschalten, umwerfen oder festnageln.' },
  zunder:   { of: 'hornisse', min: 5, name: 'Firefly', kurz: 'Sprengkopf', c: '#ff7a24', t: 'Explodiert, wenn sie abstürzt oder euch erreicht: 3 Schaden an allen direkt daneben.', k: 'Von Weitem abschießen, am besten über den eigenen Leuten des Gegners.' },
  haken:    { of: 'harpune', min: 6, name: 'Grappler', kurz: 'Enterhaken', c: '#7dffb0', t: 'Zieht einen von euch bis zu drei Felder aus der Deckung.', k: 'Weiter als zehn Felder weg bleiben, oder Nebel.' },
  schirm:   { of: 'stoerer', min: 6, name: 'Shield Caster', kurz: 'Schirm', c: '#b05cff', t: 'Gegner bis vier Felder um ihn bekommen 2 Schaden weniger je Treffer. Er selbst nicht.', k: 'Ihn selbst treffen. Überlast und Signalbrecher schalten den Schirm ab, die Skewer durchschlägt ihn.' },
  front:    { of: 'koloss', min: 7, name: 'Bulwark', kurz: 'Frontplatte', c: '#c9d2dc', t: 'Vorne 4 Rüstung, seitlich und hinten keine.', k: 'Einer lenkt ihn ab, der andere geht herum. Er dreht sich immer zu dem, auf den er zielt.' }
};
GS.fTxt = (cls, tr) => { const w = GS.WAS[cls] || { t: '', k: '' }, r = tr && GS.TRAIT[tr]; return { t: (r ? r.t + ' ' : '') + w.t, k: r ? r.k : w.k, r }; };
// Beute: Bauplan, der bei Erfolg einer Sonderakte an Bord kommt
GS.BEUTE = { beton: 'grapnel', beide: 'anvil', zug: 'metronome', signale: 'mute', spur: 'hush', doppelt: 'mercy', dunkel: 'curfew', widerruf: 'bastion', gas: 'gel', absturz: 'skewer', mutter: 'skip' };
})();
