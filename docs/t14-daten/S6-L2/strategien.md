# Strategie-Lauf s6-l2s

- 4 Strategien, 10 Welten (Startwerte 2026–2035), 12 Saisons, Lage: mittel, Spiele: Engine
- Code: unbekannt, Stand 0339e0af71, Rechenzeit 11352 s auf 8 Workern
- Bezugsstrategie: `kontrolle`. Unterschiede sind gepaart je Welt (derselbe Verein, dieselbe Welt); in Klammern das 95-%-Intervall. **Fett** = Unterschied nachweisbar.
- Platz in der Pyramide: 1 = Erster der Liga 1; Ligen 2 und 3 zählen dahinter weiter. Kleiner ist besser.

## Strategien

- `kontrolle`: alles wie die KI `{}`
- `alles-kader`: Überschuss ganz in den Kader, kein Hallenausbau, sonst wie die KI `{"surplus":"squad","venue":"none"}`
- `alles-halle`: Überschuss ganz in Halle und Geschäftsstelle, sonst wie die KI `{"surplus":"invest"}`
- `nachwuchs-hoch`: Überschuss ganz in den Nachwuchs, Ausbau ohne Obergrenze, sonst wie die KI `{"youth":"high","surplus":"youth"}`

## Punkte, Aufstieg und Etablieren über 8 Saisons

Etabliert = nach dem ersten Aufstieg über die Startliga 4 Saisons gehalten; beurteilbar sind nur Aufstiege, die lang genug zurückliegen oder schon verloren sind. Punkte: nur Saisons ab der dritten, in denen Verein und Bezug in derselben Liga spielen.

| Startliga | Strategie | Punkte je Spiel % | Aufstieg (Welten) | etabliert | Saisons über der Startliga % | gegen Bezug | darunter % | Saisons im Minus % |
|---|---|---|---|---|---|---|---|---|
| 1 | `alles-kader` | -5,8 (-17,1 bis +5,6, n 10) | 0 von 10 | 0 von 0 | 0 | 0,0 (0,0 bis 0,0, n 10) | 16 | 25 |
| 1 | `alles-halle` | -5,2 (-12,5 bis +2,2, n 10) | 0 von 10 | 0 von 0 | 0 | 0,0 (0,0 bis 0,0, n 10) | 5 | 33 |
| 1 | `nachwuchs-hoch` | -4,1 (-11,8 bis +3,7, n 10) | 0 von 10 | 0 von 0 | 0 | 0,0 (0,0 bis 0,0, n 10) | 1 | 25 |
| 1 | `kontrolle` | Bezug | 0 von 10 | 0 von 0 | 0 | Bezug | 5 | 28 |
| 2 | `alles-kader` | -7,2 (-20,1 bis +5,6, n 10) | 3 von 10 | 1 von 3 | 10 | -10,0 (-19,2 bis -0,8, n 10) | 1 | 16 |
| 2 | `alles-halle` | -4,7 (-14,3 bis +4,9, n 9) | 5 von 10 | 1 von 3 | 15 | -5,0 (-19,1 bis +9,1, n 10) | 0 | 9 |
| 2 | `nachwuchs-hoch` | -6,5 (-17,3 bis +4,4, n 9) | 4 von 10 | 2 von 3 | 15 | -5,0 (-17,8 bis +7,8, n 10) | 6 | 9 |
| 2 | `kontrolle` | Bezug | 6 von 10 | 1 von 5 | 20 | Bezug | 0 | 3 |
| 3 | `alles-kader` | +0,2 (-11,9 bis +12,3, n 9) | 4 von 10 | 2 von 4 | 20 | +8,8 (-7,6 bis +25,1, n 10) | 11 | 10 |
| 3 | `alles-halle` | +3,0 (-12,8 bis +18,9, n 10) | 3 von 10 | 1 von 1 | 14 | +2,5 (-4,6 bis +9,6, n 10) | 5 | 7 |
| 3 | `nachwuchs-hoch` | -1,9 (-12,2 bis +8,4, n 10) | 2 von 10 | 1 von 1 | 10 | -1,3 (-6,3 bis +3,8, n 10) | 6 | 15 |
| 3 | `kontrolle` | Bezug | 3 von 10 | 1 von 2 | 11 | Bezug | 10 | 10 |

## Punkte, Aufstieg und Etablieren über 12 Saisons

