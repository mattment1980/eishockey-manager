# T-14 Schicht 2 – gebündelter Lauf (19.12.2026)

Stand `t14-runde` afef02d (E2.24–E2.31, O-50, PEN 0,0145) · Laptop 19.12.2026 00:40–02:50 (`hm-t14s2j-afef02d`, Log `t14-buendel.log`), alle Teile Code 0 · Labor neutral. Rohdaten `*.jsonl.gz`, Ligen `liga*-tag*.md`.

## 1 Taktik-Optionen einzeln (je 10.000 Spiele, gegen Bezug „Eingespieltheit 90, eigene Taktik“, 95-%-Spanne ≈ ± 1,7)

| Option | Siegchance gegen Bezug | Tore gesamt | eigene Tore | Gegentore |
|---|---|---|---|---|
| forecheck = 1-2-2 | -1.3 | +0.00 | -0.04 | +0.04 |
| forecheck = 2-1-2 | -0.9 | +0.04 | +0.00 | +0.04 |
| forecheck = leftWingLock | +4.3 | -0.07 | +0.12 | -0.19 |
| forecheckIntensity = passive | -0.6 | -0.28 | -0.15 | -0.13 |
| forecheck = 1-3-1 | +3.4 | -0.10 | +0.08 | -0.18 |
| forecheckIntensity = normal | +0.0 | -0.13 | -0.06 | -0.07 |
| forecheckIntensity = aggressive | -0.5 | +0.26 | +0.12 | +0.14 |
| breakout = short | -0.4 | -0.07 | -0.04 | -0.03 |
| breakout = d2d | -0.6 | -0.04 | -0.02 | -0.02 |
| breakout = boards | -0.1 | -0.07 | -0.03 | -0.04 |
| breakout = stretch | +3.9 | +0.21 | +0.23 | -0.02 |
| breakout = carry | -2.0 | -0.06 | -0.08 | +0.02 |
| entry = controlled | -0.4 | +0.11 | +0.06 | +0.05 |
| entry = dump | +0.2 | -0.32 | -0.16 | -0.15 |
| entry = auto | +0.9 | +0.04 | +0.05 | -0.01 |
| offensiveZone = cycle | +1.5 | -0.20 | -0.03 | -0.16 |
| offensiveZone = point | +2.3 | +0.21 | +0.22 | -0.01 |
| offensiveZone = slot | -1.2 | +0.49 | +0.20 | +0.29 |
| offensiveZone = netFront | -0.3 | -0.17 | -0.08 | -0.09 |
| defensiveZone = zone | -0.2 | +0.02 | +0.01 | +0.01 |
| defensiveZone = man | +2.4 | -0.11 | +0.05 | -0.15 |
| defensiveZone = swarm | -0.1 | -0.09 | -0.05 | -0.04 |
| gap = tight | +1.2 | +0.03 | +0.06 | -0.03 |
| gap = medium | +0.1 | -0.03 | -0.01 | -0.02 |
| gap = loose | -2.0 | +0.03 | -0.03 | +0.07 |
| tempo = slow | -0.3 | -0.51 | -0.25 | -0.26 |
| tempo = normal | +1.2 | -0.12 | -0.02 | -0.10 |
| tempo = high | +0.7 | +0.26 | +0.17 | +0.09 |
| physicality = fair | +0.9 | -0.05 | +0.01 | -0.07 |
| physicality = normal | -0.0 | -0.02 | -0.01 | -0.01 |
| physicality = hard | +0.2 | +0.03 | +0.03 | +0.01 |
| pp = umbrella | +0.0 | +0.00 | +0.00 | +0.00 |
| pp = overload | -2.2 | -0.19 | -0.16 | -0.04 |
| pp = spread | -1.6 | -0.10 | -0.10 | -0.01 |
| pk = box | +0.0 | +0.00 | +0.00 | +0.00 |
| pk = diamond | +1.1 | -0.09 | +0.01 | -0.11 |
| pk = aggressive | +0.2 | -0.05 | -0.01 | -0.04 |
| Eingespieltheit = 50 | -2.9 | +0.11 | -0.04 | +0.15 |
| Eingespieltheit = 0 | -3.4 | +0.11 | -0.08 | +0.19 |
| Eingespieltheit = 100 | +0.6 | -0.01 | +0.03 | -0.04 |

