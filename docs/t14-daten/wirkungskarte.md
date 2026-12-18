# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.5 Schussversuche, 27.7 aufs Tor, 2.97 Tore (Torerwartung je Schuss 0.107), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.026 · bo 0.029 · nz 0.027 · dump 0.016 · loose 0.017 · oz 0.051

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.6 % | 0.1618 |
| Schlittschuhlaufen | groß | groß | 10.8 % | 0.1386 |
| Schussgenauigkeit | groß | klein ↓ | 9.0 % | 0.1155 |
| Puckführung | groß | klein ↓ | 9.0 % | 0.1154 |
| Stellungsspiel (Abwehr) | klein | klein | 8.0 % | 0.1026 |
| Passen | groß | klein ↓ | 7.1 % | 0.0910 |
| Beweglichkeit | klein | klein | 6.3 % | 0.0816 |
| Antizipation | klein | klein | 6.3 % | 0.0815 |
| Nervenstärke | klein | klein | 6.3 % | 0.0805 |
| Stockcheck | klein | klein | 5.9 % | 0.0760 |
| Schusskraft | klein | klein | 5.1 % | 0.0660 |
| Körpercheck | klein | klein | 5.0 % | 0.0646 |
| Kraft | klein | klein | 3.8 % | 0.0487 |
| Einsatz | klein | klein | 3.3 % | 0.0431 |
| Bully | klein | kein ↓ | 1.0 % | 0.0125 |
| Schüsse blocken | klein | kein ↓ | 0.6 % | 0.0082 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2877 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 16.9 % | 0.0999 |
| Stockcheck | groß | groß | 11.2 % | 0.0662 |
| Antizipation | groß | groß | 10.6 % | 0.0624 |
| Spielintelligenz | groß | klein ↓ | 8.5 % | 0.0502 |
| Körpercheck | groß | klein ↓ | 8.3 % | 0.0492 |
| Schussgenauigkeit | kein | klein ↑ | 6.9 % | 0.0407 |
| Passen | groß | klein ↓ | 6.4 % | 0.0378 |
| Schlittschuhlaufen | klein | klein | 6.4 % | 0.0377 |
| Puckführung | klein | klein | 5.4 % | 0.0321 |
| Nervenstärke | klein | klein | 4.2 % | 0.0249 |
| Schusskraft | klein | klein | 4.0 % | 0.0234 |
| Beweglichkeit | klein | klein | 3.8 % | 0.0226 |
| Einsatz | klein | kein ↓ | 3.0 % | 0.0176 |
| Kraft | klein | kein ↓ | 3.0 % | 0.0176 |
| Schüsse blocken | groß | kein ↓ | 1.4 % | 0.0084 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5906 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 31.4 % | 0.0954 |
| Stellungsspiel | groß | groß | 20.7 % | 0.0630 |
| Abpraller | groß | groß | 10.0 % | 0.0305 |
| Tiefe Schüsse | klein | klein | 8.6 % | 0.0261 |
| Beweglichkeit | klein | klein | 6.5 % | 0.0198 |
| Konzentration | klein | klein | 6.2 % | 0.0188 |
| Fanghand | klein | klein | 5.5 % | 0.0166 |
| Stockhand | klein | klein | 5.5 % | 0.0166 |
| Nervenstärke | klein | klein | 4.7 % | 0.0143 |
| Puckspiel | kein | kein | 1.0 % | 0.0031 |

Summe Torhüter: 0.3042 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.76 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.76 | 0.00 |
| bo.forecheck | 64.90 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.64 | 0.00 |
| bo.stretch | 0.00 | 39.27 | 0.00 |
| dz.ecke | 13.69 | 26.67 | 0.00 |
| dz.kreisen | 13.70 | 24.82 | 0.00 |
| dz.linie | 18.54 | 0.35 | 0.00 |
| dz.quer | 8.17 | 11.79 | 0.00 |
| dz.slotpass | 12.51 | 19.44 | 0.00 |
| dz.torraum | 3.96 | 5.36 | 0.00 |
| fo | 50.12 | 0.00 | 0.00 |
| form.swarm | 0.73 | 1.31 | 0.00 |
| form.zone | 29.52 | 36.58 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.51 |
| g.pass | 0.00 | 0.00 | 9.94 |
| g.rebCtrl | 0.00 | 0.00 | 24.69 |
| g.rebound | 0.00 | 0.00 | 1.59 |
| g.shot | 0.00 | 0.00 | 14.63 |
| help:bo.short | 0.00 | 0.00 | 25.64 |
| help:bo.stretch | 0.00 | 0.00 | 39.27 |
| help:icing.def | 0.00 | 0.00 | 5.41 |
| help:nz.retrieve | 0.00 | 0.00 | 50.42 |
| icing.att | 5.41 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.41 | 0.00 |
| loose | 48.77 | 0.00 | 0.00 |
| mism | 75.24 | 38.33 | 0.00 |
| nz.carry | 22.44 | 0.00 | 0.00 |
| nz.chase | 50.42 | 0.00 | 0.00 |
| nz.gap | 3.98 | 8.86 | 0.00 |
| nz.offside | 40.80 | 0.00 | 0.00 |
| nz.pass | 15.68 | 0.00 | 0.00 |
| nz.passD | 8.37 | 7.32 | 0.00 |
| nz.retrieve | 0.00 | 50.42 | 0.00 |
| nz.trap | 9.61 | 0.00 | 0.00 |
| oz.ecke | 57.66 | 0.00 | 0.00 |
| oz.kreisen | 55.02 | 0.00 | 0.00 |
| oz.linie | 0.00 | 26.99 | 0.00 |
| oz.quer | 28.52 | 0.00 | 0.00 |
| oz.slotpass | 45.64 | 0.00 | 0.00 |
| oz.torraum | 13.32 | 0.00 | 0.00 |
| press.att | 15.40 | 5.11 | 0.00 |
| press.def | 14.59 | 13.07 | 0.00 |
| press.def:miss | 23.13 | 20.94 | 0.00 |
| press.pass | 5.59 | 1.56 | 0.00 |
| rush.att | 22.16 | 0.00 | 0.00 |
| rush.back | 14.77 | 7.39 | 0.00 |
| shot.aim | 20.52 | 7.14 | 0.00 |
| shot.block | 37.35 | 13.17 | 0.00 |
| shot.blocker | 25.26 | 25.26 | 0.00 |
| shot.cycle | 11.84 | 3.79 | 0.00 |
| shot.miss | 32.62 | 11.44 | 0.00 |
| shot.netFront | 0.96 | 0.33 | 0.00 |
| shot.point | 0.52 | 0.31 | 0.00 |
| shot.power | 18.15 | 6.54 | 0.00 |
| shot.rebound | 1.17 | 0.41 | 0.00 |
| shot.slot | 6.02 | 2.30 | 0.00 |
