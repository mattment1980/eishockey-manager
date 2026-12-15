# P-25 Messlauf (Bauanleitung Abschnitt 11) – Varianten

Entfällt mit dem Abbau des Schalters `P25.ON`.

| Datei | Zweck |
|---|---|
| `an.json` | Schalter an (Band 62 / 72 / 82) – gegen die Basis „Schalter aus“: Tore, 10+-Spiele, Zielwerte P-25 |
| `band-alt.json` | Schalter an, altes Band 55 / 75 / 95 (Versuch F32, Rückfall F12) |
| `diag-0.json`, `diag-3.json` | Schalter an, KI ohne Leistungsdiagnostik bzw. alle mit Stufe 3 (soweit das Geld reicht) – Wirkung der Diagnostik |
| `f32-basis.json`, `f32.json` | Spiel-Labor (Spiegel): Mannschaft A mit Fitness 76 / 80 / 64 / 60 gegen ihr Spiegelbild mit 70, je im neuen und im alten Band |

```
pnpm simlab scripts/p25/an.json scripts/p25/band-alt.json scripts/p25/diag-0.json scripts/p25/diag-3.json --welten 8 --saisons 3 --ziel goals,ge10,loadFit,loadCondMar,loadInjNow,loadMoney --name p25-welt
pnpm simlab spiel liga1 scripts/p25/an.json --name p25-liga1
pnpm simlab spiel liga2 scripts/p25/an.json --name p25-liga2
pnpm simlab spiel liga3 scripts/p25/an.json --name p25-liga3
pnpm simlab spiel spiegel1 scripts/p25/f32.json --basis scripts/p25/f32-basis.json --name p25-f32
```

Ergebnis: `sim-ergebnisse/p25-welt/bericht.md` (Zielwerte, Vergleich je Variante) und `p25.md` (Zusatzpunkte der Nachprüfung je Stand).