## 2 Kreuztabelle (je 3.000 Spiele, Siegchance der Zeilen-Option in %)

```
## breakout×forecheck
                    1-2-2        2-1-2        1-3-1 leftWingLock      Ø
short                50.1         50.8         49.1         48.7    49.7
d2d                  48.9         54.3         46.0         47.2    49.1
boards               53.8         47.9         48.2         47.8    49.4
stretch              54.1         58.4         44.3         45.1    50.5
carry                47.7         50.1         48.8         50.1    49.2
  über ±8: [(58.4, 'stretch', '2-1-2')]

## breakout×forecheckIntensity
                  passive       normal   aggressive      Ø
short                52.5         48.5         52.2    51.1
d2d                  50.8         48.9         50.0    49.9
boards               52.3         50.0         53.1    51.8
stretch              50.2         54.9         50.1    51.7
carry                50.1         49.2         48.6    49.3

## entry×gap
                    tight       medium        loose      Ø
controlled           47.9         50.9         52.8    50.5
dump                 50.1         50.1         50.1    50.1
auto                 50.2         49.9         50.7    50.2

## entry×forecheck
                    1-2-2        2-1-2 leftWingLock        1-3-1      Ø
controlled           51.7         53.5         45.1         45.7    49.0
dump                 49.9         49.5         49.3         52.3    50.2
auto                 50.9         52.5         46.9         48.0    49.6

## entry×forecheckIntensity
                  passive       normal   aggressive      Ø
controlled           50.2         48.8         53.1    50.7
dump                 53.6         50.4         50.5    51.5
auto                 51.8         49.5         52.2    51.2

## offensiveZone×defensiveZone
                     zone          man        swarm      Ø
cycle                50.3         45.8         50.9    49.0
point                53.2         47.8         55.6    52.2
slot                 46.7         57.9         46.8    50.5
netFront             50.7         46.0         48.3    48.4

## pp×pk
                      box      diamond   aggressive      Ø
umbrella             48.6         47.7         49.4    48.6
overload             47.9         47.6         49.6    48.4
spread               49.4         49.7         51.3    50.1

## tempo×tempo
                     slow       normal         high      Ø
slow                 51.0         49.6         49.6    50.1
normal               52.0         49.6         50.4    50.7
high                 50.6         51.1         50.2    50.6

## tempo×forecheckIntensity
                  passive   aggressive       normal      Ø
slow                 53.0         44.6         53.7    50.4
normal               52.4         52.2         50.9    51.8
high                 49.7         53.8         49.3    50.9

## physicality×physicality
                     fair       normal         hard      Ø
fair                 49.8         50.6         51.5    50.6
normal               49.6         49.2         50.2    49.7
hard                 49.5         50.5         50.4    50.1
```

## 3 Abnahmetest B21 und Kopfspieler (Abnahmetest 20.000, Profile je 10.000 Spiele; alle Feldspieler)

| Profil | Siegchance gegen Basis | eigene Tore | Gegentore |
|---|---|---|---|
| Kopfwerte +1 Streuung (alle Feldspieler) | +6.6 ± 1.2 (absolut 56.5 %) | 3.40 | 2.97 |
| Primärwerte +1 Streuung (alle Feldspieler) | +11.8 ± 1.2 (absolut 61.7 %) | 3.54 | 2.81 |
| Abwehr ×1,25 / Sturm ×0,75 gegen umgekehrt | +2.0 ± 0.9 (absolut 52.1 %) | 3.22 | 3.02 |
| Kopfwerte +2, Primärwerte −1 Streuung | +3.3 ± 1.2 (absolut 53.2 %) | 3.25 | 3.05 |
| Kopfwerte −1, Primärwerte +1 Streuung | +4.5 ± 1.2 (absolut 54.4 %) | 3.22 | 2.95 |

## 4 Alle Positionen (±1 Streuung, je 10.000 Spiele)

### Sturm

