# V4: Labormessung des Zustands mit dem Endstand (22.12.2026, 18:24–18:59)

Laptop, Stand `t14-runde` 79d24f3, nur Einzelspiele. Fälle: `scripts/t14/zustand-m3a.json` (topfit 78 nach E3.37), `rueckstand-spiegel.json`, `rueckstand-liga.json`. Die Einzelziele wurden **vor** dem Lauf um E3.40 (× 1,5) nachgezogen.

## 1 Stärke des Zustands (8.000 Spiele je Fall, Liga 1)

| Größe | Punkte | Ziel | |
|---|---|---|---|
| **Alles top** | **+1,73** (1,65–1,82) | 1,33–2,47 | 🟢 |
| Alles top gegen alles schwach | +2,80 | 2,2–4,0 | 🟢 |
| Moral und Fitness top | +0,67 | 0,55–1,01 | 🟢 |
| Form top | +0,34 | 0,25–0,47 | 🟢 |
| Torhüter top | +0,40 | 0,26–0,49 | 🟢 |
| Chemie und Eingespieltheit top | +0,34 | 0,17–0,31 | 🟡 |
| Fitness 52 / 62 | −0,36 / −0,19 | −0,58…−0,32 / −0,33…−0,17 | 🟢 |
| Fitness ÷ Moral bei vollem Tank | 0,28 | 0,35–0,65 | 🟡 |
| Züge, größter Betrag | 0,05 | ≤ 0,24 | 🟢 |

## 2 Rückstand bei hoher Moral (Z1)

Siege nach 2+ Toren Rückstand (Liga-Szenario, 12.000 Spiele, L1 / L2): Moral 60: 12,0 / 12,7 % · Moral 67: 12,4 / 13,1 % · Moral 67 vor S3-13: 12,7 / 12,1 %. **Kein nennenswerter Anstieg.** (Kennzahl ohne Intervall.)

## 3 Favoriten (V8)

| Fall (alle Mannschaften gleich) | +1 Punkt L1 / L2 | +3 Punkte L1 / L2 |
|---|---|---|
| Moral 60 | 64,2 / 63,7 | 85,3 / 84,3 |
| Moral 67 | 63,9 / 62,3 | 84,8 / 81,9 |
| Moral 67, Stärke vor S3-13 | 63,7 / 63,7 | 84,5 / 84,3 |
| Moral 67, ohne Schub „Jetzt erst recht“ | 65,7 / 65,8 | 87,5 / 87,7 |
| Moral 60, ohne Schub | 65,7 / 65,9 | 87,5 / 87,9 |

Der Schub für Außenseiter und Zurückliegende (`MOOD.REACT_UP` 19, seit P-22) kostet Favoriten 1,4–2,3 Punkte bei +1 und 2,2–3,6 bei +3, schon bei normaler Moral. Höhere Moral und S3-13 legen in Liga 1 nichts, in Liga 2 rund 1,4 Punkte drauf. Die Siegchancen haben kein Intervall; Unterschiede unter etwa 1 Punkt nicht deuten.

**Nicht geprüft:** Wert der Steuerung (A23, braucht ganze Saisons → Endlauf), Würfeltabelle gepaart gegen die Engine (A26, nur Messwerkzeug), Liga 3 beim Rückstand.