Etabliert = nach dem ersten Aufstieg über die Startliga 4 Saisons gehalten; beurteilbar sind nur Aufstiege, die lang genug zurückliegen oder schon verloren sind. Punkte: nur Saisons ab der dritten, in denen Verein und Bezug in derselben Liga spielen.

| Startliga | Strategie | Punkte je Spiel % | Aufstieg (Welten) | etabliert | Saisons über der Startliga % | gegen Bezug | darunter % | Saisons im Minus % |
|---|---|---|---|---|---|---|---|---|
| 1 | `nachwuchs-hoch` | -1,4 (-13,7 bis +11,0, n 10) | 0 von 10 | 0 von 0 | 0 | 0,0 (0,0 bis 0,0, n 10) | 8 | 30 |
| 1 | `kontrolle` | Bezug | 0 von 10 | 0 von 0 | 0 | Bezug | 6 | 31 |
| 2 | `nachwuchs-hoch` | -9,4 (-20,6 bis +1,8, n 9) | 4 von 10 | 2 von 4 | 18 | -2,5 (-17,9 bis +12,9, n 10) | 13 | 13 |
| 2 | `kontrolle` | Bezug | 7 von 10 | 1 von 7 | 20 | Bezug | 0 | 6 |
| 3 | `nachwuchs-hoch` | -0,9 (-8,8 bis +6,9, n 10) | 2 von 10 | 1 von 2 | 10 | -5,8 (-16,7 bis +5,1, n 10) | 8 | 16 |
| 3 | `kontrolle` | Bezug | 3 von 10 | 2 von 3 | 16 | Bezug | 16 | 9 |

## mittlerer Verein, Start in Liga 1

Vereine: Garmisch-Partenkirchen Lawinen, Kiel Seewölfe, Regensburg Drachen, Duisburg Stahlwerker, Landshut Stiere

<!--chart:{"type":"lines","title":"Platz in der Pyramide gegen kontrolle je Saison","unit":"Plätze; unter null = besser","x":["1","2","3","4","5","6","7","8","9","10","11","12"],"series":[{"name":"alles-kader","values":[0,0,0.5,1.6,0.3,1.6,2.3,4.2,null,null,null,null]},{"name":"alles-halle","values":[0,-0.6,-0.2,0.3,-0.7,-0.4,1.8,2.5,null,null,null,null]},{"name":"nachwuchs-hoch","values":[0,-0.7,-0.5,-0.8,-0.1,0.5,0.7,1.4,0.3,1.5,2.5,4.1]}],"note":"Mittel über die Welten, gepaart je Welt. Einzelne Saisons streuen stark – die Abschnitte in den Tabellen tragen die Aussage."}-->

<!--chart:{"type":"lines","title":"Kontostand gegen kontrolle je Saison","unit":"Tsd. €; über null = besser","x":["1","2","3","4","5","6","7","8","9","10","11","12"],"series":[{"name":"alles-kader","values":[0,-271.9342,-147.10630000000003,-329.5947999999999,-218.7602,-337.0511,-380.7555999999999,-499.91090000000014,null,null,null,null]},{"name":"alles-halle","values":[0,-223.92399999999998,31.950499999999987,-83.07740000000003,-261.8384000000001,-611.4807999999999,-690.9249,-393.0714999999999,null,null,null,null]},{"name":"nachwuchs-hoch","values":[0,38.09470000000001,-101.98829999999997,-138.30419999999995,-242.95110000000005,-603.8064999999999,-616.2659,-353.32720000000006,-325.2367999999999,-50.369899999999994,147.9983,-153.12080000000003]}]}-->

**Platz in der Pyramide**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 8,5 | +0,2 (-1,7 bis +2,0) | 10,4 | +2,0 (-0,7 bis +4,7) | – | – (zu wenige Welten) |
| `alles-halle` | 8,1 | -0,3 (-1,3 bis +0,7) | 9,1 | +0,7 (-2,9 bis +4,3) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 8,0 | -0,4 (-1,9 bis +1,1) | 8,7 | +0,3 (-2,6 bis +3,3) | 11,8 | +2,1 (-4,0 bis +8,2) |
| `kontrolle` | 8,4 | – | 8,4 | – | 9,7 | – |