| Wert | Soll | Wirkung (Punkte Siegchance) | Anteil gemessen | Klasse gemessen | Karte |
|---|---|---|---|---|---|
| Spielintelligenz | groß | +2.3 ± 0.8 | 14.8 % | groß | 12.2 % |
| Schussgenauigkeit | groß | +1.9 ± 0.7 | 12.3 % | groß | 9.2 % |
| Puckführung | groß | +1.4 ± 0.7 | 8.9 % | klein ↓ | 9.2 % |
| Antizipation | klein | +1.3 ± 0.8 | 8.3 % | klein | 6.4 % |
| Nervenstärke | klein | +1.2 ± 0.5 | 8.1 % | klein | 6.3 % |
| Kraft | klein | +1.1 ± 0.8 | 6.9 % | klein | 3.6 % |
| Stellungsspiel (Abwehr) | klein | +1.0 ± 0.8 | 6.8 % | klein | 6.3 % |
| Passen | groß | +0.9 ± 0.8 | 6.1 % | klein ↓ | 7.1 % |
| Disziplin | klein | +0.8 ± 0.5 | 5.2 % | klein | 0.0 % |
| Körpercheck | klein | +0.8 ± 0.7 | 5.0 % | klein | 4.5 % |
| Schusskraft | klein | +0.7 ± 0.7 | 4.6 % | klein | 5.3 % |
| Schlittschuhlaufen | groß | +0.7 ± 0.8 | 4.5 % | klein ↓ | 10.6 % |
| Stockcheck | klein | +0.5 ± 0.7 | 3.0 % | kein ↓ | 5.3 % |
| Beweglichkeit | klein | +0.4 ± 0.7 | 2.7 % | kein ↓ | 6.4 % |
| Ausdauer | klein | +0.3 ± 0.2 | 2.1 % | kein ↓ | 0.0 % |
| Schüsse blocken | klein | +0.1 ± 0.6 | 0.7 % | kein ↓ | 3.6 % |
| Einsatz | klein | +0.0 ± 0.7 | 0.1 % | kein ↓ | 3.2 % |
| Führung | kein | +0.0 ± 0.0 | 0.0 % | kein | 0.0 % |
| Bully | klein | -0.5 ± 0.7 | 0.0 % | kein ↓ | 0.7 % |

Summe der Wirkungen Sturm: 15.3 Punkte

### Abwehr

| Wert | Soll | Wirkung (Punkte Siegchance) | Anteil gemessen | Klasse gemessen | Karte |
|---|---|---|---|---|---|
| Antizipation | groß | +1.0 ± 0.7 | 18.9 % | groß | 10.7 % |
| Stellungsspiel (Abwehr) | groß | +0.8 ± 0.8 | 14.9 % | groß | 13.7 % |
| Stockcheck | groß | +0.7 ± 0.7 | 12.7 % | groß | 10.2 % |
| Disziplin | klein | +0.6 ± 0.4 | 10.7 % | groß ↑ | 0.0 % |
| Einsatz | klein | +0.6 ± 0.4 | 10.7 % | groß ↑ | 2.9 % |
| Spielintelligenz | groß | +0.6 ± 0.7 | 10.4 % | groß | 8.3 % |
| Passen | groß | +0.5 ± 0.7 | 8.9 % | klein ↓ | 6.3 % |
| Körpercheck | groß | +0.3 ± 0.5 | 5.3 % | klein ↓ | 7.0 % |
| Nervenstärke | klein | +0.3 ± 0.3 | 4.8 % | klein | 4.2 % |
| Schüsse blocken | klein | +0.1 ± 0.6 | 2.0 % | kein ↓ | 6.9 % |
| Puckführung | klein | +0.0 ± 0.5 | 0.5 % | kein ↓ | 5.6 % |
| Kraft | klein | +0.0 ± 0.6 | 0.2 % | kein ↓ | 2.8 % |
| Führung | kein | +0.0 ± 0.0 | 0.0 % | kein | 0.0 % |
| Ausdauer | klein | -0.1 ± 0.2 | 0.0 % | kein ↓ | 0.0 % |
| Schussgenauigkeit | kein | -0.1 ± 0.5 | 0.0 % | kein | 6.9 % |
| Schlittschuhlaufen | klein | -0.1 ± 0.7 | 0.0 % | kein ↓ | 6.6 % |
| Schusskraft | klein | -0.2 ± 0.5 | 0.0 % | kein ↓ | 4.1 % |
| Bully | kein | -0.2 ± 0.4 | 0.0 % | kein | 0.0 % |
| Beweglichkeit | klein | -0.2 ± 0.5 | 0.0 % | kein ↓ | 3.9 % |

