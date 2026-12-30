# Goldene Stunde

Rundenbasierte 3D-Taktik im Browser: Ein bewaffnetes Luftrettungsteam fliegt für die Kingfisher Assurance zahlende Kunden aus einer überfluteten Stadt. Der Tarif bestimmt den Schutz.

Läuft ohne Installation und ohne Build-Schritt. Zum Spielen `index.html` über einen Webserver oder GitHub Pages öffnen (Settings, Pages, Branch `main`, Ordner `/`). Am Handy lässt sich das Spiel als App installieren und läuft dann auch offline.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Klassen, Verletzungen, Räume, Projekte, Einsätze, Texte |
| `js/arsenal.js` | Waffen, Ausrüstung, Fähigkeiten, Besonderheiten der Gegner |
| `js/map.js`, `js/engine.js`, `js/cases.js` | Karten, Regeln, Sonderregeln der Akten (ohne Grafik, laufen auch in Node) |
| `js/gfx.js`, `js/neon.js`, `js/kana.js`, `js/post.js` | Materialien, Leuchtschriften, Schildschriften, Nachbearbeitung |
| `js/leute.js`, `js/waffen.js`, `js/figures.js`, `js/vogel.js` | Figuren, Waffenmodelle, Haltungen, Fluggerät |
| `js/requisiten.js`, `js/world.js`, `js/raeume.js`, `js/base.js` | Gegenstände, Schauplätze, Räume, Schiff |
| `js/wucht.js`, `js/puppe.js` | Mündungsfeuer, Einschläge, bleibende Spuren, Sturzphysik |
| `js/battle.js`, `js/ui.js`, `js/main.js` | Darstellung im Einsatz mit Killcam, Bedienung, Kampagne |
| `js/audio.js`, `js/klang.js`, `ton/` | Ton: Mischung aus freien Aufnahmen, Lage der Klänge, Quellen |

## Regeltest

`node test/regeln.js 20 1` spielt jede Sonderakte zwanzigmal mit einem Bot und zeigt Siegquoten und Fehler.

## Fremdes

three.js r160 (MIT). Schriften unter SIL Open Font License: Chakra Petch, Sofia Sans, Sofia Sans Condensed, Dela Gothic One, DotGothic16.

Klänge: eigene Mischung aus freien Aufnahmen (CC0 und CC BY). Urheber, Lizenzen und Quellen stehen in [ton/QUELLEN.md](ton/QUELLEN.md).