**Punkte je Spiel**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 1,53 | +0,07 (-0,08 bis +0,21) | 1,50 | 0,00 (-0,17 bis +0,17) | – | – (zu wenige Welten) |
| `alles-halle` | 1,48 | +0,02 (-0,06 bis +0,10) | 1,46 | -0,05 (-0,14 bis +0,05) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 1,48 | +0,02 (-0,08 bis +0,12) | 1,41 | -0,09 (-0,21 bis +0,03) | 1,42 | +0,05 (-0,13 bis +0,22) |
| `kontrolle` | 1,46 | – | 1,50 | – | 1,38 | – |

**Kaderstärke**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 12,39 | -0,02 (-0,16 bis +0,11) | 11,96 | -0,19 (-0,55 bis +0,16) | – | – (zu wenige Welten) |
| `alles-halle` | 12,43 | +0,02 (-0,04 bis +0,08) | 12,15 | +0,00 (-0,38 bis +0,38) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 12,42 | +0,01 (-0,03 bis +0,04) | 12,16 | +0,01 (-0,29 bis +0,30) | 11,78 | -0,28 (-1,05 bis +0,50) |
| `kontrolle` | 12,41 | – | 12,15 | – | 12,05 | – |

**Jahresüberschuss %**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | -4,2 | -0,2 (-2,4 bis +2,0) | -0,2 | -0,6 (-2,2 bis +1,1) | – | – (zu wenige Welten) |
| `alles-halle` | -3,9 | +0,1 (-1,6 bis +1,8) | -0,2 | -0,6 (-2,4 bis +1,2) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | -4,0 | 0,0 (-2,3 bis +2,2) | -0,1 | -0,5 (-2,9 bis +1,9) | -0,9 | +0,7 (-1,5 bis +2,8) |
| `kontrolle` | -4,0 | – | 0,4 | – | -1,5 | – |

