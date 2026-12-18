# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.5 Schussversuche, 27.6 aufs Tor, 3.00 Tore (Torerwartung je Schuss 0.108), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.028 · bo 0.030 · nz 0.028 · dump 0.019 · loose 0.019 · oz 0.052

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.2 % | 0.1594 |
| Schlittschuhlaufen | groß | groß | 11.1 % | 0.1446 |
| Puckführung | groß | klein ↓ | 9.7 % | 0.1266 |
| Schussgenauigkeit | groß | klein ↓ | 8.9 % | 0.1166 |
| Stellungsspiel (Abwehr) | klein | klein | 7.9 % | 0.1036 |
| Beweglichkeit | klein | klein | 6.8 % | 0.0881 |
| Antizipation | klein | klein | 6.4 % | 0.0833 |
| Nervenstärke | klein | klein | 6.4 % | 0.0829 |
| Stockcheck | klein | klein | 5.9 % | 0.0769 |
| Passen | groß | klein ↓ | 5.7 % | 0.0741 |
| Schusskraft | klein | klein | 5.1 % | 0.0667 |
| Körpercheck | klein | klein | 5.0 % | 0.0654 |
| Kraft | klein | klein | 3.9 % | 0.0507 |
| Einsatz | klein | klein | 3.4 % | 0.0449 |
| Bully | klein | kein ↓ | 1.0 % | 0.0135 |
| Schüsse blocken | klein | kein ↓ | 0.6 % | 0.0083 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.3053 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 16.9 % | 0.1018 |
| Stockcheck | groß | groß | 11.2 % | 0.0673 |
| Antizipation | groß | groß | 10.5 % | 0.0634 |
| Spielintelligenz | groß | klein ↓ | 8.3 % | 0.0502 |
| Körpercheck | groß | klein ↓ | 8.3 % | 0.0499 |
| Schussgenauigkeit | kein | klein ↑ | 6.8 % | 0.0409 |
| Schlittschuhlaufen | klein | klein | 6.6 % | 0.0398 |
| Passen | groß | klein ↓ | 6.1 % | 0.0369 |
| Puckführung | klein | klein | 5.6 % | 0.0338 |
| Nervenstärke | klein | klein | 4.3 % | 0.0257 |
| Beweglichkeit | klein | klein | 3.9 % | 0.0237 |
| Schusskraft | klein | klein | 3.9 % | 0.0234 |
| Kraft | klein | kein ↓ | 3.1 % | 0.0185 |
| Einsatz | klein | kein ↓ | 3.1 % | 0.0184 |
| Schüsse blocken | groß | kein ↓ | 1.4 % | 0.0084 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.6023 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 31.3 % | 0.0961 |
| Stellungsspiel | groß | groß | 20.8 % | 0.0638 |
| Abpraller | groß | groß | 10.0 % | 0.0308 |
| Tiefe Schüsse | klein | klein | 8.6 % | 0.0263 |
| Beweglichkeit | klein | klein | 6.5 % | 0.0199 |
| Konzentration | klein | klein | 6.2 % | 0.0189 |
| Fanghand | klein | klein | 5.5 % | 0.0168 |
| Stockhand | klein | klein | 5.5 % | 0.0168 |
| Nervenstärke | klein | klein | 4.7 % | 0.0144 |
| Puckspiel | kein | kein | 1.1 % | 0.0033 |

Summe Torhüter: 0.3071 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.71 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.71 | 0.00 |
| bo.forecheck | 64.95 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.78 | 0.00 |
| bo.stretch | 0.00 | 39.17 | 0.00 |
| dz.ecke | 13.79 | 26.53 | 0.00 |
| dz.kreisen | 13.10 | 25.47 | 0.00 |
| dz.linie | 18.72 | 0.36 | 0.00 |
| dz.quer | 8.18 | 11.73 | 0.00 |
| dz.slotpass | 12.55 | 19.36 | 0.00 |
| dz.torraum | 3.96 | 5.39 | 0.00 |
| fo | 50.16 | 0.00 | 0.00 |
| form.swarm | 0.74 | 1.33 | 0.00 |
| form.zone | 29.39 | 36.75 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.53 |
| g.pass | 0.00 | 0.00 | 9.85 |
| g.rebCtrl | 0.00 | 0.00 | 24.63 |
| g.rebound | 0.00 | 0.00 | 1.59 |
| g.shot | 0.00 | 0.00 | 14.65 |
| help:bo.short | 0.00 | 0.00 | 25.78 |
| help:bo.stretch | 0.00 | 0.00 | 39.17 |
| help:icing.def | 0.00 | 0.00 | 5.41 |
| help:nz.retrieve | 0.00 | 0.00 | 50.34 |
| icing.att | 5.41 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.41 | 0.00 |
| loose | 48.58 | 0.00 | 0.00 |
| mism | 75.13 | 38.54 | 0.00 |
| nz.carry | 22.50 | 0.00 | 0.00 |
| nz.chase | 50.34 | 0.00 | 0.00 |
| nz.gap | 4.03 | 8.89 | 0.00 |
| nz.offside | 40.86 | 0.00 | 0.00 |
| nz.pass | 15.70 | 0.00 | 0.00 |
| nz.passD | 8.34 | 7.36 | 0.00 |
| nz.retrieve | 0.00 | 50.34 | 0.00 |
| nz.trap | 9.58 | 0.00 | 0.00 |
| oz.ecke | 57.61 | 0.00 | 0.00 |
| oz.kreisen | 55.11 | 0.00 | 0.00 |
| oz.linie | 0.00 | 27.26 | 0.00 |
| oz.quer | 28.43 | 0.00 | 0.00 |
| oz.slotpass | 45.58 | 0.00 | 0.00 |
| oz.torraum | 13.35 | 0.00 | 0.00 |
| press.att | 16.27 | 5.42 | 0.00 |
| press.def | 14.51 | 13.11 | 0.00 |
| press.def:miss | 23.10 | 21.01 | 0.00 |
| press.pass | 4.61 | 1.32 | 0.00 |
| rush.att | 22.21 | 0.00 | 0.00 |
| rush.back | 14.77 | 7.44 | 0.00 |
| shot.aim | 20.52 | 7.10 | 0.00 |
| shot.block | 37.40 | 13.14 | 0.00 |
| shot.blocker | 25.27 | 25.27 | 0.00 |
| shot.cycle | 11.93 | 3.77 | 0.00 |
| shot.miss | 32.69 | 11.42 | 0.00 |
| shot.netFront | 0.96 | 0.32 | 0.00 |
| shot.point | 0.52 | 0.30 | 0.00 |
| shot.power | 18.14 | 6.48 | 0.00 |
| shot.rebound | 1.17 | 0.42 | 0.00 |
| shot.slot | 5.94 | 2.30 | 0.00 |
