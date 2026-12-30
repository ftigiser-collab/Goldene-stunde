// Goldene Stunde - Spieldaten: Klassen, Waffen, Gegner, Verletzungen, Räume, Projekte, Texte
(function () {
const GS = globalThis.GS = globalThis.GS || {};

GS.WPN = {
  pistole:   { name: 'Schockpistole',  dmg: [2, 4], crit: 5,  range: d => d <= 4 ? 10 : d > 7 ? -5 * (d - 7) : 0, max: 14, snd: 'pistol' },
  schrot:    { name: 'Schrotwerfer',   dmg: [4, 6], crit: 10, range: d => d <= 2 ? 25 : d <= 4 ? 14 : -9 * (d - 4), max: 10, snd: 'shotgun' },
  karabiner: { name: 'Präzisionsbüchse', dmg: [4, 6], crit: 15, range: d => d < 3 ? -18 : 0, max: 22, snd: 'rifle' },
  mp:        { name: 'Kurzkarabiner',  dmg: [3, 4], crit: 5,  range: d => d <= 5 ? 10 : d > 8 ? -5 * (d - 8) : 0, max: 15, snd: 'smg' },
  buechse:   { name: 'Pumpenbüchse',   dmg: [2, 4], crit: 5,  range: d => d <= 4 ? 6 : d > 11 ? -4 * (d - 11) : 0, max: 17, snd: 'rifle' },
  stutzen:   { name: 'Kurzer Stutzen', dmg: [3, 5], crit: 10, range: d => d <= 3 ? 20 : -9 * (d - 3), max: 9, snd: 'shotgun' },
  harpune:   { name: 'Harpunenwerfer', dmg: [3, 5], crit: 0,  range: d => d < 4 ? -20 : 0, max: 24, snd: 'launcher' },
  stachel:   { name: 'Schweißlanze',   dmg: [2, 3], crit: 0,  range: d => 20, max: 2.3, snd: 'zap' },
  niet:      { name: 'Nietenkanone',   dmg: [3, 5], crit: 5,  range: d => d <= 6 ? 8 : d > 10 ? -4 * (d - 10) : 0, max: 16, snd: 'cannon' }
};

GS.CLS = {
  doc:   { name: 'Notarzt', hp: 7, aim: 64, mob: 4, wpn: 'pistole', does: 'Diagnose und alle Eingriffe. Holt auch niedergeschossene Kollegen zurück.', ab: ['verband', 'stim'] },
  wall:  { name: 'Schildträger', hp: 10, aim: 68, mob: 4, wpn: 'schrot', does: 'Stellt Deckung auf, rammt Gegner um und trägt Patienten ohne Tempoverlust.', ab: ['schild', 'ramme'] },
  auge:  { name: 'Schütze', hp: 7, aim: 76, mob: 4, wpn: 'karabiner', does: 'Hält Gegner auf Distanz nieder und trifft aus der Ferne.', ab: ['praez', 'nieder'] },
  lotse: { name: 'Techniker', hp: 7, aim: 68, mob: 5, wpn: 'mp', does: 'Nebel, Überlast gegen Drohnen und Anzüge, befreit Eingeklemmte doppelt so schnell.', ab: ['nebel', 'last'] }
};

GS.ABI = {
  schuss:  { name: 'Schuss', ap: 1, tgt: 'foe', txt: 'Erster Schuss 1 AP, jeder weitere im selben Zug 2 AP.' },
  sichern: { name: 'Sichern', ap: 1, tgt: 'self', txt: 'Verbraucht alle AP. Je AP ein Schuss auf Gegner, die sich im Blickfeld bewegen (höchstens zwei).' },
  verband: { name: 'Verband', ap: 1, tgt: 'mate', rng: 1.6, use: 3, txt: 'Heilt dich oder einen Kollegen daneben um 4.' },
  stim:    { name: 'Antreiber', ap: 1, tgt: 'mate', rng: 6, cd: 3, txt: 'Ein Kollege in Sicht bekommt 1 AP zusätzlich und schüttelt Niederhalten ab.' },
  schild:  { name: 'Schildwand', ap: 1, tgt: 'tile', rng: 1.6, cd: 4, txt: 'Stellt auf ein Nachbarfeld volle Deckung für drei Runden.' },
  ramme:   { name: 'Rammstoß', ap: 1, tgt: 'foe', rng: 5, cd: 2, txt: 'Sprintet zum Gegner, 3 bis 5 Schaden, wirft ihn um. Trifft immer.' },
  praez:   { name: 'Ruhiger Schuss', ap: 2, tgt: 'foe', cd: 2, txt: '+20 Treffer, +2 Schaden, ignoriert halbe Deckung.' },
  nieder:  { name: 'Niederhalten', ap: 2, tgt: 'foe', cd: 1, txt: 'Der Gegner zielt mit -35 und bekommt einen Schuss ab, sobald er sich bewegt.' },
  nebel:   { name: 'Nebeltopf', ap: 1, tgt: 'tile', rng: 9, use: 2, area: 2.3, txt: 'Dichter Nebel für zwei Runden: -30 auf alle Schüsse hinein und hinaus.' },
  last:    { name: 'Überlast', ap: 1, tgt: 'foe', rng: 9, cd: 3, txt: '2 Schaden und -1 AP. Drohnen, Jammer und Anzüge: 6 Schaden und Aussetzer. Trifft immer.' },
  helfen:  { name: 'Aufrichten', ap: 2, tgt: 'down', rng: 1.6, txt: 'Notarzt: Kollege steht mit halber Kraft wieder auf (2 AP). Andere: stabilisieren (1 AP).' },
  gegner:  { name: 'Gegner versorgen', ap: 1, tgt: 'foedown', rng: 1.6, txt: 'Nicht abrechnungsfähig. +2 Puls, und auf der Straße spricht es sich herum.' },
  // Fluggerät
  start:   { name: 'Abheben', ap: 1, tgt: 'self', txt: 'Steigt auf und unterstützt aus der Luft: Licht, Bordschütze, Abwind.' },
  bord:    { name: 'Bordschütze', ap: 1, tgt: 'foe', cd: 2, txt: 'Schuss aus der offenen Seitentür. Steiler Winkel, Deckung hilft dagegen kaum.' },
  schweb:  { name: 'Verlegen', ap: 1, tgt: 'air', txt: 'Fliegt an eine andere Stelle. Der Suchscheinwerfer wandert mit.' },
  abwind:  { name: 'Abwind', ap: 1, tgt: 'self', cd: 3, txt: 'Tief drücken: Gegner im Lichtkegel fallen um, verlieren Deckung und 1 AP. Nebel verweht.' },
  abwurf:  { name: 'Abwurf', ap: 1, tgt: 'self', use: 1, txt: 'Versorgungskiste: +2 Blutkonserven, Verbände und Nebel aufgefüllt.' },
  landen:  { name: 'Landen', ap: 2, tgt: 'lz', txt: 'Setzt in der Laser-Landezone auf. Der Rumpf ist volle Deckung, und ihr könnt einladen.' },
  winde:   { name: 'Winde', ap: 2, tgt: 'self', txt: 'Zieht einen versorgten Patienten unter dem Lichtkegel direkt hoch.' }
};

GS.PULS = {
  antrieb: { name: 'Antreiben', cost: 3, txt: 'Gewählte Einheit: +1 AP' },
  ziel:    { name: 'Durchatmen', cost: 2, txt: 'Nächster Schuss der Einheit: +25 Treffer' },
  halten:  { name: 'Bleib bei mir', cost: 4, txt: 'Patienten verlieren diese Runde keine Reserve' }
};

GS.FOE = {
  posten:  { name: 'Warden', hp: 5, aim: 62, mob: 5, wpn: 'buechse', role: 'line', cost: 2 },
  brecher: { name: 'Breaker', hp: 7, aim: 64, mob: 6, wpn: 'stutzen', role: 'rush', cost: 3 },
  harpune: { name: 'Harpooner', hp: 5, aim: 64, mob: 4, wpn: 'harpune', role: 'aa', cost: 3 },
  stoerer: { name: 'Jammer', hp: 4, aim: 55, mob: 5, wpn: 'pistole', role: 'jam', cost: 3 },
  hornisse:{ name: 'Hornet', hp: 3, aim: 65, mob: 8, wpn: 'stachel', role: 'fly', cost: 2, fly: true, mech: true, def: 10 },
  koloss:  { name: 'Colossus', hp: 13, aim: 62, mob: 4, wpn: 'niet', role: 'heavy', cost: 6, mech: true, arm: 1, big: true },
  dieb:    { name: 'Retriever', hp: 7, aim: 55, mob: 5, wpn: 'pistole', role: 'thief', cost: 4 },
  klient:  { name: 'Client', hp: 9, aim: 66, mob: 6, wpn: 'stutzen', role: 'rush', cost: 6 },
  tobend:  { name: 'Loadframe Client', hp: 16, aim: 64, mob: 5, wpn: 'niet', role: 'heavy', cost: 9, mech: true, arm: 1, big: true },
  rott:    { name: 'Captain Rott', hp: 24, aim: 70, mob: 4, wpn: 'niet', role: 'heavy', cost: 12, mech: true, arm: 1, big: true, boss: true }
};

// Tarife der Kingfisher Assurance. Je höher der Beitrag, desto besser der Schutz: Plätze, Konserven, Luftunterstützung, Frist
GS.SET = { q: 'auto', kam: 2, blut: true, fast: false, snd: true, vib: true, auto: true, ask: true }; // Einstellungen der Spielerin oder des Spielers
GS.TAR = {
  standard: { name: 'Standard', col: '#22c7d8', seats: 4, blood: 2, bord: true, abw: 1, puls: 0, frist: 14, pay: 85, w: 2, txt: 'Volles Team, zwei Konserven, ein Abwurf. An Bord binnen 14 Runden. Munition und jede Maßnahme zahlt der Kunde extra.' },
  gold:     { name: 'Gold', col: '#ffc83a', seats: 4, blood: 3, bord: true, abw: 1, puls: 2, frist: 12, pay: 150, w: 3, txt: 'Volles Team, drei Konserven, ein Abwurf, 2 Puls zum Start. An Bord binnen 12 Runden. Munition ist eingeschlossen.' },
  platinum: { name: 'Platinum', col: '#dbe4ff', seats: 4, blood: 5, bord: true, abw: 2, puls: 4, frist: 10, pay: 240, w: 5, txt: 'Alles, was fliegt. Fünf Konserven, zwei Abwürfe, 4 Puls zum Start. An Bord binnen 10 Runden, sonst wird es teuer.' }
};
GS.FAC = {
  wacht:  { name: 'Tidewatch', n: {} },
  schutz: { name: 'Ironclad Security', n: { posten: 'Ironclad Guard', brecher: 'Ironclad Ram', harpune: 'Flak Gunner', stoerer: 'Signal Tech', hornisse: 'Watch Drone', koloss: 'Gatekeeper' } },
  nacht:  { name: 'Nightlight Medical', n: { posten: 'Nightlight Escort', brecher: 'Nightlight Striker', harpune: 'Nightlight Harpooner', stoerer: 'Nightlight Jammer', hornisse: 'Nightlight Drone', dieb: 'Nightlight Retriever' } },
  keller: { name: 'Undertow', n: { posten: 'Debtor', brecher: 'Collector', harpune: 'Rooftop Gunner', stoerer: 'Wirepuller', hornisse: 'Tinker Drone', koloss: 'Chromejack' } }
};

// Verletzungen: decay = Reserveverlust je Runde, sign = was man sieht, vit = Wirkung auf den Monitor
GS.INJ = {
  bein:   { name: 'Arterielle Blutung, Oberschenkel', sign: 'Hosenbein durchtränkt, die Lache wächst', decay: 9, fix: 'tq', bleed: true, vit: { hr: 34, sys: -34 } },
  pneu:   { name: 'Spannungspneumothorax', sign: 'Rechts kein Atemgeräusch, Halsvenen gestaut', decay: 9, fix: 'punktion', vit: { hr: 28, sys: -26, spo2: -13, rr: 14 } },
  luft:   { name: 'Verlegter Atemweg', sign: 'Gurgelnde Atmung, reagiert nicht', decay: 11, fix: 'atemweg', vit: { hr: 14, spo2: -20, rr: -8, gcs: -7 } },
  becken: { name: 'Instabiles Becken', sign: 'Beine ungleich lang, Beckenschmerz, blass', decay: 5, fix: 'schlinge', bleed: true, vit: { hr: 18, sys: -20 } },
  opi:    { name: 'Opioidintoxikation', sign: 'Stecknadelkopfpupillen, atmet kaum', decay: 7, fix: 'naloxon', vit: { hr: -24, spo2: -14, rr: -13, gcs: -8 } },
  strom:  { name: 'Stromunfall mit Rhythmusstörung', sign: 'Strommarke an der Hand, Puls rast', decay: 7, fix: 'kardio', vf: true, vit: { hr: 82, sys: -22 } },
  kalt:   { name: 'Unterkühlung', sign: 'Nass, zittert nicht mehr, 31 °C', decay: 3, fix: 'waerme', vit: { hr: -26, rr: -5, gcs: -2 } },
  stoer:  { name: 'Gestörter Schrittmacher', sign: 'Spikes ohne Antwort auf dem Monitor', decay: 8, fix: 'pacing', vf: true, vit: { hr: -48, sys: -24 } },
  schock: { name: 'Hämorrhagischer Schock', sign: 'Kaltschweißig, Rekap 4 Sekunden, blutet nicht mehr', decay: 4, fix: 'blut', vit: { hr: 26, sys: -22 } },
  klemm:  { name: 'Eingeklemmt', sign: 'Bein eingeklemmt, das Gewicht liegt voll auf', decay: 1, fix: 'befreien', work: 6, hold: true, vit: { hr: 10 } },
  crush:  { name: 'Drohendes Crush-Syndrom', sign: 'Seit Stunden unter Druck, spitze T-Wellen', decay: 2, fix: 'calcium', vit: { hr: -6 } },
  rauch:  { name: 'Rauchgasvergiftung', sign: 'Ruß an den Nasenlöchern, heiser, Kopfschmerz', decay: 6, fix: 'sauer', vit: { hr: 22, rr: 12, gcs: -3 } },
  brand:  { name: 'Verbrennung, zweitgradig', sign: 'Blasen an beiden Unterarmen, zittert', decay: 3, fix: 'kuehl', vit: { hr: 20, rr: 5 } },
  spur:   { name: 'Verbrannte Schnittstelle', sign: 'Krampft, Brandspur hinter dem Ohr, die Aufnahme läuft noch', decay: 8, fix: 'trennen', vit: { hr: 46, sys: 26, spo2: -9, gcs: -8 } },
  ueber:  { name: 'Implantatpsychose', sign: 'Redet mit Leuten, die nicht da sind, 41 °C', decay: 6, fix: 'sedier', vit: { hr: 58, sys: 24, rr: 10, gcs: -4 } },
  geburt: { name: 'Geburt läuft', sign: 'Presswehen alle zwei Minuten, Beckenendlage', decay: 2, fix: 'geburt', work: 7, hold: true, vit: { hr: 24, rr: 8 } }
};
GS.TRT = {
  tq:       { name: 'Tourniquet', ap: 1, any: true },
  schlinge: { name: 'Beckenschlinge', ap: 1, any: true },
  waerme:   { name: 'Wärmeerhalt', ap: 1, any: true },
  punktion: { name: 'Entlastungspunktion', ap: 1 },
  atemweg:  { name: 'Atemweg sichern', ap: 2 },
  naloxon:  { name: 'Naloxon', ap: 1 },
  kardio:   { name: 'Kardioversion', ap: 1 },
  pacing:   { name: 'Externer Schrittmacher', ap: 1 },
  calcium:  { name: 'Calcium und Volumen', ap: 1 },
  blut:     { name: 'Blutkonserve', ap: 1 },
  befreien: { name: 'Befreien', ap: 1, any: true, work: true },
  geburt:   { name: 'Geburt begleiten', ap: 1, any: true, work: true },
  sauer:    { name: 'Sauerstoff', ap: 1, any: true },
  kuehl:    { name: 'Kühlen, Schmerzmittel', ap: 1, any: true },
  trennen:  { name: 'Aufnahme trennen', ap: 2 },
  sedier:   { name: 'Sedieren', ap: 1 },
  hdm:      { name: 'Herzdruckmassage', ap: 1, any: true },
  schock:   { name: 'Defibrillation', ap: 1 },
  adrenalin:{ name: 'Adrenalin', ap: 1 }
};

GS.PERK = {
  doc: [
    [{ id: 'ruhig', name: 'Ruhige Hand', txt: 'Atemweg sichern kostet 1 AP.' }, { id: 'feld', name: 'Feldverband', txt: 'Verbände heilen 6 statt 4, zwei mehr dabei.' }],
    [{ id: 'blick', name: 'Klinischer Blick', txt: 'Untersuchen kostet nichts und zeigt alles.' }, { id: 'hart', name: 'Wetterfest', txt: '+2 Leben, Gegner treffen dich 10 % schlechter.' }],
    [{ id: 'lead', name: 'Teamführung', txt: 'Antreiber gibt 2 AP.' }, { id: 'rosc', name: 'Zurück ins Leben', txt: '+25 % auf jede Reanimation, jeder Eingriff bringt 4 Reserve.' }]
  ],
  wall: [
    [{ id: 'breit', name: 'Breites Kreuz', txt: '+3 Leben.' }, { id: 'doppel', name: 'Ersatzplatte', txt: 'Schildwand alle zwei statt vier Runden.' }],
    [{ id: 'vorw', name: 'Anlauf', txt: 'Rammstoß macht +2 Schaden und kostet nichts, wenn er ausschaltet.' }, { id: 'fels', name: 'Fels', txt: '1 Rüstung.' }],
    [{ id: 'bollwerk', name: 'Bollwerk', txt: 'Kollegen direkt neben dir werden 15 % schlechter getroffen.' }, { id: 'wucht', name: 'Wucht', txt: '+2 Schaden bis vier Felder.' }]
  ],
  auge: [
    [{ id: 'geduld', name: 'Geduld', txt: 'Sichern ohne Abzug und mit einem Schuss mehr.' }, { id: 'flink', name: 'Stellungs\u00ADwechsel', txt: '+1 Feld je AP.' }],
    [{ id: 'durch', name: 'Durchschlag', txt: 'Ignoriert Rüstung, +1 Schaden.' }, { id: 'kalt', name: 'Langer Atem', txt: '+10 Treffer.' }],
    [{ id: 'serie', name: 'Serie', txt: 'Wer ausschaltet, bekommt einmal je Runde 1 AP zurück.' }, { id: 'dauer', name: 'Dauerfeuer', txt: 'Niederhalten kostet 1 AP.' }]
  ],
  lotse: [
    [{ id: 'rauch', name: 'Nebelbank', txt: 'Zwei Nebeltöpfe mehr.' }, { id: 'boost', name: 'Kurzschluss', txt: 'Überlast macht +2 Schaden und lädt eine Runde schneller.' }],
    [{ id: 'rep', name: 'Bordtechnik', txt: 'Der Vogel hat +4 Rumpf und flickt sich jede Runde um 1.' }, { id: 'seil', name: 'Seiltechnik', txt: 'Klettern kostet nichts extra, +2 Leben.' }],
    [{ id: 'kette', name: 'Kettenblitz', txt: 'Überlast springt auf alle Gegner im Umkreis von zwei Feldern.' }, { id: 'funk', name: 'Funkdisziplin', txt: 'Jede Runde +1 Puls.' }]
  ]
};
GS.RANK = ['Neu an Bord', 'Erfahren', 'Routiniert', 'Leitend'];
GS.XP = [0, 60, 160, 320];

// ---------- Basis
GS.ROOM = {
  leit:   { name: 'Disposition', cost: 0, days: 0, up: 90, txt: 'Erst prüft das System die Deckung, dann den Puls.', l1: 'Zwei Anforderungen je Schicht.', l2: 'Drei Anforderungen, Meldebild vorab, abgelehnte Kunden schaden nur halb.' },
  revier: { name: 'Krankenrevier', cost: 0, days: 0, up: 80, txt: 'Verletzte Kollegen werden hier wieder dienstfähig.', l1: '1 Leben je Tag.', l2: '3 Leben je Tag.' },
  werk:   { name: 'Werkstatt', cost: 70, days: 1, up: 0, txt: 'Waffen, Ausrüstung, Schutzwesten. Was an der Wand hängt, könnt ihr mitnehmen: eine Spalte je Rolle, nach unten wird es besser.', l1: 'Schaltet Waffenbau und Werkstattprojekte frei.' },
  labor:  { name: 'Labor', cost: 70, days: 1, up: 0, txt: 'Medikamente und Geräte für den Einsatz.', l1: 'Schaltet Medizinprojekte frei.' },
  hangar: { name: 'Hangar', cost: 80, days: 1, up: 0, txt: 'Hier wird am Vogel geschraubt.', l1: 'Schaltet Umbauten am Vogel frei.' },
  depot:  { name: 'Blutdepot', cost: 60, days: 1, up: 70, txt: 'Null negativ, gekühlt, seefest verzurrt, einzeln inventarisiert.', l1: '+1 Blutkonserve je Einsatz.', l2: '+3 Blutkonserven je Einsatz.' },
  sim:    { name: 'Simulationsraum', cost: 90, days: 2, up: 80, txt: 'Reanimation, Seilabstieg, Funkdisziplin.', l1: 'Alle an Bord lernen je Tag 6 EP.', l2: 'Alle an Bord lernen je Tag 14 EP.' },
  messe:  { name: 'Messe', cost: 50, days: 1, up: 60, txt: 'Kaffee, der den Löffel hält.', l1: 'Einsätze starten mit 2 Puls.', l2: 'Einsätze starten mit 4 Puls.' },
  inkasso:{ name: 'Inkasso', cost: 60, days: 1, up: 0, txt: 'Freundliche Stimmen, sehr dicke Mappen.', l1: 'Jede Rechnung bringt 20 % mehr. Straße: 2 weniger je Einsatz.' },
  hinter: { name: 'Hintertür', cost: 40, days: 1, up: 0, txt: 'Offiziell ein Wäscheraum. Nachts brennt hier Licht.', l1: 'Jeden Tag Straße +3 und 6 EP für alle, Rendite 1 weniger. Einsätze ohne Vertrag kosten nichts.' },
  kojen:  { name: 'Kojen', cost: 50, days: 1, up: 0, txt: 'Mehr Betten, mehr Leute.', l1: 'Platz für zehn statt sechs Leute, Anwerben kostet die Hälfte.' }
};
GS.PROJ = {
  weste1:{ room: 'werk', name: 'Keramikwesten', cost: 60, teile: 2, txt: 'Alle: +2 Leben' },
  munition:{ room: 'werk', name: 'Doppel\u00ADkondensator', cost: 80, teile: 4, txt: 'Alle Waffen: +1 Schaden' },
  optik: { room: 'werk', name: 'Regenoptik', cost: 70, teile: 3, txt: 'Alle: +7 Treffer' },
  weste2:{ room: 'werk', name: 'Verbundplatten', cost: 120, teile: 7, need: 'weste1', txt: 'Alle: 1 Rüstung' },
  sono:  { room: 'labor', name: 'Taschen\u00ADsonografie', cost: 50, teile: 2, txt: 'Untersuchen zeigt alle Befunde auf einmal' },
  txa:   { room: 'labor', name: 'Tranexamsäure', cost: 60, teile: 2, txt: 'Blutungen kosten nur halb so viel Reserve' },
  video: { room: 'labor', name: 'Video\u00ADlaryngoskop', cost: 60, teile: 3, txt: 'Atemweg sichern kostet 1 AP' },
  voll:  { room: 'labor', name: 'Vollblut', cost: 80, teile: 3, txt: 'Eine Konserve bringt 38 statt 25 Reserve' },
  mrh:   { room: 'labor', name: 'Reanimations\u00ADhilfe', cost: 90, teile: 5, txt: 'Einmal angelegt, drückt sie von selbst weiter' },
  rumpf: { room: 'hangar', name: 'Verstärkter Rumpf', cost: 70, teile: 3, txt: 'Der Vogel hält 6 mehr aus' },
  licht: { room: 'hangar', name: 'Xenon\u00ADscheinwerfer', cost: 60, teile: 2, txt: 'Größerer Lichtkegel, +25 statt +15 Treffer' },
  winde: { room: 'hangar', name: 'Rettungswinde', cost: 110, teile: 5, txt: 'Patienten ohne Landung hochziehen' },
  kiste: { room: 'hangar', name: 'Zweite Abwurfkiste', cost: 50, teile: 2, txt: 'Zwei Abwürfe je Einsatz' }
};
GS.KPI = { rend: { name: 'Rendite' }, kund: { name: 'Kunden' }, str: { name: 'Straße' } };
GS.VEN = { kai: { name: 'Pier 9' }, werk: { name: 'Floodgate 3' }, markt: { name: 'Lantern Market' }, dach: { name: 'Skygarden' }, zug: { name: 'Freight 4711' }, halle: { name: 'Cold Vault' } };

GS.FIRST = {
  f: ['Mara', 'Jade', 'Thea', 'Nova', 'Iris', 'Amara', 'Skye', 'Lin', 'Rose', 'Kate', 'Dylan', 'Wren'],
  m: ['Jonah', 'Miles', 'Casper', 'Tariq', 'Hank', 'Oscar', 'Bao', 'Levi', 'Emeka', 'Reuben', 'Stellan', 'Pete']
};
GS.LAST = ['Ackerman', 'Osei', 'Crane', 'Yilmaz', 'Voss', 'Lindqvist', 'Mercer', 'Halloran', 'Nguyen', 'Summerfield', 'Dragan', 'Peters', 'Bassi', 'Walters', 'Cole', 'Ryder', 'Adeyemi', 'Thorne'];
GS.NICK = ['Puddle', 'Morse', 'Compass', 'Suture', 'Anchor', 'Spark', 'Halo', 'Rook', 'Sluice', 'Radar', 'Pebble', 'Gale', 'Tide', 'Static', 'Echo', 'Rivet', 'Moth', 'Gauze', 'Cinder', 'Pike'];
GS.PNAME = ['Mr. Overton', 'Ms. Celik', 'Mr. Deitz', 'Ms. Mensah', 'Mr. Rosen', 'Ms. Tran', 'Mr. Falk', 'Ms. Whitlock', 'Mr. Sorrow', 'Ms. Bajrami', 'Mr. Ingram', 'Ms. Lennox', 'Mr. Calloway', 'Ms. Orton'];

// Alltag: kurze Einsätze zwischen den Sonderakten. l = [Ort, Meldung, Nachsatz, Tarif, Befunde]
GS.CALL = {
  prim: { name: 'Notfall', pay: 1, teile: 2, l: [
    ['kai', 'Kranführer, Absturz zwischen die Container. Deckung bestätigt in elf Sekunden, Puls seit neun nicht mehr sicher tastbar.', 'Er will wissen, wer jetzt den Kran abschaltet. Niemand hat daran gedacht.', 'standard', ['bein']],
    ['markt', 'Betreiber einer Hinterhofpraxis, Herzrasen, allein im Raum. Ein Patient ohne Termin drückt seit dreizehn Minuten.', 'Der Patient ohne Termin hatte es bei ihm gelernt. Er räumt noch auf, bevor er geht.', 'standard', ['strom']],
    ['dach', 'Zusammenbruch auf der Dachterrasse. Die Gäste haben den Platz freigemacht und filmen.', 'Das Video hat bis zum Morgen zwei Millionen Aufrufe. Die Gastgeberin steht nicht im Bild.', 'platinum', ['opi']],
    ['werk', 'Schweißer, Sturz vom Kessel. Der Arbeitgeber fragt zuerst, ob der Mann im Dienst war.', 'Er war seit vier Minuten im Feierabend. Der Arbeitgeber ist erleichtert.', 'standard', ['becken']],
    ['dach', 'Unsere eigene Abrechnungsstelle, dritter Stock. Bestätigungszeit vier Sekunden, Hausrekord.', 'Die Kollegen wussten, welches Feld man zuerst ausfüllt. Alle anderen wissen es nicht.', 'platinum', ['luft']],
    ['markt', 'Kurierfahrerin, angeschossen. Beitrag heute früh überwiesen, um 07:58.', 'Um 08:00 wäre die Karte gesperrt worden. Sie lacht, bis es wehtut.', 'standard', ['bein', 'pneu']],
    ['markt', 'Mann im Treppenhaus, dritter Stock. Gestern Nacht lag Besseres an, jetzt seid ihr dran.', 'Seine Nachbarin hat ihn zugedeckt und danebengesessen. Zwölf Stunden, auf der Stufe.', 'standard', ['kalt', 'bein']],
    ['kai', 'Taucher, bewusstlos aus dem Becken gezogen. Die Versicherung fragt, ob das Wasser privat war.', 'Es war öffentlich. Das macht ihn billiger.', 'standard', ['kalt', 'luft']],
    ['dach', 'Herr im Bademantel, Atemnot, sehr verärgert über die Wartezeit von drei Minuten.', 'Er bewertet den Einsatz mit zwei Sternen. Die Landung sei laut gewesen.', 'platinum', ['pneu']],
    ['werk', 'Pumpenwärterin, Stromschlag. Sie hat selbst angerufen und dabei weitergearbeitet.', 'Die Pumpe lief die ganze Zeit. Sonst stünde jetzt die Straße unter Wasser.', 'standard', ['strom']],
    ['kai', 'Hafenarbeiter, Schichtende seit neun Stunden. Gefunden hat ihn der Mann, der seinen Spind übernehmen soll.', 'Der andere hat den Spind nicht angerührt. Er gibt euch die Jacke mit.', 'standard', ['opi', 'kalt']] ] },
  manv: { name: 'Mehrere Verletzte', pay: 1.15, teile: 3, l: [
    ['markt', 'Explosion an einer Garküche. Drei Verletzte, nicht alle mit Vertrag. Das System sortiert schon einmal vor.', 'Die Garküche öffnet am nächsten Abend wieder. Es gibt eine Schüssel für das Team, aufs Haus.'],
    ['kai', 'Fähre gegen Kaimauer. Wer bezahlt hat, steht oben auf der Liste.', 'Der Fährmann steht am Ufer und zählt immer wieder nach.'] ] },
  klemm: { name: 'Eingeklemmt', pay: 1.2, teile: 4, l: [
    ['werk', 'Mechaniker unter einem Träger, seit Stunden. Der Erhalt des Beins ist mitversichert, das ist selten.', 'Im Tarif darunter wäre nur die Amputation gedeckt gewesen. Er fragt, wie viel der Unterschied im Monat kostet.', 'gold'],
    ['kai', 'Gerüst eingestürzt. Denkt an das Kalium, die Klinik stellt Nachforderungen.', 'Sein Kollege hat ihm vier Stunden lang Witze erzählt. Zwei davon waren gut.', 'standard'] ] },
  geburt: { name: 'Geburt', pay: 1.2, teile: 2, l: [
    ['markt', 'Beckenendlage, dritter Stock, kein Aufzug. Das Kind ist bis zur ersten Atmung beitragsfrei mitversichert.', 'Der Antrag für das Kind lag schon beim Vogel. Name noch offen, Beitragsklasse vorausgefüllt.', 'standard'],
    ['dach', 'Geburt im Gewächshaus. Der Vater hat zwei Anbieter gerufen und nimmt den, der zuerst da ist.', 'Er kündigt noch im Flug bei der Konkurrenz. Das Kind heißt nach dem Gewächshaus.', 'gold'] ] },
  kuehl: { name: 'Blutkurier', pay: 1.05, teile: 3, l: [
    ['kai', 'Kurier abgefangen, dreißig Konserven tauen. Warenwert höher als der Kurier.', 'Den Kurier haben die Kollegen vom städtischen Dienst abgeholt. Er lebt. Das steht nirgends.', 'gold'],
    ['werk', 'Kühlbox im Pumpwerk, der Fahrer ist weg. Null negativ, bestellt für eine einzige Operation auf Vorrat.', 'Die Operation wurde abgesagt. Der Patient fühlte sich doch ganz gut.', 'platinum'],
    ['dach', 'Lieferdrohne mit Konserven auf dem falschen Dach. Es warten schon Interessenten.', 'Eine Konserve fehlt in der Zählung. Der Notarzt sagt, er habe sich verzählt.', 'standard'] ] }
};
GS.NASS = [ // Anrufe ohne Vertrag
  ['markt', 'Kein Vertrag gefunden. Die Anruferin sagt, sie wisse das. Sie ruft trotzdem an.', 'Sie wollte wissen, was sie schuldet. Ihr habt aufgelegt, bevor das System antworten konnte.', ['bein']],
  ['markt', 'Junge Frau, Atemnot. Die Familienklausel wurde abgewählt, das senkt den Beitrag um vierzehn Prozent.', 'Ihre Mutter rechnet nach, was sie gespart hat: 212 im Jahr.', ['pneu']],
  ['kai', 'Police abgelaufen, gestern, 23:59 Uhr. Schwere Atemnot.', 'Er hatte den Beitrag in bar dabei. In der Jackentasche, abgezählt.', ['luft']],
  ['werk', 'Neun Leute haben zusammengelegt und eine einzige Karte gekauft. Sie gehört niemandem von ihnen.', 'Sie haben die Karte zerbrochen, um euch zu rufen. Jetzt sammeln sie wieder.', ['becken']] ];

// Sonderakten: jede mit eigener Regel. fl = Reihenfolge
GS.AKTE = [
  { id: 'beton', k: 0.6, name: 'Neun unter Beton', ven: 'werk', tar: 'gold', lvl: 2, fac: 'keller', teile: 4, pay: 190,
    x: 'Ein Parkdeck ist eingebrochen. Neun Verschüttete, vier davon erreichbar, einer mit Vertrag. Plünderer sind schneller als der städtische Dienst.',
    rule: 'Nur Mr. Castellan zahlt. Jeder andere, den ihr mitnehmt, kostet Geld und bringt Straße. Das Deck bricht alle drei Runden nach, die Stelle leuchtet eine Runde vorher rot.',
    pats: [{ name: 'Mr. Castellan', age: 58, res: 92, inj: ['klemm', 'crush'] }, { name: 'Ms. Adeyemi', age: 34, tar: null, res: 90, inj: ['becken'] }, { name: 'Mr. Thorne', age: 71, tar: null, res: 92, inj: ['kalt', 'becken'] }, { name: 'Ms. Voss', age: 29, tar: null, res: 90, inj: ['bein'] }],
    ok: 'Castellan fragt im Flug, ob die anderen auch versichert waren. Niemand antwortet.', no: 'Das Deck ist nachgerutscht. Der städtische Dienst kommt um 14:20 Uhr, mit Schaufeln.',
    memo: 'Direktion: „Bitte achten Sie auf die Laufwege. Die übrigen Personen liegen teils auf dem Zugang.“' },
  { id: 'beide', k: 0.6, name: 'Beide Seiten versichert', ven: 'markt', tar: 'gold', lvl: 3, fac: 'keller', teile: 3, pay: 150,
    x: 'Schießerei am Nachtmarkt. Unser Kunde liegt am Boden. Der Mann, der ihn angeschossen hat, ist ebenfalls unser Kunde.',
    rule: 'Lucian Brandt steckt in einem Arbeitsanzug und redet mit Leuten, die nicht da sind. Schaltet ihn aus, dann ist er Patient, und die Firma verdient doppelt.',
    pats: [{ name: 'Ms. Sokolova', age: 44, res: 92, inj: ['pneu'] }],
    ok: 'Zwischen den Tragen liegen vierzig Zentimeter. Sie sieht ihn den ganzen Flug über an.', no: 'Beide Policen werden geschlossen. Die Abteilung Statistik verbucht das als Ausgleich.',
    memo: 'Direktion: „Zwei Einsätze, zwei Rechnungen, ein Flug. Mehr davon.“' },
  { id: 'zug', k: 1, name: 'Vier Minuten', ven: 'zug', tar: 'platinum', lvl: 4, fac: 'wacht', teile: 4, pay: 260, rope: true,
    x: 'Herzrhythmusstörung im Begleitwagen eines Güterzugs. Der Zug hält nicht. Die Fracht ist mehr wert als alle an Bord, und die Tidewatch will sie.',
    rule: 'Ihr seilt euch auf den fahrenden Zug ab. In Runde 6 und 12 kommt ein Tunnel: Wer oben steht, wird getroffen, und der Vogel muss weg. Landen geht nur auf dem Flachwagen.',
    pats: [{ name: 'Mr. Ferrand', age: 63, res: 92, inj: ['strom', 'kalt'] }],
    ok: 'Der Zug hat vier Bahnhöfe durchfahren, damit die Frist hält. Auf den Bahnsteigen standen Leute mit Koffern.', no: 'Der Zug kommt pünktlich an. Das steht so auch im Bericht.',
    memo: 'Direktion: „Der Fahrplan hat Vorrang. Vierhundert Tonnen Kühlware warten nicht auf einen Puls.“' },
  { id: 'signale', k: 0.8, name: 'Vier Signale', ven: 'kai', tar: 'gold', lvl: 5, fac: 'keller', teile: 4, pay: 200,
    x: 'Vier Notrufe vom selben Pier, vier Karten, alle gültig. Drei davon sind Aufnahmen. Undertow hat gemerkt, dass wir zu jedem Puls fliegen.',
    rule: 'Nur ein Signal gehört zu einem Menschen. Schaut auf den Monitor, bevor ihr hingeht: Eine Aufnahme hat keinen Verlauf, ihre Reserve fällt nie. Wer einen Lockvogel anfasst, löst ihn aus.',
    pats: [{ name: 'Signal 1', age: 0, res: 90, inj: ['bein'] }, { name: 'Signal 2', age: 0, res: 90, inj: ['bein'] }, { name: 'Signal 3', age: 0, res: 90, inj: ['bein'] }, { name: 'Signal 4', age: 0, res: 90, inj: ['bein'] }],
    ok: 'Er hat die ganze Zeit seinen eigenen Puls viermal gehört. Er dachte, das sei das Sterben.', no: 'Alle vier Signale sind verstummt. Drei davon kann man neu abspielen.',
    memo: 'Direktion: „Bitte fliegen Sie nur echte Patienten an. Das spart Kerosin.“' },
  { id: 'spur', k: 0.85, name: 'Traumspur', ven: 'markt', tar: 'standard', lvl: 5, fac: 'keller', teile: 3, pay: 110,
    x: 'Club Nightshade, gehört den Leuten, die dort arbeiten. Eine Tänzerin krampft, nachdem jemand ihr eine manipulierte Erinnerungsaufnahme eingespielt hat. Der Notruf kam über eine fremde Karte.',
    rule: 'Bei der Untersuchung prüft das System die Identität. Rechnet mit einer Entscheidung.',
    pats: [{ name: 'Yuna Falk', age: 24, res: 92, inj: ['spur', 'kalt'] }],
    ok: 'Als Erstes fragt sie, ob die Aufnahme noch läuft. Dann, wem sie eigentlich gehört.', no: 'Der Club bleibt drei Nächte dunkel. Danach hängt ein neues Schild an der Tür: Kein Zutritt für Rettungsdienste.',
    memo: 'Direktion: „Identitätsprüfung vor Materialverbrauch. Wir wurden schon einmal hereingelegt.“' },
  { id: 'doppelt', k: 0.95, name: 'Doppelt versichert', ven: 'dach', tar: 'platinum', lvl: 6, fac: 'nacht', teile: 4, pay: 270,
    x: 'Der Patient hat zwei Policen. Eine bei uns, eine bei Nightlight Medical. Bezahlt wird, wer ihn abliefert.',
    rule: 'Die Bergungsleute von Nightlight heben den Patienten selbst auf und tragen ihn vom Dach. Haltet sie auf, bevor sie den Rand erreichen.',
    pats: [{ name: 'Mr. Marquardt', age: 51, res: 94, inj: ['becken', 'kalt'] }],
    ok: 'Er erkundigt sich nach den Konditionen der Konkurrenz. Er vergleicht gern.', no: 'Nightlight schickt am nächsten Tag Blumen. Sehr große.',
    memo: 'Direktion: „Mit dem Mitbewerber ist höflich umzugehen, solange Zeugen anwesend sind.“' },
  { id: 'dunkel', k: 0.8, name: 'Stromsperre', ven: 'markt', tar: 'standard', lvl: 7, fac: 'schutz', teile: 4, pay: 150,
    x: 'Dem Viertel wurde der Strom abgestellt, vier Monate Zahlungsrückstand. Mr. Osei wird zu Hause beatmet. Das Gerät läuft seit gestern Abend auf Akku.',
    rule: 'Es ist stockdunkel: Niemand sieht weiter als sechs Felder, auch die Gegner nicht, und das Wärmebild ist blind. Nur wer im Scheinwerfer steht, ist zu sehen. In Runde 4, 8 und 12 springt der Notstrom an, dann ist eine Runde lang alles hell.',
    pats: [{ name: 'Mr. Osei', age: 66, res: 92, inj: ['luft', 'kalt'] }],
    ok: 'Im Treppenhaus haben die Nachbarn mit Taschenlampen den Weg beleuchtet. Jede auf jeder Stufe eine.', no: 'Am Morgen ist der Strom wieder da. Die Mahnung auch.',
    memo: 'Direktion: „Der Versorger ist ebenfalls Kunde. Wir enthalten uns jeder Wertung.“' },
  { id: 'widerruf', k: 0.72, name: 'Widerruf', ven: 'kai', tar: 'platinum', lvl: 7, fac: 'schutz', teile: 4, pay: 250,
    x: 'Der Sicherheitschef eines Vorstands hat sich vor seinen Arbeitgeber geworfen. Der Arbeitgeber sitzt im zweiten Wagen und steigt nicht aus.',
    rule: 'Die Police gehört nicht dem Patienten, sondern seiner Firma. Die kann es sich jederzeit anders überlegen.',
    pats: [{ name: 'Joris Haldt', age: 41, res: 92, inj: ['bein', 'pneu'] }],
    ok: 'Haldt fragt nicht nach seinem Chef. Er fragt, ob ihr Leute sucht.', no: 'Der Vorstand schreibt eine Beileidskarte. Sie ist an die Firma adressiert.',
    memo: 'Direktion: „Vertragspartner ist der Zahler.“' },
  { id: 'gas', k: 0.62, name: 'Löschgas', ven: 'halle', tar: 'gold', lvl: 8, fac: 'schutz', teile: 5, pay: 230,
    x: 'Techniker unter einem Serverschrank. Die Löschanlage flutet die Halle mit Inertgas, weil die Daten versichert sind. Zwei Konzernsanitäter stehen daneben und haben keine Freigabe.',
    rule: 'Kein Himmel, kein Wärmebild: Ihr seht nur, was ihr seht. Ab Runde 6 rückt das Gas je Runde drei Felder von Norden vor. Die Leute von Ironclad tragen Masken, ihr nicht.',
    pats: [{ name: 'Ingrid Solberg', age: 47, res: 94, inj: ['klemm', 'crush'] }],
    ok: 'Die Daten sind unversehrt. Ms. Solberg auch, das steht eine Zeile weiter unten.', no: 'Kein Datenverlust, meldet der Konzern. Die Aktie steigt um zwei Prozent.',
    memo: 'Direktion: „Die Sanitäter vor Ort sind anzusprechen, aber nicht einzuplanen.“' },
  { id: 'absturz', k: 0.62, name: 'Kingfisher 04', ven: 'kai', tar: 'platinum', lvl: 8, fac: 'wacht', teile: 6, pay: 260,
    x: 'Unsere eigene Maschine ist unten, Tidewatch hat sie vom Himmel geholt. An Bord: zwei Kollegen und ein Flugschreiber.',
    rule: 'Bezahlt wird nur der Flugschreiber. Reyes und Tobin stehen auf keiner Rechnung. Ab Runde 2 zwingt die Flugabwehr euren Vogel weg, erst in Runde 8 kommt er zurück. Bis dahin ist das Wrack eure Deckung.',
    pats: [{ name: 'Flugschreiber', age: 0, kind: 'box', res: 100, inj: [] }, { name: 'Ms. Reyes', age: 36, tar: null, res: 94, inj: ['becken'] }, { name: 'Mr. Tobin', age: 29, tar: null, res: 94, inj: ['bein'] }],
    ok: 'Auf dem Band hört man, wie Reyes die Nase hochzieht, damit der Aufschlag die Kabine verschont. Die Direktion hat das Band. Ihr habt Reyes gesehen.', no: 'Die 04 wird aus dem Inventar gestrichen. Zwei Spinde auch.',
    memo: 'Direktion: „Personal ist Betriebsmittel. Betriebsmittel sind nicht versichert.“' },
  { id: 'mutter', k: 0.9, name: 'Die Police der Mutter', ven: 'markt', tar: 'standard', lvl: 9, fac: 'wacht', teile: 3, pay: 120,
    x: 'Wohnungsbrand über dem Markt. Die Kundin ist tot. Ihre Tochter ist neun und bis zum Ende des Abrechnungsjahres Bestandteil der Police. Das sind noch siebenundzwanzig Tage.',
    rule: 'Das Feuer breitet sich jede Runde aus. Brennende Felder sind gesperrt. Der Abwurf des Vogels ist heute Löschwasser, dreimal, dort, wo er gerade schwebt.',
    pats: [{ name: 'Lale', age: 9, res: 94, inj: ['rauch', 'brand'] }, { name: 'Mr. Peterson', age: 71, tar: null, res: 92, inj: ['rauch'] }],
    ok: 'Sie fragt, ob ihre Mutter auch mitkommt. „Wir versorgen dich zuerst“, sagt eure Notärztin. So steht es im Handbuch, weil es nicht gelogen ist.', no: 'Die Police wird geschlossen, siebenundzwanzig Tage vor Ablauf. Es gibt eine anteilige Erstattung. Niemand ist da, der sie annimmt.',
    memo: 'Direktion: „Bitte den Hinweis zur Restlaufzeit nicht vergessen.“' }
];
GS.FINAL = { id: 'finale', k: .8, name: 'Ohne Vertrag', ven: 'werk', tar: null, lvl: 9, fac: 'wacht', teile: 0, pay: 0,
  x: 'Die Schleusenmeisterin ruft selbst an. Ihre Tochter liegt im Sperrwerk, Rott hat übernommen und hält die Tore zu. Sie hat keinen Vertrag. Sie hat euch jahrelang die Beiträge ihrer Bezirke verboten.',
  rule: 'Die Direktion hat den Flug untersagt. Wenn ihr abhebt, fliegt ihr zum letzten Mal unter diesem Logo.', memo: 'Direktion: „Es liegt keine Anforderung vor, sondern eine Meldung.“' };

GS.STORY = {
  intro: { title: 'Rhineport, November 2094', txt: ['Die Unterstadt steht seit elf Jahren unter Wasser. Hilfe ist hier keine Pflicht, sondern ein Produkt.', 'Ihr fliegt für die Kingfisher Assurance. Drei Tarife, ein Schiff, ein Fluggerät. Wer mehr zahlt, bekommt mehr Blut, mehr Rückendeckung und eine kürzere Frist. Wer nichts zahlt, bekommt eine Ansage vom Band.', 'Station Undine schreibt rote Zahlen. Die Direktion gibt euch ein Quartal.'], btn: 'Schicht beginnen' },
  s1: { title: 'Rundschreiben 14', txt: ['„Die Anfahrtsfrist begründet einen Anspruch auf Anfahrt, nicht auf Rettung. Wir bitten, den Unterschied in Gesprächen mit Angehörigen ruhig zu erklären.“', 'Euer Techniker hat das Schreiben in der Messe aufgehängt. Jemand hat darunter geschrieben: Und wer erklärt ihn uns?'], btn: 'Weiter' },
  s2: { title: 'Der Punkteschlüssel', txt: ['Im System steht, wie ein Patient bewertet wird. Fünfzehn Punkte gibt es. Tarif, Restlaufzeit, Stellung im Betrieb, Wiederherstellungskosten.', 'Drei davon sind Medizin. Man sieht am Gerät nur die Summe, deshalb hat es nie jemand nachgerechnet. Bis gestern Nacht.', 'Und noch etwas steht dort: Die Tidewatch ist der größte Einzelkunde der Kingfisher. Hochwasser verkauft Verträge.'], btn: 'Weiter' },
  s3: { title: 'Eine Meldung, keine Anforderung', txt: ['03:12 Uhr. Eine Frau, die ihren Namen nicht nennt. Ihr kennt die Stimme aus den Durchsagen: die Schleusenmeisterin.', '„Meine Tochter liegt im Sperrwerk. Ich weiß, was ich euch gekostet habe. Kommt ihr?“', 'Vier Sekunden später liegt das Angebot der Direktion auf dem Schirm: Wer heute am Boden bleibt, übernimmt die Regionalleitung.'], btn: 'Verstanden' },
  crowd: 'Am Kai stehen ein paar Hundert Leute im Dunkeln. Jemand hat einen Generator mitgebracht, jemand anderes Suppe. Sie haben zusammengelegt. Nicht für eine Karte. Für Kerosin.',
  win: { title: 'Ohne Vertrag', txt: ['Tilda überlebt. Um 05:40 Uhr öffnet ihre Mutter eigenhändig das Sperrwerk, und zum ersten Mal seit elf Jahren fällt das Wasser.', 'Um 06:00 Uhr sperrt die Kingfisher eure Zugänge. Um 06:10 Uhr hat euer Techniker das Logo vom Rumpf geschliffen.', 'Um 07:00 Uhr klingelt das Telefon. Ein Mann am Kai, Brustschmerz, kein Vertrag. Der Vogel läuft schon warm.'], btn: 'Bilanz' },
  stay: { title: 'Regionalleitung', txt: ['Ihr bleibt am Boden. Um 04:30 Uhr hört die Frau auf anzurufen.', 'Das Quartal schließt mit dem besten Ergebnis, das die Station je hatte. Das Büro hat Fenster. Der Pegel steigt in diesem Winter um vierzig Zentimeter, und mit ihm die Neuabschlüsse.', 'Euer altes Team fliegt weiter. Sie grüßen, wenn sie müssen.'], btn: 'Bilanz' },
  rend: { title: 'Station geschlossen', txt: ['Die Direktion dankt für die Zusammenarbeit. Die Undine wird versteigert, Käufer ist ein Restaurant.', 'Im Übergabeprotokoll stehen die Patienten nicht. Es gibt kein Feld dafür.'], btn: 'Von vorn beginnen' },
  kund: { title: 'Keine Kunden mehr', txt: ['Nightlight Medical hat ein Wechselangebot verschickt. Innerhalb einer Woche war das Telefon still.', 'Der Vogel steht noch auf dem Deck. Er gehört jetzt der Bank.'], btn: 'Von vorn beginnen' }
};

// Entscheidungen zwischen den Einsätzen. fx: mittel, teile, rend, kund, str, xp, heal, wound
GS.EVENT = [
  { t: 'Achtundzwanzig Sekunden', x: 'Die Kostenbelehrung für Angehörige muss wörtlich vorgelesen werden. Wer unterbrochen wird, fängt von vorn an. Eure Notärztin hat sie heute abgekürzt.', a: [['Verwarnung aussprechen', { rend: 5, str: -4 }, 'Sie unterschreibt, ohne hinzusehen.'], ['Nichts gehört', { rend: -3, str: 6 }, 'Am nächsten Tag kürzt sie weiter. Die anderen auch.']] },
  { t: 'Herausgabe', x: 'Eine Familie bittet um den Leichnam ihres Sohnes. Laut Vertrag erst nach Ausgleich der Rechnung. Sie beträgt das Siebenfache des Jahresbeitrags.', a: [['Rechnung stornieren', { mittel: -35, rend: -4, str: 10 }, 'Sie bedanken sich nicht. Sie nehmen ihn mit.'], ['Ratenzahlung anbieten', { mittel: 15, rend: 4, str: -8 }, 'Sechsunddreißig Monate. Der Vater rechnet es an den Fingern nach.']] },
  { t: 'Schadensmeldung an die eigene Firma', x: 'Euer Schildträger hat sich im Einsatz die Schulter ruiniert. Die Firma stuft das als Eigenverschulden ein.', a: [['Selbst bezahlen', { mittel: -25, heal: 4 }, 'Er bringt am Abend Kuchen mit. Er kann nicht backen.'], ['Einspruch einlegen', { rend: -4, xp: 15 }, 'Neunzehn Seiten. Ihr gewinnt auf Seite siebzehn.']] },
  { t: 'Umfrage zur Kundenzufriedenheit', x: 'Verstorbene sollen künftig als „nicht erreichbar“ gezählt werden. Das hebt den Schnitt.', a: [['So übernehmen', { kund: 8, str: -4 }, '4,8 von 5 Sternen.'], ['Ehrliche Zahlen melden', { kund: -4, str: 6, xp: 10 }, 'Die Direktion ruft an und fragt, ob ihr krank seid.']] },
  { t: 'Anselm geht', x: 'Von zwölf Leuten im Lehrgang ist nach der Vertragsschulung einer aufgestanden und gegangen. Er hat eure Nummer hinterlassen.', a: [['Zurückrufen', { xp: 25, mittel: -10 }, 'Er fliegt nicht. Aber er unterrichtet, donnerstags, unbezahlt.'], ['An die Personalabteilung geben', { rend: 5, mittel: 20 }, 'Es gibt eine Prämie für so etwas.']] },
  { t: 'Der alte Preisaushang', x: 'Eine Hinterhofpraxis macht zu. An der Wand hängt eine Preisliste, viel gestrichen, wenig ergänzt. Der Nachfolger will Material kaufen.', a: [['Ausgemustertes abgeben', { teile: -2, str: 9 }, 'Er hängt die Liste wieder auf. Auf die Rückseite schreibt er seine Preise.'], ['Zum Listenpreis verkaufen', { mittel: 40, str: -3 }, 'Er zahlt in kleinen Scheinen.']] },
  { t: 'Kistenweise Zangen', x: 'Eine Konzernklinik mustert aus. Ihr könnt die Geräte haben, wenn ihr sie als Spende bewerbt.', a: [['Annehmen und lächeln', { teile: 5, kund: 3, str: -3 }, 'Die Hälfte ist Schrott. Auf dem Foto sieht man das nicht.'], ['Ablehnen', { str: 5 }, 'Die Geräte landen im Hafenbecken. Euer Techniker weiß, wo.']] },
  { t: 'Aktion Wasserstand', x: 'Marketing will Werbung schalten, sobald der Pegel steigt. Die Reichweite sei bei Angst am besten.', a: [['Freigeben', { kund: 9, rend: 4, str: -9 }, 'Dreihundert Neuabschlüsse in einer Nacht.'], ['Blockieren', { rend: -4, str: 7 }, 'Es läuft trotzdem. Nur nicht mit eurem Bild.']] },
  { t: 'Nachtschicht', x: 'Das Team hat seit 26 Stunden nicht geschlafen. Ruhezeiten sind im Tarif Personal nicht enthalten.', a: [['Freie Nacht für alle', { heal: 3, rend: -3 }, 'Zum ersten Mal seit Wochen ist es auf der Undine still.'], ['Aufputschmittel, abrechnungsfähig', { mittel: 25, wound: 2 }, 'Alle sind wach. Niemand ist ausgeruht.']] },
  { t: 'Eine Beschwerde', x: 'Eine Angehörige schreibt: Ihr hättet ihren Mann in Runde eins mitnehmen können. Sie hat recht. Er war nur Standard.', a: [['Persönlich antworten', { str: 7, rend: -2 }, 'Drei Sätze. Keiner davon aus der Vorlage.'], ['Vorlage 7b', { rend: 3, str: -5 }, '„Wir bedauern, dass unsere Leistung nicht Ihren Erwartungen entsprach.“']] },
  { t: 'Schwarzmarkt', x: 'Versiegelte Kondensatoren, Seriennummern abgeschliffen. Sie stammen vermutlich von uns.', a: [['Zurückkaufen', { mittel: -40, teile: 7 }, 'Sie stammen von uns.'], ['Melden', { rend: 6, str: -4 }, 'Zwei Verhaftungen, ein Belobigungsschreiben.']] },
  { id: 'audit', t: 'Stichprobe', x: 'Die Innenrevision hat die Akte Yuna Falk gezogen. Die Unterschrift unter der Identitätsprüfung ist eure.', a: [['Zugeben', { rend: -7, str: 5 }, 'Sie notieren, dass ihr kooperativ wart. Es klingt wie ein Befund.'], ['Auf den Scanner schieben', { mittel: -30, rend: -2 }, 'Der Scanner wird ausgetauscht. Er hat sich nicht gewehrt.']] },
  { id: 'schuhe', t: 'Der mit den Schuhen', x: 'Am Kai steht einer der beiden Konzernsanitäter, mit einer Sporttasche. Man habe ihm heute früh die Freigabe entzogen. Für alles.', a: [['Einstellen', { neu: 'doc', rend: -2 }, 'Er fragt, wo er sich eintragen soll. Es ist das erste Mal, dass er lächelt.'], ['Zurückschicken', { rend: 4, str: -4 }, 'Er nimmt die Fähre um neun. Er lässt die Tasche stehen.']] },
  { id: 'tage', t: 'Siebenundzwanzig Tage', x: 'Lale braucht noch vier Hauttransplantationen. Ihre Deckung endet mit dem Abrechnungsjahr. Im System ist das ein einziges Datumsfeld.', a: [['Das Datum ändern', { rend: -8, str: 12, xp: 15 }, 'Eine Null mehr. Es hat vier Sekunden gedauert.'], ['Den Hinweis erteilen', { rend: 5, str: -10 }, 'Sechzig Wörter, achtundzwanzig Sekunden. Sie hört höflich zu.']] },
  { id: 'haldt', t: 'Bewerbung', x: 'Joris Haldt steht auf dem Deck, den Arm in der Schlinge. Zeugnisse hat er keine. „Mein letzter Arbeitgeber gibt keine Auskunft.“', a: [['Einstellen', { neu: 'wall', rend: -2 }, 'Er stellt sich bei der ersten Besprechung automatisch zwischen Tür und Team.'], ['Weiterempfehlen', { str: 4, mittel: 10 }, 'Der Nachtmarkt sucht jemanden für die Tür. Er passt hinein, knapp.']] },
  { t: 'Sammelkarte', x: 'Ein Wohnblock hat zusammengelegt und will einen einzigen Vertrag für 212 Leute.', a: [['Durchwinken', { str: 12, rend: -6, kund: 3 }, 'Auf der Karte steht: Haus 9.'], ['Ablehnen, wie vorgeschrieben', { rend: 3, str: -7 }, 'Der Hausmeister nimmt die Karte wieder mit. Er faltet sie sehr klein.']] }
];
})();