**Kontostand (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 510 | -140 (-503 bis +223) | 735 | -353 (-1070 bis +364) | – | – (zu wenige Welten) |
| `alles-halle` | 586 | -64 (-340 bis +212) | 680 | -408 (-1393 bis +577) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 629 | -21 (-378 bis +336) | 697 | -391 (-1163 bis +381) | 480 | -95 (-744 bis +554) |
| `kontrolle` | 650 | – | 1088 | – | 575 | – |

**Ertrag (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 12430 | -222 (-757 bis +313) | 12139 | -878 (-2279 bis +524) | – | – (zu wenige Welten) |
| `alles-halle` | 12598 | -53 (-419 bis +312) | 12923 | -93 (-1693 bis +1506) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 12681 | +30 (-482 bis +541) | 12908 | -108 (-1502 bis +1286) | 11709 | -796 (-3409 bis +1816) |
| `kontrolle` | 12652 | – | 13017 | – | 12505 | – |

**Fanbasis**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 74,8 | 0,0 (-0,3 bis +0,2) | 74,3 | -0,7 (-2,7 bis +1,4) | – | – (zu wenige Welten) |
| `alles-halle` | 74,8 | +0,1 (-0,1 bis +0,2) | 74,9 | -0,1 (-1,6 bis +1,5) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 74,9 | +0,1 (-0,1 bis +0,2) | 74,9 | -0,1 (-1,7 bis +1,6) | 73,8 | -0,8 (-4,7 bis +3,2) |
| `kontrolle` | 74,8 | – | 74,9 | – | 74,5 | – |

**Gehaltsrahmen (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 6694 | +31 (-101 bis +163) | 5866 | -354 (-1170 bis +462) | – | – (zu wenige Welten) |
| `alles-halle` | 6652 | -11 (-104 bis +81) | 6188 | -32 (-766 bis +701) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 6648 | -15 (-90 bis +59) | 6160 | -60 (-839 bis +718) | 5569 | -486 (-2105 bis +1133) |
| `kontrolle` | 6663 | – | 6221 | – | 6055 | – |

**Plätze der Halle**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 7600 | -7 (-22 bis +8) | 7600 | -20 (-65 bis +25) | – | – (zu wenige Welten) |
| `alles-halle` | 7600 | -7 (-22 bis +8) | 7620 | 0 (0 bis 0) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 7600 | -7 (-22 bis +8) | 7600 | -20 (-65 bis +25) | 7600 | -20 (-65 bis +25) |
| `kontrolle` | 7607 | – | 7620 | – | 7620 | – |

**Nachwuchskosten (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 679 | +0 (-36 bis +37) | 811 | -173 (-357 bis +10) | – | – (zu wenige Welten) |
| `alles-halle` | 673 | -5 (-44 bis +33) | 883 | -101 (-341 bis +139) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 726 | +48 (-5 bis +100) | 1096 | +112 (-136 bis +359) | 1120 | +48 (-186 bis +282) |
| `kontrolle` | 678 | – | 984 | – | 1072 | – |

| Strategie | sportlich vorn ab Saison | Kontostand vorn ab Saison | Welten mit Abstieg aus den drei Ligen |
|---|---|---|---|
| `alles-kader` | nie | nie | 0 von 10 |
| `alles-halle` | nie | nie | 0 von 10 |
| `nachwuchs-hoch` | nie | nie | 0 von 10 |
| `kontrolle` | Bezug | Bezug | 0 von 10 |

„Vorn ab Saison“ = erste Saison, ab der die Strategie im Mittel der Welten bis zum Schluss vor `kontrolle` liegt.

## mittlerer Verein, Start in Liga 2

Vereine: Rosenheim Innwölfe, Kaufbeuren Eisbrecher, Lindau Hafenlöwen, Rostock Seebären, Weißwasser Tiger

<!--chart:{"type":"lines","title":"Platz in der Pyramide gegen kontrolle je Saison","unit":"Plätze; unter null = besser","x":["1","2","3","4","5","6","7","8","9","10","11","12"],"series":[{"name":"alles-kader","values":[0,1.2,1.2,4.3,2.1,3,2.6,3,null,null,null,null]},{"name":"alles-halle","values":[0,0.1,1.3,2,0.9,1,1,-1.4,null,null,null,null]},{"name":"nachwuchs-hoch","values":[0,1.5,1.4,5.4,1.8,4,4.4,2.7,4.3,6.8,6.1,4.9]}],"note":"Mittel über die Welten, gepaart je Welt. Einzelne Saisons streuen stark – die Abschnitte in den Tabellen tragen die Aussage."}-->

<!--chart:{"type":"lines","title":"Kontostand gegen kontrolle je Saison","unit":"Tsd. €; über null = besser","x":["1","2","3","4","5","6","7","8","9","10","11","12"],"series":[{"name":"alles-kader","values":[0,-261.5867,-83.64309999999998,-69.9426,-172.01609999999997,-442.226,-193.09310000000005,-12.90559999999997,null,null,null,null]},{"name":"alles-halle","values":[0,-125.42160000000004,-80.7357,-53.47910000000004,20.8983,-325.61449999999996,-324.6998,6.207000000000027,null,null,null,null]},{"name":"nachwuchs-hoch","values":[0,-115.91240000000002,4.746899999999994,-158.097,-381.5647,-505.4117,-311.93240000000003,-184.06880000000004,-63.05519999999998,-135.00689999999997,-173.98989999999998,10.126699999999982]}]}-->

**Platz in der Pyramide**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 19,8 | +0,8 (-0,1 bis +1,7) | 20,2 | +3,0 (-0,2 bis +6,2) | – | – (zu wenige Welten) |
| `alles-halle` | 19,4 | +0,5 (-0,6 bis +1,5) | 17,9 | +0,7 (-2,2 bis +3,6) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 19,9 | +1,0 (-0,2 bis +2,1) | 20,8 | +3,7 (-1,0 bis +8,4) | 23,8 | +5,5 (-1,8 bis +12,9) |
| `kontrolle` | 19,0 | – | 17,2 | – | 18,3 | – |

**Punkte je Spiel**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 1,67 | -0,03 (-0,14 bis +0,09) | 1,42 | -0,04 (-0,26 bis +0,17) | – | – (zu wenige Welten) |
| `alles-halle` | 1,70 | +0,00 (-0,11 bis +0,12) | 1,51 | +0,04 (-0,12 bis +0,21) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 1,64 | -0,06 (-0,15 bis +0,04) | 1,41 | -0,06 (-0,19 bis +0,08) | 1,49 | -0,03 (-0,19 bis +0,13) |
| `kontrolle` | 1,69 | – | 1,46 | – | 1,52 | – |

**Kaderstärke**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 10,36 | +0,02 (-0,03 bis +0,07) | 10,40 | -0,17 (-0,42 bis +0,08) | – | – (zu wenige Welten) |
| `alles-halle` | 10,36 | +0,01 (-0,04 bis +0,06) | 10,48 | -0,09 (-0,38 bis +0,20) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 10,32 | -0,02 (-0,08 bis +0,04) | 10,34 | -0,23 (-0,56 bis +0,10) | 10,27 | -0,37 (-1,01 bis +0,26) |
| `kontrolle` | 10,34 | – | 10,57 | – | 10,64 | – |

**Jahresüberschuss %**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | -1,3 | -0,7 (-1,9 bis +0,6) | 0,4 | 0,0 (-1,4 bis +1,4) | – | – (zu wenige Welten) |
| `alles-halle` | -1,3 | -0,7 (-2,6 bis +1,3) | 0,4 | +0,0 (-1,5 bis +1,6) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | -0,6 | 0,0 (-1,2 bis +1,2) | -0,4 | -0,7 (-2,5 bis +1,0) | -1,3 | -0,1 (-1,4 bis +1,3) |
| `kontrolle` | -0,6 | – | 0,4 | – | -1,2 | – |

**Kontostand (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 557 | -115 (-236 bis +6) | 734 | -178 (-534 bis +178) | – | – (zu wenige Welten) |
| `alles-halle` | 603 | -69 (-203 bis +66) | 777 | -135 (-369 bis +99) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 635 | -37 (-116 bis +42) | 604 | -308 (-664 bis +47) | 575 | -90 (-597 bis +416) |
| `kontrolle` | 672 | – | 912 | – | 665 | – |

**Ertrag (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 5591 | -210 (-434 bis +15) | 5937 | **-648 (-1181 bis -115)** | – | – (zu wenige Welten) |
| `alles-halle` | 5626 | **-175 (-350 bis -1)** | 6271 | -314 (-1207 bis +578) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 5658 | -144 (-378 bis +91) | 6029 | -556 (-1459 bis +347) | 6342 | -666 (-2375 bis +1043) |
| `kontrolle` | 5801 | – | 6585 | – | 7007 | – |

**Fanbasis**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 57,8 | -0,2 (-0,4 bis +0,1) | 59,4 | -2,2 (-4,8 bis +0,3) | – | – (zu wenige Welten) |
| `alles-halle` | 58,0 | +0,0 (-0,2 bis +0,2) | 60,8 | -0,9 (-2,6 bis +0,9) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 57,9 | -0,1 (-0,2 bis +0,0) | 60,0 | -1,6 (-3,6 bis +0,3) | 62,8 | -3,6 (-7,3 bis +0,0) |
| `kontrolle` | 58,0 | – | 61,6 | – | 66,5 | – |

**Gehaltsrahmen (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 2501 | +25 (-7 bis +57) | 2579 | **-262 (-490 bis -33)** | – | – (zu wenige Welten) |
| `alles-halle` | 2456 | -21 (-56 bis +14) | 2674 | -167 (-627 bis +293) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 2416 | **-60 (-110 bis -10)** | 2538 | -303 (-762 bis +155) | 2656 | -461 (-1267 bis +346) |
| `kontrolle` | 2477 | – | 2841 | – | 3116 | – |

**Plätze der Halle**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 4410 | 0 (0 bis 0) | 4410 | 0 (0 bis 0) | – | – (zu wenige Welten) |
| `alles-halle` | 4410 | 0 (0 bis 0) | 4422 | +12 (-15 bis +39) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 4410 | 0 (0 bis 0) | 4410 | 0 (0 bis 0) | 4410 | 0 (0 bis 0) |
| `kontrolle` | 4410 | – | 4410 | – | 4410 | – |

**Nachwuchskosten (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 274 | **-43 (-86 bis 0)** | 441 | -24 (-171 bis +124) | – | – (zu wenige Welten) |
| `alles-halle` | 275 | **-43 (-79 bis -6)** | 416 | -49 (-123 bis +26) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 358 | **+41 (+4 bis +77)** | 544 | +79 (-8 bis +166) | 688 | +30 (-198 bis +259) |
| `kontrolle` | 317 | – | 465 | – | 658 | – |

| Strategie | sportlich vorn ab Saison | Kontostand vorn ab Saison | Welten mit Abstieg aus den drei Ligen |
|---|---|---|---|
| `alles-kader` | nie | nie | 0 von 10 |
| `alles-halle` | 8 | 8 | 0 von 10 |
| `nachwuchs-hoch` | nie | 12 | 0 von 10 |
| `kontrolle` | Bezug | Bezug | 0 von 10 |

„Vorn ab Saison“ = erste Saison, ab der die Strategie im Mittel der Welten bis zum Schluss vor `kontrolle` liegt.

## mittlerer Verein, Start in Liga 3

Vereine: Lüneburg Heidewölfe, Deggendorf Waldgeister, Herne Kumpels, Ravensburg Ritter, Erding Brauer, Bad Tölz Flößer, Schwerin Wikinger, Braunschweig Lindwürmer

<!--chart:{"type":"lines","title":"Platz in der Pyramide gegen kontrolle je Saison","unit":"Plätze; unter null = besser","x":["1","2","3","4","5","6","7","8","9","10","11","12"],"series":[{"name":"alles-kader","values":[0,0.2,1.9,-1,-3.1,-5.7,1.7,-3.1,null,null,null,null]},{"name":"alles-halle","values":[0,1.3,-1.3,0.6,0.9,-6.1,1.2,-1,null,null,null,null]},{"name":"nachwuchs-hoch","values":[0,0.9,2,-1,2,-5.2,-0.9,0.9,-1.1,-3,0.1,2.1]}],"note":"Mittel über die Welten, gepaart je Welt. Einzelne Saisons streuen stark – die Abschnitte in den Tabellen tragen die Aussage."}-->

<!--chart:{"type":"lines","title":"Kontostand gegen kontrolle je Saison","unit":"Tsd. €; über null = besser","x":["1","2","3","4","5","6","7","8","9","10","11","12"],"series":[{"name":"alles-kader","values":[0,-71.9752,-18.281777777777773,-74.66822222222224,-43.12974999999997,-124.25225,-52.028000000000006,194.92100000000005,null,null,null,null]},{"name":"alles-halle","values":[0,-43.3952,11.47259999999999,-92.33290000000002,-161.81149999999997,-137.47349999999994,-165.360375,-38.36287500000002,null,null,null,null]},{"name":"nachwuchs-hoch","values":[0,-35.575799999999994,58.13860000000001,40.727666666666664,-31.433999999999983,-6.109500000000004,-70.298,62.753875,41.215125000000015,-105.89128571428571,-209.10442857142857,-220.47214285714284]}]}-->

**Platz in der Pyramide**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 38,8 | +0,7 (-1,1 bis +2,5) | 36,6 | -2,2 (-7,7 bis +3,3) | – | – (zu wenige Welten) |
| `alles-halle` | 38,1 | 0,0 (-1,7 bis +1,7) | 37,9 | -0,9 (-6,1 bis +4,3) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 39,1 | +1,0 (-0,7 bis +2,7) | 38,0 | -0,8 (-5,4 bis +3,7) | 36,9 | -0,5 (-7,8 bis +6,8) |
| `kontrolle` | 38,1 | – | 38,8 | – | 37,3 | – |

**Punkte je Spiel**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 1,55 | -0,05 (-0,16 bis +0,07) | 1,53 | -0,04 (-0,26 bis +0,18) | – | – (zu wenige Welten) |
| `alles-halle` | 1,60 | +0,00 (-0,11 bis +0,11) | 1,48 | -0,03 (-0,23 bis +0,17) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 1,56 | -0,04 (-0,17 bis +0,09) | 1,64 | +0,08 (-0,11 bis +0,26) | 1,67 | +0,14 (-0,12 bis +0,40) |
| `kontrolle` | 1,60 | – | 1,51 | – | 1,55 | – |

**Kaderstärke**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 8,81 | +0,04 (0,00 bis +0,08) | 9,10 | +0,02 (-0,32 bis +0,36) | – | – (zu wenige Welten) |
| `alles-halle` | 8,75 | -0,01 (-0,05 bis +0,02) | 9,04 | +0,03 (-0,14 bis +0,20) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 8,73 | -0,03 (-0,07 bis +0,00) | 9,01 | -0,07 (-0,19 bis +0,06) | 9,21 | -0,05 (-0,37 bis +0,26) |
| `kontrolle` | 8,77 | – | 9,01 | – | 9,27 | – |

**Jahresüberschuss %**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 0,2 | -0,5 (-1,6 bis +0,6) | -1,1 | +0,7 (-1,9 bis +3,3) | – | – (zu wenige Welten) |
| `alles-halle` | 0,9 | +0,2 (-0,8 bis +1,1) | -2,5 | -1,3 (-2,7 bis +0,1) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 1,4 | +0,6 (-0,3 bis +1,5) | -1,2 | +0,6 (-2,4 bis +3,6) | -0,3 | -0,7 (-5,1 bis +3,7) |
| `kontrolle` | 0,7 | – | -1,2 | – | 0,4 | – |

**Kontostand (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 367 | -26 (-85 bis +32) | 307 | -43 (-212 bis +127) | – | – (zu wenige Welten) |
| `alles-halle` | 383 | -11 (-76 bis +55) | 224 | -85 (-229 bis +60) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 401 | +8 (-30 bis +45) | 358 | +8 (-83 bis +99) | 287 | -86 (-285 bis +113) |
| `kontrolle` | 393 | – | 309 | – | 424 | – |

**Ertrag (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 2632 | -44 (-194 bis +106) | 3187 | -2 (-538 bis +534) | – | – (zu wenige Welten) |
| `alles-halle` | 2624 | -52 (-178 bis +74) | 2884 | -185 (-567 bis +197) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 2676 | -1 (-109 bis +107) | 3066 | -123 (-520 bis +274) | 3355 | -258 (-892 bis +376) |
| `kontrolle` | 2677 | – | 3069 | – | 3683 | – |

**Fanbasis**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 51,1 | -0,1 (-0,4 bis +0,2) | 55,9 | -0,2 (-1,7 bis +1,3) | – | – (zu wenige Welten) |
| `alles-halle` | 51,1 | 0,0 (-0,4 bis +0,3) | 55,3 | -0,8 (-2,0 bis +0,4) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 51,1 | 0,0 (-0,3 bis +0,2) | 56,0 | 0,0 (-2,0 bis +1,9) | 61,9 | 0,0 (-3,8 bis +3,8) |
| `kontrolle` | 51,2 | – | 56,1 | – | 62,9 | – |

**Gehaltsrahmen (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 1038 | +18 (-5 bis +41) | 1283 | +57 (-200 bis +314) | – | – (zu wenige Welten) |
| `alles-halle` | 1007 | -12 (-34 bis +9) | 1129 | -46 (-182 bis +90) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 1000 | -19 (-46 bis +8) | 1177 | -50 (-165 bis +66) | 1308 | -58 (-296 bis +180) |
| `kontrolle` | 1019 | – | 1176 | – | 1365 | – |

**Plätze der Halle**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 3020 | -41 (-98 bis +16) | 3000 | -126 (-325 bis +72) | – | – (zu wenige Welten) |
| `alles-halle` | 3058 | -3 (-21 bis +16) | 3136 | +2 (-51 bis +56) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 3045 | -16 (-40 bis +8) | 3117 | -9 (-25 bis +6) | 3201 | -16 (-201 bis +170) |
| `kontrolle` | 3061 | – | 3134 | – | 3204 | – |

**Nachwuchskosten (Tsd.)**

| Strategie | Saison 1–3 | gegen kontrolle | Saison 4–8 | gegen kontrolle | Saison 9–12 | gegen kontrolle |
|---|---|---|---|---|---|---|
| `alles-kader` | 198 | -12 (-27 bis +3) | 253 | **-65 (-118 bis -13)** | – | – (zu wenige Welten) |
| `alles-halle` | 202 | -8 (-18 bis +2) | 287 | -18 (-42 bis +6) | – | – (zu wenige Welten) |
| `nachwuchs-hoch` | 232 | +22 (-3 bis +47) | 363 | +45 (-11 bis +101) | 384 | +29 (-79 bis +136) |
| `kontrolle` | 210 | – | 305 | – | 383 | – |

| Strategie | sportlich vorn ab Saison | Kontostand vorn ab Saison | Welten mit Abstieg aus den drei Ligen |
|---|---|---|---|
| `alles-kader` | 8 | 8 | 3 von 10 |
| `alles-halle` | 8 | nie | 1 von 10 |
| `nachwuchs-hoch` | nie | nie | 1 von 10 |
| `kontrolle` | Bezug | Bezug | 3 von 10 |

„Vorn ab Saison“ = erste Saison, ab der die Strategie im Mittel der Welten bis zum Schluss vor `kontrolle` liegt.