Summe der Wirkungen Abwehr: 5.4 Punkte

### Torhüter

| Wert | Soll | Wirkung (Punkte Siegchance) | Anteil gemessen | Klasse gemessen | Karte |
|---|---|---|---|---|---|
| Reflexe | groß | +1.3 ± 0.4 | 38.5 % | groß | 31.9 % |
| Stellungsspiel | groß | +1.0 ± 0.4 | 28.7 % | groß | 21.7 % |
| Beweglichkeit | klein | +0.3 ± 0.2 | 9.7 % | klein | 6.4 % |
| Abpraller | groß | +0.3 ± 0.5 | 8.4 % | klein ↓ | 10.2 % |
| Nervenstärke | klein | +0.2 ± 0.1 | 6.1 % | klein | 2.4 % |
| Tiefe Schüsse | klein | +0.1 ± 0.3 | 3.3 % | klein | 8.7 % |
| Konzentration | klein | +0.1 ± 0.2 | 2.7 % | kein ↓ | 6.3 % |
| Puckspiel | kein | +0.1 ± 0.3 | 2.6 % | kein | 1.0 % |
| Stockhand | klein | -0.0 ± 0.2 | 0.0 % | kein ↓ | 5.6 % |
| Fanghand | klein | -0.1 ± 0.3 | 0.0 % | kein ↓ | 5.6 % |

Summe der Wirkungen Torhüter: 3.5 Punkte

## 5 Konter gegen die Falle (19.12.2026, 06:20–06:28, Laptop `hm-t14s2k-6df1796`, je 4.000 Spiele)

Entry gegen Forecheck bei `K08.TRAP_DUMP` (Zuschlag für den Einwurf gegen Trap-Systeme): Siegchance der Entry-Option in % (Tore je Spiel).

| Zelle | −0,1 (heute) | −0,4 | −0,7 |
|---|---|---|---|
| dump gegen leftWingLock | 49,6 (5,88) | 51,9 (6,00) | 53,2 (6,02) |
| dump gegen 1-3-1 | 52,6 (5,81) | 53,2 (5,96) | 54,4 (6,03) |
| controlled gegen leftWingLock | 44,9 | 44,2 | 43,9 |
| controlled gegen 1-3-1 | 45,1 | 44,9 | 44,3 |
| auto gegen leftWingLock | 47,0 | 46,9 | 46,0 |
| auto gegen 1-3-1 | 47,4 | 47,6 | 47,9 |
| dump gegen 1-2-2 / 2-1-2 | 50,0 / 49,4 | 49,9 / 49,5 | 49,9 / 49,3 |

Wirkung nur gegen Trap-Systeme, ≈ +1,2 Punkte je −0,3. Rohdaten `phase4-t14c.jsonl.gz`.

## 6 Kontrolle `TRAP_DUMP` −1,0 (19.12.2026, 06:39–06:45, `hm-t14s2l-bdb607a`, je 4.000 Spiele)

| Zelle | Siegchance | Tore |
|---|---|---|
| dump gegen leftWingLock | **54,4 %** | 6,20 |
| dump gegen 1-3-1 | **55,6 %** | 6,20 |
| dump gegen 1-2-2 / 2-1-2 | 49,8 / 49,4 % | 5,84 / 5,88 |
| controlled gegen leftWingLock / 1-3-1 | 44,9 / 44,0 % | – |
| auto gegen leftWingLock / 1-3-1 | 45,7 / 48,7 % | – |

Basis (Liga 1, Tag 39, 20.000 Spiele): Tore 6,24, 10+ 10,2 %, Verlängerung 19,4 %, +1 Stärkepunkt 61,4 %.
